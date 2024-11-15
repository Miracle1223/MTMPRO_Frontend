<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card class="pa-1">
      <v-card-title class="pb-2">New Order Recommended</v-card-title>
      <v-card-text class="pt-0 pb-10">
        This order was created more than 30 days ago. For optimal data
        management, first create a new order, then click
        <strong>Add Garments</strong> and then the <strong>Reorder</strong> tab.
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
          <v-icon right class="mr-n1" size="16">mdi-arrow-right</v-icon>
        </v-btn>
        <v-btn text @click="handleContinue"> Continue Anyway</v-btn>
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
