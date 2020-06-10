<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal"
  >
    <v-card>
      <v-card-title class="headline">Add Garments</v-card-title>
      <v-container no-gutters fluid class="mx-auto">
        <v-row>
          <v-col>
            <v-card v-for="n in 3" :key="n" class="mb-4">
              <v-card-title>Shirt</v-card-title>
              <v-divider></v-divider>
              <div class="d-flex justify-space-between pa-4">
                <div>Mel Gambert</div>
                <div>
                  <v-icon>mdi-minus</v-icon>
                  <v-icon>mdi-plus</v-icon>
                </div>
              </div>
              <v-divider></v-divider>
              <div class="d-flex justify-space-between pa-4">
                <div>Trinity Apparel</div>
                <div>
                  <v-icon>mdi-minus</v-icon>
                  <v-icon>mdi-plus</v-icon>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
      <ModalButtons
        @cancel="resetForm"
        @save="createMeasurements"
        saveText="Add to cart"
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
