<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title>{{ headerText }}</v-card-title>
      <v-card-text class="pt-0">{{ bodyText }}</v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text large @click="cancel" class="mr-3">
          Go Back
        </v-btn>
        <v-btn
          dark
          large
          color="error"
          @click="removeItem"
          :loading="isLoading"
        >
          DELETE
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
