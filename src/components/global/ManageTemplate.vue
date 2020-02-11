<template>
  <stepper-modal ref="modal" v-slot:modal-content="slotProps" :steps="steps">
    <template v-if="slotProps.currentStep === 0">
      <measurement-fields-card
        :garmentTypeId="garmentTypeId"
        :garmentTypeTemplateId="garmentTypeTemplateId"
      ></measurement-fields-card>
    </template>
  </stepper-modal>
</template>

<script>
import StepperModal from "@/components/stepper-modal/StepperModal.vue";
import MeasurementFieldsCard from "./MeasurementFieldsCard.vue";
export default {
  components: {
    StepperModal,
    MeasurementFieldsCard
  },
  data() {
    return {
      garmentTypeId: null,
      garmentTypeTemplateId: null,
      steps: [
        {
          name: "Measurements"
        },
        {
          name: "Design"
        }
      ]
    };
  },
  methods: {
    open(gt) {
      this.garmentTypeId = gt.id;
      this.garmentTypeTemplateId = gt.templates[0].id;
      this.$refs.modal.open();
    }
  }
};
</script>

<style scoped lang="scss"></style>
