<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="400"
    scrollable
  >
    <v-card v-if="choosedTemplate && choosedTemplate.garmentType">
      <v-card-title class="title"
        >Apply {{ choosedTemplate.name }}?</v-card-title
      >
      <v-card-text class="scrollable pt-0 notice"
        >This will overwrite any existing values for the selected
        {{ choosedTemplate.garmentType.name }}.</v-card-text
      >
      <!-- <v-card-text class="scrollable pt-0 notice" v-if="isMeasurement">
        <v-checkbox
          v-model="selected"
          label="Display deviations from Try-on Size measurements"
        ></v-checkbox>
      </v-card-text> -->
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          elevation="0"
          color="primary"
          @click="continueAddTemplateValues"
          class="px-4"
        >
          Apply Template
        </v-btn>
        <v-btn text @click="cancel"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  props: {
    activator: String,
    isMeasurement: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isOpen: false,
      selected: true,
      choosedTemplate: {},
    };
  },
  mounted() {
    document.addEventListener("keydown", this.saveKey);
  },
  beforeDestroy() {
    document.removeEventListener("keydown", this.saveKey);
  },
  methods: {
    saveKey(e) {
      if (e.key == "Enter" && this.isOpen) {
        this.continueAddTemplateValues();
      } else return;
    },
    open(val) {
      this.choosedTemplate = {};
      this.isOpen = true;
      this.choosedTemplate = val;
    },
    cancel() {
      this.isOpen = false;
    },
    continueAddTemplateValues() {
      this.$emit(
        "continueAddTemplateValues",
        this.choosedTemplate,
        this.selected
      );
      this.cancel();
    },
  },
};
</script>
<style scoped lang="scss"></style>
