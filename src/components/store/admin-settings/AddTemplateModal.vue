<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="600"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card>
      <template v-if="itemsforTemplate.length !== 0">
        <v-card-title class="title">Add Template</v-card-title>
        <v-card-text class="scrollable pt-0">
          <v-data-table
            class="action-icon"
            :headers="headers"
            :items="itemsforTemplate"
            item-key="name+manufacturer.showName"
            :sort-by="['manufacturer.showName', 'name']"
            :sort-desc="[false, false]"
            multi-sort
            :loading="false"
            no-data-text="No Data"
            :items-per-page="-1"
            hide-default-footer
            @click:row="item => selectItem(item)"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-simple-checkbox
                v-model="item.action"
                color="primary"
                @click="selectItem(item)"
                value
                hide-details
                :ripple="false"
              ></v-simple-checkbox>
            </template>
          </v-data-table>
        </v-card-text>
        <ModalButtons
          @cancel="cancel"
          @save="continueAddTemplate"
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
          and create fields before you can add any template.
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
    itemsforTemplate: {
      type: Array,
      default: () => []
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
        { text: "Garments", value: "garmentName" },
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
      this.itemsforTemplate.forEach(el => {
        if (el.action) {
          el.action = false;
        }
      });
    },
    cancel() {
      this.isOpen = false;
      this.allowSpaces = [];
      this.disableBtn = false;
    },
    async continueAddTemplate() {
      const vm = this;
      const item = vm.allowSpaces[0];
      const payload = {
        name: "My Template",
        storeId: item.store.id,
        manufacturerId: item.manufacturer.id,
        garmentTypeId: item.garmentType.id
      };
      try {
        const resp = await vm.$http.post("/template", payload);
        if (resp.data && resp.data.length) {
          vm.$emit("continue", resp.data);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      vm.cancel();
    },
    selectItem(val) {
      this.itemsforTemplate.forEach(el => {
        if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
          el.action = true;
        } else {
          el.action = false;
        }
      });
      this.allowSpaces = [];
      this.allowSpaces.push(val);
      this.$forceUpdate();
    }
  }
};
</script>

<style scoped lang="scss">
.v-data-table::v-deep {
  .v-data-table-header__sort-badge {
    display: none;
  }
  tr {
    cursor: pointer;
    i {
      font-size: 22px;
    }
  }
}
// }
</style>
