<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" content-class="modal">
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
                <div class="d-flex">
                  <v-btn @click="quantity > 0 ? quantity--: null">
                    <v-icon>mdi-minus</v-icon>
                  </v-btn>
                  <v-btn class="ml-3">
                    <v-icon @click="quantity++">mdi-plus</v-icon>
                  </v-btn>
                  <input class="custom-text-field ml-3 text-center" v-model="quantity" disabled="true" type="text">
                </div>
              </div>
              <v-divider></v-divider>
              <div class="d-flex justify-space-between pa-4">
                <div>Trinity Apparel</div>
                <div class="d-flex">
                  <v-btn @click="quantity > 0 ? quantity--: null">
                    <v-icon>mdi-minus</v-icon>
                  </v-btn>
                  <v-btn class="ml-3">
                    <v-icon @click="quantity++">mdi-plus</v-icon>
                  </v-btn>
                  <input class="custom-text-field ml-3 text-center" v-model="quantity" disabled="true" type="text">
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
      <ModalButtons
        @cancel="closeModal"
        @save="addToOrder"
        saveText="Add to order"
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
      isLoading: true,
      quantity: 0
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    closeModal() {
      this.isOpen = false;
    },
    async addToOrder() {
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
.custom-text-field {
  width: 66px;
  min-height: 39px;
  background: #d3d3d33d;
  border-radius: 3px;
  border: 1px solid #d3d3d33d;
  &:focus {
    outline: none;
  }
}
</style>

<style scoped lang="scss"></style>
