<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal-addOrder"
    max-width="600"
  >
    <v-card>
      <v-card-title class="secondary white--text py-5"
        >Add Measurements</v-card-title
      >
      <v-divider></v-divider>
      <v-container no-gutters fluid class="mx-auto py-0">
        <v-row>
          <v-col class="pa-0">
            <div class="mb-4">
              <v-list-item-group v-model="allowSpaces" multiple>
                <v-list-item
                  v-for="(item, index) in itemsForMeasurements"
                  :key="index"
                  :value="item"
                  class="px-0"
                >
                  <template v-slot:default="{ active }">
                    <div class="w-100">
                      <div class="d-flex px-5">
                        <v-list-item-content class="text-capitalize">
                          <v-list-item-title
                            class="title font-weight-regular"
                            >{{ item.name }}</v-list-item-title
                          >
                          <v-list-item-subtitle>{{
                            item.manufacturer.name
                          }}</v-list-item-subtitle>
                        </v-list-item-content>
                        <v-list-item-action>
                          <v-checkbox
                            :input-value="active"
                            color="primary"
                          ></v-checkbox>
                        </v-list-item-action>
                      </div>
                    </div>
                  </template>
                </v-list-item>
              </v-list-item-group>
            </div>
          </v-col>
        </v-row>
      </v-container>

      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <ModalButtons
          @cancel="cancel"
          @save="continueAddOrder"
          saveText="continue"
          :goodLoading="isLoading"
        />
      </v-card-actions>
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
  opacity: 0.06;
}
.v-list-item {
  border-bottom: 1px solid #ddd;
}
</style>
