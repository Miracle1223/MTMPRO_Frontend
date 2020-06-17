<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal"
  >
    <v-card>
      <v-card-title class="headline">New Measurements</v-card-title>
      <v-card-text>
        <h6>
          It will prompt user to select which garments they want to measure for,
          then launch them into a measurements screen.
        </h6>
      </v-card-text>
      <ModalButtons
        @cancel="resetForm"
        @save="createMeasurements"
        :goodLoading="isLoading"
      />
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
    activator: String
  },
  data() {
    return {
      isOpen: false,
      isLoading: true
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    resetForm() {
      this.isOpen = false;
    },
    async createMeasurements() {
      alert("okay done");
    }
  }
};
</script>
<style lang="scss">
.modal {
  width: 50% !important;
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
  @media screen and (min-width: 1904px) {
    width: 30% !important;
  }
}
</style>

<style scoped lang="scss"></style>
