<template>
  <div>
    <v-divider></v-divider>
    <v-card flat>
      <v-card-title class="pb-0">
        <v-spacer />
        <v-btn
          @click="$refs.addOrderMeasurements.open()"
          color="primary"
          id="add-measurements-button"
          large
          class="btn-xs-100"
        >
          <v-icon size="22" dark class="mr-2">mdi-human-male-height</v-icon>Add
          Measurements
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="items"
          :items-per-page="-1"
          sort-by="id"
          :loading="false"
          no-data-text="No Data"
          hide-default-footer
        >
          <template v-slot:item.action>
            <v-btn class="float-right" icon>
              <v-icon>mdi-pencil</v-icon>
            </v-btn>
          </template>
        </v-data-table>
        <!-- dialogue / modal for selecting garment-type -->
        <AddOrderMeasurementsModal
          @continue="openEMModal"
          :itemsForMeasurements="itemsForMeasurements"
          ref="addOrderMeasurements"
        />
        <!-- full screen dialog for editing Master Measurements -->
        <edit-measurement-modal
          :loading="loadingEMModal"
          :garment="childFields"
          @done="addMasterMeasurements"
          ref="addMeasurementsModal"
        />
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import AddOrderMeasurementsModal from "@/components/store/AddOrderMeasurementsModal.vue";
import EditMeasurementModal from "@/components/store/edit-measurement/EditMeasurementModal";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
import { mapActions } from "vuex";
export default {
  name: "customerMeasurementsListTable",
  components: {
    AddOrderMeasurementsModal,
    EditMeasurementModal
  },
  props: {
    garmentTypes: {
      type: Array,
      default: () => []
    },
    tblData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Manufacturer", value: "manufacturer" },
        { text: "Garments", value: "garments" },
        { text: "", value: "action" }
      ],
      childFields: [],
      loadingEMModal: false
    };
  },
  computed: {
    itemsForMeasurements() {
      const vm = this;
      if (vm.garmentTypes && vm.garmentTypes.length) {
        let output = [];
        vm.garmentTypes.filter(element => {
          if (element.garmentType) {
            output.push({
              id: element.id,
              name: element.garmentType.name,
              manufacturer: element.manufacturer,
              form: element.garmentType.childFields
            });
          }
        });
        return output;
      } else {
        return [];
      }
    },
    items() {
      let arr = [];
      if (this.tblData && this.tblData.length) {
        this.tblData.forEach(el => {
          let obj = {};
          (obj["id"] = el.id),
            (obj["manufacturer"] = el.manufacturer.name),
            (obj["garments"] = el.parentGarmentType.name);
          arr.push(obj);
        });
        return arr;
      } else {
        return arr;
      }
    }
  },
  methods: {
    ...mapActions({
      handleImgUpload: "measurement/handleImgUpload"
    }),
    openEMModal(item) {
      const vm = this;
      if (item && item.length) {
        item.forEach(element => {
          element.form = element.form.filter(el => el.type === "MEASUREMENT");
        });
        vm.childFields = item.filter(el => el); // removes any empty value
        vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
        vm.$refs.addMeasurementsModal.open();
      }
    },
    async addMasterMeasurements(item) {
      const vm = this;
      vm.loadingEMModal = true;
      let payload = [];
      for (const itemEl of item) {
        const garmentTypeId = itemEl.id;
        const manufactureId = itemEl.manufacturer
          ? itemEl.manufacturer.id
          : null;
        const customerId = parseInt(vm.$router.currentRoute.params.id);
        for (const formEl of itemEl.form) {
          const typeOF = typeof formEl.selected;
          let obj = {};
          if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            obj["fieldId"] = formEl.id;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = formEl.selected.toString();
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = formEl.selected.toString();
          }
          if (Object.keys(obj).length) {
            const pair = {
              customerId: customerId,
              manufactureId: manufactureId ? manufactureId : null,
              garmentTypeId: garmentTypeId ? garmentTypeId : null
            };
            payload.push({ ...pair, ...obj });
          }
        }
      }
      try {
        const resp = await vm.$http.post("measurement/master", {
          data: payload.filter(el => !el.type),
          info: payload.filter(el => el.type)
        });
        const obj = {
          message: "Master measurement has been added",
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.$emit("updateOngoingCustomer");
        vm.$refs.addMeasurementsModal.close();
        vm.loadingEMModal = false;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.loadingEMModal = false;
      }
    }
  }
};
</script>

<style lang="scss" scoped></style>
