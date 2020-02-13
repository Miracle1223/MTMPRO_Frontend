<template>
  <stepper-modal ref="modal" v-slot:modal-content="slotProps" :steps="steps">
    <v-overlay absolute="" :value="!isReady" color="white">
      <v-progress-circular
        indeterminate
        size="64"
        color="primary"
      ></v-progress-circular>
    </v-overlay>
    <template v-if="slotProps.currentStep === 0 && isReady">
      <measurement-fields-card
        :fields="measurementFields"
        :newFieldObject="newMsmntFieldObject"
      ></measurement-fields-card>
      <active-fields-card
        :fields="activeMeasurementFields"
      ></active-fields-card>
    </template>
  </stepper-modal>
</template>

<script>
import StepperModal from "@/components/stepper-modal/StepperModal.vue";
import MeasurementFieldsCard from "./MeasurementFieldsCard.vue";
import ActiveFieldsCard from "./ActiveFieldsCard.vue";
import { isNotNullish } from "@/utils/utils.js";
export default {
  components: {
    StepperModal,
    MeasurementFieldsCard,
    ActiveFieldsCard
  },
  data() {
    return {
      garmentTypeId: null,
      garmentTypeTemplateId: null,
      newMsmntFieldObject: null,
      steps: [
        {
          name: "Measurements"
        },
        {
          name: "Design"
        }
      ],
      measurementFields: null,
      designOptionFields: null,
      isLoading: false
    };
  },
  computed: {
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
    },
    activeMeasurementFields() {
      if (!this.measurementFields) {
        return null;
      }
      return this.measurementFields.filter(f => f.isSelected);
    },
    activeDesignOptionFields() {
      if (!this.designOptionFields) {
        return null;
      }
      return this.designOptionFields.filter(f => f.isSelected);
    }
  },
  methods: {
    async open(gt) {
      this.isLoading = true;
      this.$refs.modal.open();
      this.garmentTypeId = gt.id;
      this.garmentTypeTemplateId = gt.templates[0].id;

      this.newMsmntFieldObject = {
        name: "Field Name",
        inputType: null,
        options: [],
        isGlobal: true,
        type: "MEASUREMENT",
        parentGarmentTypeId: this.garmentTypeId
      };

      const gtReq = await this.$http.get(
        `/field?parentGarmentTypeId=${this.garmentTypeId}`
      );
      const gtFields = gtReq.data;
      // console.log('Garment Type Fields: ', gtFields)
      const gttReq = await this.$http.get(
        `/garment-type-templates/${this.garmentTypeTemplateId}`
      );
      const gttFields = gttReq.data.fields;

      // console.log("gtt fields: ", gttFields);
      const gttFieldIds = gttFields.map(f => f.id);
      gtFields.forEach(f => {
        f.isSelected = gttFieldIds.includes(f.id);
      });
      const measurementFields = gtFields.filter(f => f.type === "MEASUREMENT");
      const designOptionFields = gtFields.filter(
        f => f.type === "DESIGN_OPTION"
      );

      this.measurementFields = measurementFields;
      this.designOptionFields = designOptionFields;

      this.isLoading = false;
      // get selected fields, set fields and selected arrays as props to modals
    }
  }
};
</script>

<style scoped lang="scss"></style>
