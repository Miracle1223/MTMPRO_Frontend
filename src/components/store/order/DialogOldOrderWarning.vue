<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="450">
    <v-card class="pa-1">
      <v-card-title>Order Over 30 Days Old</v-card-title>
      <v-card-text class="pt-0 notice">
        This order is over 30 days old. For optimal data management, please
        create a new order for each customer transaction. To add garments on a
        new order, select <strong>Add Garments</strong> and then choose the
        <strong>Reorder</strong> tab.
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          elevation="0"
          color="primary"
          class="px-4"
          @click="handleCreateNewOrder"
        >
          Create New Order
        </v-btn>
        <v-btn text @click="handleContinue"> Continue </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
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
    handleCreateNewOrder() {
      this.$emit("createNewOrder");
      this.cancel();
    },
    handleContinue() {
      this.$emit("continue");
      this.cancel();
    },
  },
};
</script>
