<template>
  <v-container>
    <v-row>
      <v-col>
        <v-btn id="create-store-button">Create Store</v-btn>
        <stepper-modal activator="#create-store-button" :steps="steps">
          <template v-slot:modal-content="slotProps">
            <!-- garment type -->
            <div v-if="slotProps.currentStep === 0" class="ohy-auto">
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
              first<br /><br /><br /><br /><br /><br />
            </div>

            <!-- measurements -->
            <div v-else-if="slotProps.currentStep === 1">
              second
            </div>
            <!-- design fields -->
            <v-row dense v-else-if="slotProps.currentStep === 2">
              three
            </v-row>
          </template>
        </stepper-modal>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StepperModal from "@/components/stepper-modal/StepperModal.vue";
export default {
  components: {
    "stepper-modal": StepperModal
  },
  data() {
    return {
      steps: [
        {
          name: "Info",
          isComplete: false
        },
        {
          name: "Measurements",
          isComplete: false
        },
        {
          name: "Design Fields",
          isComplete: false
        }
      ]
    };
  }
};
</script>
<style lang="scss">
.stepper-modal {
  width: 60%;
  height: 60%;
}
</style>

<style scoped lang="scss">
.ohy-auto {
  overflow: auto;
}
</style>
