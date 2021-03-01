<template>
  <v-row justify="center">
    <v-dialog
      v-model="dialog"
      persistent
      scrollable
      :content-class="contentClass"
      :activator="activator"
      fullscreen
      transition="dialog-bottom-transition"
    >
      <v-card class="oh-hidden background">
        <div class="scrollable h-100">
          <!-- Toolbar -->
          <!-- <v-toolbar dark color="secondary" class="mb-4">
            <v-toolbar-title>
              (Manufacturer Name) (Garment Type)
            </v-toolbar-title>
          </v-toolbar> -->
          <!-- Top -->
          <v-container>
            <stepper-modal-top
              :steps="steps"
              :currentStep="currentStep"
              :garmentType="garmentType"
              :manufacturer="manufacturer"
            ></stepper-modal-top>
            <!-- Middle -->
            <div class="h-100 mb-6">
              <slot name="modal-content" :currentStep="currentStep"> </slot>
            </div>
          </v-container>
        </div>

        <!-- Bottom -->
        <div class="grey lighten-3">
          <v-row class="px-3 mt-0 mb-0">
            <v-col col="4"
              ><v-btn
                text
                class="ml-3"
                color="primary"
                :disabled="currentStep !== 1"
                @click="currentStep -= 1"
                ><v-icon size="22" dark class="mr-1 ml-n2"
                  >mdi-chevron-left</v-icon
                >Previous</v-btn
              ></v-col
            >
            <v-col col="4" class="text-center"
              ><v-btn text @click="close">Cancel</v-btn></v-col
            >
            <v-col col="4" class="text-right">
              <v-btn
                depressed
                class="mr-3"
                color="primary"
                @click="forwardClick"
              >
                {{
                  currentStep === steps.length - 1
                    ? finalButtonText
                    : "Save and Continue"
                }}
                <v-icon
                  size="22"
                  dark
                  class="ml-1 mr-n2"
                  v-if="currentStep !== 1"
                  >mdi-chevron-right</v-icon
                >
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
import StepperModalTop from "./StepperModalTop.vue";
export default {
  components: {
    StepperModalTop
  },
  props: {
    activator: String,
    contentClass: {
      default: "stepper-modal",
      type: String
    },
    finalButtonText: {
      default: "Save",
      type: String
    },
    steps: Array
  },
  data() {
    return {
      dialog: false,
      currentStep: 0,
      garmentType: null,
      manufacturer: null
    };
  },
  methods: {
    open(data) {
      this.manufacturer = data ? data.manufacturer : null;
      this.garmentType = data.garmentType
        ? data.garmentType
        : data.name
        ? data
        : null;
      this.dialog = true;
    },
    close() {
      this.dialog = false;
      setTimeout(() => {
        this.currentStep = 0;
      }, 500);
    },
    forwardClick() {
      if (this.currentStep === this.steps.length - 1) {
        this.$emit("save", "Save & Close");
      } else {
        this.currentStep += 1;
        this.$emit("save", this.currentStep);
      }
    }
  },
  computed: {
    theme() {
      return this.$vuetify.theme.themes.light;
    }
  }
};
</script>

<style lang="scss" scoped></style>
