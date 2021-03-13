<template>
  <stepper-modal
    ref="modal"
    v-slot:modal-content="slotProps"
    :steps="steps"
    @save="save"
  >
    <v-overlay absolute="" :value="!isReady" color="background">
      <v-progress-circular
        indeterminate
        color="accent"
        size="65"
        width="2"
      ></v-progress-circular>
    </v-overlay>

    <!--step 0-->
    <v-scroll-x-reverse-transition hide-on-leave>
      <v-row v-if="slotProps.currentStep === 0 && isReady">
        <manage-fields-card
          :fields.sync="measurementFields"
          :newFieldObject="newMsmntFieldObject"
          @fieldToggled="toggleField"
          @deletefield="dfMeasurement"
          :showManage="true"
          ref="mfcMeasurement"
        ></manage-fields-card>

        <selected-fields-card
          :fields="activeMeasurementFields"
          @fieldToggled="toggleField"
        ></selected-fields-card>
      </v-row>
    </v-scroll-x-reverse-transition>

    <!--step 1-->
    <v-scroll-x-reverse-transition hide-on-leave>
      <v-row v-if="slotProps.currentStep === 1 && isReady">
        <manage-fields-card
          :fields.sync="designOptionFields"
          :newFieldObject="newDesignFieldObject"
          @fieldToggled="toggleField"
          @deletefield="dfDesign"
          :showManage="true"
          ref="mfcDesign"
        ></manage-fields-card>

        <selected-fields-card
          :currentStep="slotProps.currentStep"
          :fields="activeDesignOptionFields"
          @fieldToggled="toggleField"
        ></selected-fields-card>
      </v-row>
    </v-scroll-x-reverse-transition>
  </stepper-modal>
</template>

<script>
import StepperModal from "@/components/manage-fields/StepperModal.vue";
import ManageFieldsCard from "@/components/manage-fields/ManageFieldsCard.vue";
import SelectedFieldsCard from "@/components/manage-fields/SelectedFieldsCard.vue";
import { isNotNullish } from "@/utils/utils.js";
import { mapActions, mapGetters } from "vuex";
export default {
  components: {
    StepperModal,
    ManageFieldsCard,
    SelectedFieldsCard
  },
  data() {
    return {
      garmentTypeId: null,
      garmentTypeTemplateId: null,
      newMsmntFieldObject: null,
      newDesignFieldObject: null,
      steps: [
        {
          name: "Measurements"
        },
        {
          name: "Garment Details"
        }
      ],
      measurementFields: null,
      designOptionFields: null,
      activeMeasurementFields: null,
      activeDesignOptionFields: null,
      isLoading: false
    };
  },
  computed: {
    ...mapGetters({
      parentGarInfo: "parentGarInfo",
      storeId: "storeId"
    }),
    isReady() {
      return (
        !this.isLoading &&
        isNotNullish(this.garmentTypeId) &&
        isNotNullish(this.garmentTypeTemplateId) &&
        this.newMsmntFieldObject &&
        this.measurementFields &&
        this.designOptionFields &&
        this.activeMeasurementFields &&
        this.activeDesignOptionFields
      );
    }
  },
  methods: {
    ...mapActions({
      setParGarInfo: "setParentGarInfo" // will setOngoingCustomer
    }),
    async open(gt, item = null) {
      if (item) {
        // update this to store
        this.setParGarInfo(item);
      }
      const vm = this;
      vm.isLoading = true;
      if (item) {
        vm.$refs.modal.open(item);
      } else {
        vm.$refs.modal.open(gt);
      }
      vm.garmentTypeId = gt.id;
      vm.garmentTypeTemplateId = gt.id;

      vm.newMsmntFieldObject = {
        name: "",
        inputType: null,
        options: [],
        isGlobal: true,
        type: "MEASUREMENT",
        parentGarmentTypeId: this.garmentTypeId
      };
      vm.newDesignFieldObject = {
        name: "",
        inputType: null,
        options: [],
        isGlobal: true,
        type: "DESIGN_OPTION",
        parentGarmentTypeId: this.garmentTypeId
      };
      const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
      let apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}`;
      let gttfbody = { parentGarmentTypeId: vm.garmentTypeId };
      if (vm.$route.name === "admin-settings") {
        apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}&parentManufacturerId=${item.manufacturer.id}&storeId=${vm.storeId}`;
        gttfbody["parentManufacturerId"] = item.manufacturer.id;
        gttfbody["storeId"] = vm.storeId;
      }
      try {
        const gtReq = await vm.$http.get(apiUrl);
        const gtFields = gtReq.data;

        const gttReq = await vm.$http.post(
          `/garment-type-templates/fields`,
          gttfbody
        );
        const gttFields = gttReq.data;

        const gttFieldIds = gttFields.map(f => f.fieldId);
        gtFields.forEach(f => {
          if (gttFieldIds.includes(f.id)) {
            vm.$set(f, "isSelected", true);
            vm.$set(
              f,
              "displayOrder",
              gttFields.find(field => field.fieldId === f.id).displayOrder
            );
          } else {
            vm.$set(f, "isSelected", false);
          }
        });
        const measurementFields = gtFields.filter(
          f => f.type === "MEASUREMENT"
        );
        const designOptionFields = gtFields.filter(
          f => f.type === "DESIGN_OPTION"
        );

        this.measurementFields = measurementFields;
        this.designOptionFields = designOptionFields;

        this.activeMeasurementFields = this.measurementFields
          .filter(f => f.isSelected)
          .sort((a, b) => a.displayOrder - b.displayOrder);
        this.activeDesignOptionFields = this.designOptionFields
          .filter(f => f.isSelected)
          .sort((a, b) => a.displayOrder - b.displayOrder);

        this.isLoading = false;
        // get selected fields, set fields and selected arrays as props to modals
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    toggleField(field) {
      field.isSelected = !field.isSelected;
      if (field.type === "MEASUREMENT") {
        if (field.isSelected) {
          this.activeMeasurementFields.unshift(field);
        } else {
          const index = this.activeMeasurementFields.findIndex(
            f => f.id === field.id
          );
          this.activeMeasurementFields.splice(index, 1);
        }
      } else if (field.type === "DESIGN_OPTION") {
        if (field.isSelected) {
          this.activeDesignOptionFields.unshift(field);
        } else {
          const index = this.activeDesignOptionFields.findIndex(
            f => f.id === field.id
          );
          this.activeDesignOptionFields.splice(index, 1);
        }
      }
    },
    async save(param) {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "application/json"
        }
      };
      const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
      const msmntGttToFields = vm.activeMeasurementFields.map((f, i) => {
        const obj = {};
        obj.fieldId = f.id;
        obj.displayOrder = i + 1;
        return obj;
      });
      const designGttToFields = vm.activeDesignOptionFields.map((f, i) => {
        const obj = {};
        obj.fieldId = f.id;
        obj.displayOrder = i + 1;
        return obj;
      });

      const gttToFields = msmntGttToFields.concat(designGttToFields);
      let payload = {
        fields: gttToFields
      };
      if (vm.$route.name === "admin-settings") {
        payload["parentManufacturerId"] = vm.parentGarInfo.manufacturer.id;
        payload["storeId"] = vm.storeId;
      }
      try {
        const gttfReq = await vm.$http.put(
          "/garment-type-templates/save-fields/" + this.garmentTypeTemplateId,
          payload,
          options
        );
        const obj = {
          message: "Form saved",
          color: "success"
        };
        if (param === 1) {
          vm.$root.openSnackbar(obj);
        } else {
          vm.$root.openSnackbar(obj);
          vm.$refs.modal.close();
        }
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async dfMeasurement(field) {
      const res = await this.deleteFormField(field.id);
      if (res) {
        this.measurementFields = this.measurementFields.filter(
          f => f.id !== field.id
        );
      }
      this.$refs.mfcMeasurement.resetRemovePrompt();
    },
    async dfDesign(field) {
      const res = await this.deleteFormField(field.id);
      if (res) {
        this.designOptionFields = this.designOptionFields.filter(
          d => d.id !== field.id
        );
      }
      this.$refs.mfcDesign.resetRemovePrompt();
    },
    async deleteFormField(id) {
      const vm = this;
      try {
        const res = await vm.$http.delete("/field/" + id);
        const obj = {
          message: "Field deleted",
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        return true;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
.scroll-fade-enter-active {
  transition: all 2s ease;
  animation-delay: 2s;
}
.scroll-fade-leave-active {
  transition: all 2s ease;
}
</style>
