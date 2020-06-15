<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" content-class="modal">
    <v-card>
      <v-card-title class="headline">Remove Item</v-card-title>
      <v-card-text>Are you sure you want to delete!</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <ModalButtons
          @cancel="cancel"
          @save="removeItem"
          saveText="Remove"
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
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
    async removeItem() {
      alert("okay done");
    }
  }
};
</script>
<style lang="scss">
.modal {
  width: 40% !important;
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
}
</style>

<style scoped lang="scss"></style>
