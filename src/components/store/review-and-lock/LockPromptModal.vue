<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal-addOrder"
  >
    <v-card>
      <!--
			<v-icon
				color="grey lighten-3"
				style="position: absolute; font-size: 130px; top: -19px; right: -35px;"
				>mdi-alert-outline</v-icon
			>
-->
      <v-card-title>Lock Garment?</v-card-title>
      <v-card-text>
        This will create a permanent report of the garment's design and
        measurements. Once locked, you will not be able to make additional edits
        to this garment.
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>

        <modal-buttons
          @cancel="close()"
          @save="$emit('lockConfirm')"
          :saveText="'Lock Garment'"
          :loading="saving"
        />
      </v-card-actions>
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
    },
    close() {
      this.isOpen = false;
    }
  }
};
</script>
<style scoped lang="scss"></style>
