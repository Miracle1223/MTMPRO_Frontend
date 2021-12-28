<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title class="title pb-3">{{ headerText }}</v-card-title>
      <v-card-text class="pt-0">{{ bodyText }}</v-card-text>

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
        <v-btn text @click="cancel">
          Go Back
        </v-btn>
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
      default: false
    },
    headerText: {
      type: String,
      default: "Delete this item?"
    },
    bodyText: {
      type: String,
      default: "This action cannot be undone."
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
<style scoped lang="scss"></style>
