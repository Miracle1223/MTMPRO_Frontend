<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" content-class="modal-addOrder">
    <v-card>
      <v-card-title class="headline">Add Measurements</v-card-title>
      <v-divider></v-divider>
      <v-container no-gutters fluid class="mx-auto">
        <v-row>
          <v-col class="pa-0">
            <div v-for="n in 3" :key="n" class="mb-4">
              <div class="d-flex justify-space-between px-3">
                <div>
                  <v-card-title>Shirt</v-card-title>
                  <v-card-subtitle>Mel Gambert</v-card-subtitle>
                </div>
                <div>
                  <v-checkbox hide-details class="text-right" v-model="allowSpaces[n]"></v-checkbox>
                </div>
              </div>
              <v-divider class="pa-0"></v-divider>
            </div>
          </v-col>
        </v-row>
      </v-container>

      <v-card-actions>
        <v-spacer></v-spacer>
        <ModalButtons
          @cancel="cancel"
          @save="continueAddOrder"
          saveText="continue"
          :goodLoading="isLoading"
        />
      </v-card-actions>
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
      isLoading: true,
      allowSpaces: []
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
    async continueAddOrder() {
      alert("okay done");
    }
  }
};
</script>
<style lang="scss">
.modal-addOrder {
  width: 25% !important;
  @media screen and (max-width: 1200px) {
    width: 45% !important;
  }
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
}
</style>

<style scoped lang="scss"></style>
