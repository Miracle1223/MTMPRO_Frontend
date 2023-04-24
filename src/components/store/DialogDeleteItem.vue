<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title class="pb-3">Delete this {{ item }}?</v-card-title>
      <v-card-text v-if="fieldName" class="pt-0">{{ fieldName }}</v-card-text>
      <v-card-text class="pt-0">{{ bodyText }}</v-card-text>
      <v-card-text class="pt-0" v-if="hasPurchasedFabrics">
        <v-icon color="orange" class="mr-2">mdi-alert</v-icon>This garment has
        submitted fabrics orders. Deleting this garment will also delete the its
        fabric orders that are pending or have been sent.
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          depressed
          dark
          color="error"
          @click="removeItem"
          :loading="isLoading"
        >
          Delete
        </v-btn>
        <v-btn text @click="cancel"> Go Back </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  props: {
    activator: String,
    isLoading: {
      type: Boolean,
      default: false,
    },
    item: {
      type: String,
      default: "item",
    },
    bodyText: {
      type: String,
      default: "This action cannot be undone.",
    },
    hasPurchasedFabrics: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isOpen: false,
      fieldName: "",
    };
  },
  methods: {
    open(fieldName) {
      this.isOpen = true;
      this.fieldName = fieldName;
    },
    cancel() {
      this.isOpen = false;
    },
    removeItem() {
      this.$emit("remove");
    },
  },
};
</script>
<style scoped lang="scss"></style>
