<template>
  <v-row justify="center">
    <v-dialog
      v-model="dialog"
      persistent
      scrollable
      :content-class="contentClass"
      :activator="activator"
    >
      <v-card style="mh-100 oh-hidden">
        <!-- Top -->
        <stepper-modal-top
          :steps="steps"
          :currentStep="currentStep"
        ></stepper-modal-top>
        <!-- Center -->
        <div class="mh-100 oh-hidden center-container">
          <slot name="modal-content" :currentStep="currentStep"> </slot>
        </div>
        <!-- Bottom -->
        <div>
          <v-row no-gutters="">
            <v-divider></v-divider>
          </v-row>
          <v-row>
            <v-col class="d-flex justify-space-between">
              <v-btn
                class="ml-3"
                color="primary"
                :disabled="currentStep !== 1"
                @click="currentStep -= 1"
                >Previous</v-btn
              >
              <v-btn color="error" @click="close">Cancel</v-btn>
              <v-btn class="mr-3" color="primary" @click="forwardClick">
                {{
                  currentStep === steps.length - 1 ? finalButtonText : "Next"
                }}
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
<style>
.stepper-modal {
  width: 80%;
  height: 80%;
}
</style>

<style lang="scss">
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
