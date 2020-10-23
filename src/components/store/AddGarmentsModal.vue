<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal"
    max-width="600"
  >
    <v-card class="px-5 pt-5 pb-2 grey lighten-4">
      <!--      <v-card-title class="headline">Add Garments</v-card-title>-->

      <v-expansion-panels multiple>
        <v-expansion-panel v-for="(item, index) in items" :key="index">
          <v-expansion-panel-header class="text-body-1 font-weight-medium">{{
            item.garmentType
          }}</v-expansion-panel-header>
          <v-expansion-panel-content class="mx-0 manf-panel">
            <div
              v-for="(manu, manuIndex) in item.manufacturer"
              :key="manuIndex"
            >
              <div class="d-flex justify-space-between py-4 px-6 manf-row">
                <div class="mt-2" style="font-size:.9rem">
                  {{ manu.manufacturer }}
                </div>
                <div class="d-flex">
                  <v-btn
                    icon
                    @click="manu.quantity > 0 ? manu.quantity-- : null"
                  >
                    <v-icon>mdi-minus</v-icon>
                  </v-btn>
                  <v-btn icon class="ml-3" @click="manu.quantity++">
                    <v-icon>mdi-plus</v-icon>
                  </v-btn>

                  <input
                    class="custom-text-field ml-3 text-center"
                    v-model="manu.quantity"
                    disabled="true"
                    type="text"
                  />
                </div>
              </div>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels>

      <ModalButtons
        class="mt-3 px-0"
        @cancel="closeModal"
        @save="addToOrder"
        saveText="Add to order"
        :loading="isLoading"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    ModalButtons
  },
  props: {
    activator: String,
    order: Object
  },
  data() {
    return {
      isOpen: false,
      isLoading: false,
      quantity: [],
      items: []
    };
  },
  mounted() {
    this.getGarments();
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    closeModal() {
      // reset quantity
      if (this.items && this.items.length) {
        this.items.forEach(element => {
          element.manufacturer.forEach(el => {
            el.quantity = 0;
          });
        });
      }
      this.isOpen = false;
    },
    async getGarments() {
      const vm = this;
      try {
        // const resp = await vm.$http.get("/forms", { storeId: vm.storeId });
        const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
        let singleGarment = [];
        let compositeGarment = [];
        resp.data.forEach(element => {
          if (element.garmentType) {
            let obj = {};
            obj["garmentType"] = element.garmentType
              ? element.garmentType.name
              : element.compositeGarmentType.name;
            obj["manufacturer"] = element.manufacturer.name;
            obj["manufacturerIsGlobal"] = element.manufacturer.isGlobal;
            obj["formId"] = element.id;
            singleGarment.push(obj);
          } else {
            element.manufacturer["manufacturer"] = element.manufacturer.name;
            element.manufacturer["formId"] = element.id;
            element.manufacturer["quantity"] = 0;
            let obj = {};
            obj["garmentType"] = element.compositeGarmentType.name;
            obj["manufacturer"] = [element.manufacturer];
            obj["manufacturerIsGlobal"] = element.manufacturer.isGlobal;
            obj["formId"] = element.id;
            compositeGarment.push(obj);
          }
        });
        let output = [];

        singleGarment.forEach(function(item) {
          let existing = output.filter(function(v, i) {
            return v.garmentType == item.garmentType;
          });
          if (existing.length) {
            let existingIndex = output.indexOf(existing[0]);
            output[existingIndex].manufacturer = output[
              existingIndex
            ].manufacturer.concat({
              manufacturer: item.manufacturer,
              formId: item.formId,
              isGlobal: item.manufacturerIsGlobal,
              quantity: 0
            });
          } else {
            if (typeof item.manufacturer == "string")
              item.manufacturer = [
                {
                  manufacturer: item.manufacturer,
                  formId: item.formId,
                  isGlobal: item.manufacturerIsGlobal,
                  quantity: 0
                }
              ];
            delete item.formId;
            delete item.manufacturerIsGlobal;
            output.push(item);
          }
        });
        compositeGarment = compositeGarment.reduce((acc, curr) => {
          const te = acc.findIndex(el => el.garmentType === curr.garmentType);
          if (te > -1) {
            acc[te].manufacturer.push(...curr.manufacturer);
            return acc;
          }
          acc.push(curr);
          return acc;
        }, []);
        vm.items = output;
        vm.items = [...vm.items, ...compositeGarment];
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async addToOrder() {
      const vm = this;
      vm.isLoading = true;
      let formItems = [];
      let arr_quantity = [];
      let arr_formId = [];
      let obj = {};
      obj["orderId"] = vm.order.id;
      obj["priority"] = "STANDARD";
      obj["status"] = "NEW";
      obj["customId"] = vm.order.customId;
      obj["storeId"] = vm.storeId;
      vm.items.forEach(item => {
        item.manufacturer.forEach(element => {
          if (element.quantity !== 0) arr_quantity.push(element.quantity);
          if (element.quantity !== 0) arr_formId.push(element.formId);
        });
        obj["quantity"] = arr_quantity;
        obj["garmentFormId"] = arr_formId;
      });
      formItems.push(obj);
      try {
        const resp = await vm.$http.post("/garment", formItems[0]);
        vm.$emit("garments", resp.data);
        vm.isLoading = false;
        vm.closeModal();
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.isLoading = false;
      }
    }
  }
};
</script>
<style lang="scss">
.v-dialog {
  overflow-y: auto;
}
.manf-panel > .v-expansion-panel-content__wrap {
  padding: 0 !important;
}
.modal {
  width: 50% !important;
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
  @media screen and (min-width: 1904px) {
    width: 30% !important;
  }
}
.custom-text-field {
  width: 66px;
  min-height: 39px;
  background: #d3d3d33d;
  border-radius: 3px;
  border: 1px solid #d3d3d33d;
  &:focus {
    outline: none;
  }
}
.manf-panel .manf-row {
  border-top: 1px solid #eee;
}
/*	.manf-row:nth-last-of-type(1) {border: none;}*/

.v-expansion-panel:before {
  -webkit-box-shadow: 0 0px 0px 1px rgba(0, 0, 0, 0.1) !important;
  box-shadow: 0 0px 0px 1px rgba(0, 0, 0, 0.1) !important;
}
</style>
