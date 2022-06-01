<template>
  <v-card>
    <v-list dense class="py-0">
      <v-list-item
        class="pl-4 pr-10"
        @click="navToOrderDetail(item.order, item.customer_id)"
      >
        <v-list-item-icon class="mr-3">
          <v-icon size="19">mdi-folder-move-outline</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Go to Order</v-list-item-title>
      </v-list-item>

      <v-list-item class="pl-4 pr-10" @click="viewForm(item)">
        <v-list-item-icon class="mr-3">
          <v-icon size="19">mdi-file-document-outline</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Review Garment</v-list-item-title>
      </v-list-item>

      <v-list-item class="pl-4 pr-10" @click="downloadPdf(item)">
        <v-list-item-icon class="mr-3">
          <v-icon size="19">mdi-tray-arrow-down</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Download PDF</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-card>
</template>

<script lang="ts">
export default {
  props: {
    activator: String,
    isLoading: {
      type: Boolean,
      default: false,
    },
    headerText: {
      type: String,
      default: "Delete this item?",
    },
    bodyText: {
      type: String,
      default: "This action cannot be undone.",
    },
  },
  data() {
    return {
      isOpen: false,
      promptContact: false,
      promptOrders: false,
      promptMeasurements: false,
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
      setTimeout(() => {
        this.promptContact = false;
        this.promptOrders = false;
        this.promptMeasurements = false;
      }, 200);
    },
    removeItem() {
      this.$emit("delete");
    },
  },
};
</script>
<style scoped lang="scss"></style>
