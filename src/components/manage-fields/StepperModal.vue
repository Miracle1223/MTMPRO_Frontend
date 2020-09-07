<template>
  <v-row justify="center">
    <v-dialog
      v-model="dialog"
      persistent
      scrollable
      :content-class="contentClass"
      :activator="activator"
      max-width="1185"
    >
      <v-card class="mh-100 oh-hidden">
        <!-- Top -->
        <stepper-modal-top
          :steps="steps"
          :currentStep="currentStep"
        ></stepper-modal-top>
        <!-- Center -->
        <v-card-text class="pb-0"
          ><v-row class="h-100">
            <slot name="modal-content" :currentStep="currentStep">
            </slot> </v-row
        ></v-card-text>
        <!-- Bottom -->
        <div>
          <v-row class="px-3 mt-n1 mb-1">
            <v-col col="4"
              ><v-btn
                class="ml-3"
                color="primary"
                :disabled="currentStep !== 1"
                @click="currentStep -= 1"
                ><v-icon size="22" dark class="mr-2 ml-n1"
                  >mdi-chevron-left</v-icon
                >Previous</v-btn
              ></v-col
            >
            <v-col col="4" class="text-center"
              ><v-btn text @click="close">Cancel</v-btn></v-col
            >
            <v-col col="4" class="text-right">
              <v-btn class="mr-3" color="primary" @click="forwardClick">
                {{
                  currentStep === steps.length - 1 ? finalButtonText : "Next"
                }}
                <v-icon
                  size="22"
                  dark
                  class="ml-2 mr-n1"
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
      default: "save",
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

<style lang="scss">
.stepper-modal {
  height: 100%;
}
.center-container {
  position: relative;
  display: flex;
  flex-grow: 1;
  .opt-col {
    width: 40%;
  }
}

.ghost {
  opacity: 0.5;
  background: #eff8ff;
}
</style>
