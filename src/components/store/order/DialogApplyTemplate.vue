<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    scrollable
    max-width="400"
  >
    <v-card>
      <v-card-title class="title"
        >Apply {{ choosedTemplate.name }}?</v-card-title
      >
      <v-card-text class="scrollable pt-0 notice"
        >This will overwrite any existing values for the selected
        {{ choosedTemplate.garmentType.name }}.</v-card-text
      >
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          elevation="0"
          color="primary"
          class="px-4"
          @click="continueAddTemplateValues"
        >
          Apply {{ isTryonSize ? "Try-on Size" : "Template" }}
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
      isTryonSize: false,
      choosedTemplate: {
        name: "",
        garmentType: {
          name: "",
        },
      },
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
    open(val, isTryonSize = false) {
      // this.choosedTemplate = {};
      this.choosedTemplate = val;
      this.isTryonSize = isTryonSize;
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
      this.showBtns = false;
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
