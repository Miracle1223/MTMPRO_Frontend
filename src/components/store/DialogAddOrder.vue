<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="title">Add Order</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-3">Which client would you like to add an order for?</div>
        <v-autocomplete
          append-icon=""
          autofocus
          dense
          placeholder="Client Name"
        ></v-autocomplete>
      </v-card-text>
      <ModalButtons
        @cancel="cancel()"
        @save="saveOption"
        :saveText="'Continue'"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  components: {
    ModalButtons,
  },
  props: {
    activator: String,
  },
  data() {
    return {
      isOpen: false,
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
    saveOption() {},
  },
};
</script>
<style scoped lang="scss">
.v-input::v-deep {
  // .v-input__slot {
  //     padding: 0;
  // }
  .v-select__slot {
    padding-bottom: 3px !important;
  }
}
</style>
