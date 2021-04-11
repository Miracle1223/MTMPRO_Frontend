<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="title"
        >Finalize garment?
        <v-spacer></v-spacer>
        <v-btn
          plain
          icon
          :ripple="false"
          @click="openSupportSite('https://support.mtmpro.com/?p=54')"
        >
          <v-icon left size="20">
            mdi-help-circle-outline
          </v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text class="pt-0 pb-10 text-block">
        This action will create a permanent record of this garment. You will not
        be able to edit or delete this garment once it is finalized.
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
import { openSupportSite } from "@/utils/supportSite";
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
    openSupportSite,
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
