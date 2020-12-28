<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="500"
    scrollable
  >
    <v-card>
      <v-card-title
        v-if="itemsForMeasurements.length !== 0"
        class="secondary white--text"
        >Add Measurements</v-card-title
      >
      <v-card-title v-else>Garment Form Required</v-card-title>
      <v-card-text
        v-if="itemsForMeasurements.length !== 0"
        class="scrollable pa-0"
      >
        <v-list-item-group v-model="allowSpaces" multiple>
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
                  item.manufacturer.name
                }}</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <v-checkbox :input-value="active" color="primary"></v-checkbox>
              </v-list-item-action>
            </template>
          </v-list-item>
        </v-list-item-group>
      </v-card-text>
      <v-card-text v-else class="pt-0 pb-8">
        You must first <a href="../manage-forms">add a garment form</a> before
        you can add any customer measurements.
      </v-card-text>
      <template v-if="itemsForMeasurements.length !== 0">
        <ModalButtons
          @cancel="cancel"
          @save="continueAddOrder"
          saveText="Continue"
          :goodLoading="isLoading"
        />
      </template>
      <template v-else>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text large @click="cancel()" class="px-12">
            Cancel
          </v-btn>
          <v-btn
            large
            depressed
            color="primary"
            :href="'../manage-forms'"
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
      allowSpaces: []
    };
  },
  methods: {
    open() {
      this.isOpen = true;
      //      this.setPreselect();
    },
    cancel() {
      this.isOpen = false;
      this.allowSpaces = [];
    },
    async continueAddOrder() {
      const vm = this;
      const items = vm.allowSpaces;
      vm.$emit("continue", items);
      vm.cancel();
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
</style>
