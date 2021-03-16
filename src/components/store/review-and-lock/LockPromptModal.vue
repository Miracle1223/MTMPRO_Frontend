<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title>Finalize this garment?</v-card-title>
      <v-card-text class="pt-0">
        This will create a permanent record of the garment's measurements and
        design details. Once finalized, you will not be able to make additional
        changes, or delete this garment.
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        @save="confirmLock"
        :saveText="'Finalize'"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  props: {
    activator: String
  },
  components: {
    ModalButtons
  },
  data() {
    return {
      isOpen: false
    };
  },
  methods: {
    open() {
      this.isOpen = true;
      this.$emit("toggleLock");
    },
    close() {
      this.isOpen = false;
      this.$emit("toggleLock");
    },
    confirmLock() {
      this.$emit("lock-confirm");
      this.isOpen = false;
    }
  }
};
</script>
<style scoped lang="scss"></style>
