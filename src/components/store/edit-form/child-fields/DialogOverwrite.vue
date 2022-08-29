<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="550">
    <v-card>
      <v-card-title class="title pb-3">Overwrite?</v-card-title>
      <v-card-actions class="d-flex justify-space-between">
        <v-btn depressed dark color="error" @click="overwrite">
          Overwrite all
        </v-btn>
        <v-btn text @click="applyToEmptyFields">Apply to empty fields</v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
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
    applyToEmptyFields() {
      this.$emit("apply-to-empty");
    },
    overwrite() {
      this.$emit("overwrite");
    },
  },
};
</script>
<style scoped lang="scss"></style>
