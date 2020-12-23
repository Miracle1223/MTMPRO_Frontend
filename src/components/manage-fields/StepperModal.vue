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
      <v-card class="mh-100 oh-hidden background">
        <div class="scrollable h-100">
          <!-- Top -->
          <stepper-modal-top
            :steps="steps"
            :currentStep="currentStep"
          ></stepper-modal-top>
          <!-- Middle -->
          <v-container>
            <div class="pb-0 px-6">
              <v-row class="h-100">
                <slot name="modal-content" :currentStep="currentStep"> </slot>
              </v-row>
            </div>
          </v-container>
        </div>
        <!-- Bottom -->
        <div class="grey lighten-3 stepper-actions">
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
                  currentStep === steps.length - 1 ? finalButtonText : "Next"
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
      default: "Save all",
      type: String
    },
    steps: Array
  },
  data() {
    return {
      dialog: false,
      currentStep: 0
    };
  },
  methods: {
    open() {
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
        this.$emit("save");
      } else {
        this.currentStep += 1;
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

<style lang="scss" scoped>
.stepper-actions {
  z-index: 999;
}
.scrollable {
  overflow-y: scroll;
  overflow-x: hidden;
}
.v-dialog__content::v-deep .v-dialog {
  height: 100%;
}
// @media only screen and (max-width: 1536px) {
//   .v-dialog__content::v-deep .v-dialog {
//     min-height: 100vh;
//     min-width: 100%;
//     border-radius: 0px;
//     > .v-card {
//       border-radius: 0px;
//     }
//   }
// }
</style>
