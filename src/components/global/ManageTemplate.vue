<template>
  <stepper-modal ref="modal" v-slot:modal-content="slotProps" :steps="steps">
    <template v-if="slotProps.currentStep === 0">
      <measurement-fields-card></measurement-fields-card>
      <measurement-fields-card></measurement-fields-card>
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
    open() {
      console.log("manage template open");
      this.$refs.modal.open();
    }
  }
};
</script>

<style scoped lang="scss"></style>
