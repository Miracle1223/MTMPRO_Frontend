<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal-addOrder"
  >
    <v-card>
      <v-card-title class="headline">Add Measurements</v-card-title>
      <v-divider></v-divider>
      <v-container no-gutters fluid class="mx-auto">
        <v-row>
          <v-col class="pa-0">
            <div
              v-for="(item, index) in itemsForMeasurements"
              :key="index"
              class="mb-4"
            >
              <div class="d-flex justify-space-between px-3">
                <div class="text-capitalize">
                  <v-card-title>{{ item.name }}</v-card-title>
                  <v-card-subtitle>{{
                    item.manufacturer.name
                  }}</v-card-subtitle>
                </div>
                <div>
                  <v-checkbox
                    hide-details
                    class="text-right"
                    color="blue darken-4"
                    :value="item"
                    v-model="allowSpaces[index]"
                  ></v-checkbox>
                </div>
              </div>
              <v-divider class="pa-0"></v-divider>
            </div>
          </v-col>
        </v-row>
      </v-container>

      <v-card-actions>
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
  watch: {
    preselect(isAllowed) {
      console.log(isAllowed);
      if (
        isAllowed &&
        this.itemsForMeasurements &&
        this.itemsForMeasurements.length
      ) {
        this.allowSpaces = this.itemsForMeasurements;
      }
    }
  },
  methods: {
    open() {
      this.isOpen = true;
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
    }
  }
};
</script>
<style lang="scss">
.modal-addOrder {
  width: 25% !important;
  @media screen and (max-width: 1200px) {
    width: 45% !important;
  }
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
}
</style>

<style scoped lang="scss"></style>
