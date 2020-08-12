<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal"
  >
    <v-card>
      <v-card-title class="headline">{{ headerText }}</v-card-title>
      <v-card-text>{{ bodyText }}</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <ModalButtons
          @cancel="cancel"
          @save="removeItem"
          saveText="Remove"
          :loading="isLoading"
          btnColor="error"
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
    activator: String,
    isLoading: {
      type: Boolean,
      default: false
    },
    headerText: {
      type: String,
      default: "Remove Item"
    },
    bodyText: {
      type: String,
      default: "Are you sure you want to delete!"
    }
  },
  data() {
    return {
      isOpen: false
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
    removeItem() {
      this.$emit("remove");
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
