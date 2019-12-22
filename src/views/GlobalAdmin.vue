<template>
  <v-container>
    <v-row>
      <v-col>
        <v-btn id="create-store-button">Create Store</v-btn>
        <stepper-modal activator="#create-store-button"> </stepper-modal>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StepperModal from "@/components/stepper-modal/StepperModal.vue";
export default {
  components: {
    "stepper-modal": StepperModal
  }
};
</script>

<style scoped lang="scss"></style>
