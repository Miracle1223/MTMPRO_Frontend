<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="500"
    scrollable
  >
    <v-card>
      <template v-if="itemsForMeasurements.length !== 0">
        <v-card-title class="secondary white--text"
          >Add Measurements</v-card-title
        >
        <v-divider></v-divider>
        <v-card-text class="notice pb-5"
          >Select measurements in the sequence you would like them to be
          displayed.</v-card-text
        >
        <v-card-text class="scrollable pa-0">
          <!-- <v-list-item-group v-model="allowSpaces" multiple>
            <v-list-item
              v-for="(item, index) in itemsForMeasurements"
              :key="index"
              :value="item"
              class="px-5"
            >
              <template v-slot:default="{ active }">
                <v-list-item-content class="text-capitalize">
                  <v-list-item-title class="title font-weight-regular">{{
                    item.name
                  }}</v-list-item-title>
                  <v-list-item-subtitle>{{
                    item.manufacturer.showName
                  }}</v-list-item-subtitle>
                </v-list-item-content>
                <v-list-item-action>
                  <v-checkbox
                    :input-value="active"
                    color="primary"
                  ></v-checkbox>
                </v-list-item-action>
              </template>
            </v-list-item>
          </v-list-item-group> -->
          <v-data-table
            class="action-icon"
            :headers="headers"
            :items="itemsForMeasurements"
            item-key="name+manufacturer.showName"
            sort-by="manufacturer.showName"
            :loading="false"
            no-data-text="No Data"
            :items-per-page="-1"
            hide-default-footer
            @click:row="item => selectItem(item, 'Table')"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-simple-checkbox
                v-model="item.action"
                color="primary"
                @click="selectItem(item, 'Checkbox')"
                value
                hide-details
                :ripple="false"
              ></v-simple-checkbox>
            </template>
          </v-data-table>
        </v-card-text>
        <ModalButtons
          @cancel="cancel"
          @save="continueAddOrder"
          saveText="Continue"
          :goodLoading="isLoading"
          :disableBtn="disableBtn"
        />
      </template>

      <template v-else>
        <v-card-title>Garment Form Required</v-card-title>
        <v-card-text class="pt-0 pb-8">
          You must first
          <router-link :to="'/admin-settings#forms'"
            >add a garment form</router-link
          >
          before you can add any customer measurements.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text large @click="cancel()" class="px-12">
            Cancel
          </v-btn>
          <v-btn
            large
            depressed
            color="primary"
            :to="'/admin-settings'"
            class="px-12"
          >
            Add A Form
          </v-btn>
        </v-card-actions>
      </template>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  components: {
    ModalButtons
  },
  props: {
    activator: String,
    itemsForMeasurements: {
      type: Array,
      default: () => []
    },
    preselect: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isOpen: false,
      isLoading: true,
      allowSpaces: [],
      disableBtn: false,
      headers: [
        { text: "Manufacturer", value: "manufacturer.showName" },
        { text: "Garments", value: "name" },
        { text: "Add", value: "action", sortable: false }
      ]
    };
  },
  watch: {
    allowSpaces(val) {
      if (val && val.length) {
        this.disableBtn = false;
      } else {
        this.disableBtn = true;
      }
    }
  },
  methods: {
    open() {
      this.isOpen = true;
      this.disableBtn = true;
      this.itemsForMeasurements.forEach(el => {
        if (el.action) {
          el.action = false;
        }
      });
      //      this.setPreselect();
    },
    cancel() {
      this.isOpen = false;
      this.allowSpaces = [];
      this.disableBtn = false;
    },
    continueAddOrder() {
      const vm = this;
      const items = vm.allowSpaces;
      vm.$emit("continue", items);
      vm.cancel();
    },
    selectItem(val, call) {
      if (call === "Table") {
        this.itemsForMeasurements.forEach(el => {
          if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
            el.action = !el.action;
          }
        });
      }
      if (val.action) {
        this.allowSpaces.push(val);
      } else {
        this.allowSpaces = this.allowSpaces.filter(
          el =>
            el.id !== val.id ||
            (el.id === val.id && el.manufacturer.id !== val.manufacturer.id)
        );
      }
    },
    setPreselect() {
      if (
        this.preselect &&
        this.itemsForMeasurements &&
        this.itemsForMeasurements.length
      ) {
        this.itemsForMeasurements.forEach(el => {
          this.allowSpaces.push(el);
        });
      }
    }
  }
};
</script>

<style scoped lang="scss">
.theme--light.v-list-item--active:before,
.theme--light.v-list-item--active:hover:before,
.theme--light.v-list-item:focus:before {
  opacity: 0.08;
  background-color: var(--v-primary-base);
}
.v-list-item {
  border-bottom: 1px solid #ddd;
}
.notice {
  flex: none !important;
}
@media only screen and (max-width: 600px) {
  .v-dialog__content::v-deep .v-dialog {
    min-height: 100vh !important;
    min-width: 100% !important;
  }
}
</style>
