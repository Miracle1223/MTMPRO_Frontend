<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    scrollable
    max-width="450"
  >
    <v-card>
      <v-card-title class="title"
        >Apply {{ choosedTemplate.name }}?</v-card-title
      >
      <v-card-text class="scrollable pt-0 notice"
        >This will apply values for the '{{ choosedTemplate.name }}' template.
        <div>
          <v-switch dense inset color="primary darken-1">
            <template v-slot:label>
              <div>
                Clear all existing
                <span style="text-transform: lowercase">{{
                  choosedTemplate.garmentType.name
                }}</span>
                values
              </div>
            </template></v-switch
          >
        </div>
        <div class="notice-alert mt-5">
          <!-- <v-icon class="mr-1" style="margin-top: -2px; opacity: 0.7"
            >mdi-alert</v-icon
          > -->
          This action will overwrite 2 existing values.
        </div></v-card-text
      >

      <v-card-actions class="pt-0">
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
