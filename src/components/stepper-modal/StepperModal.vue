<template>
  <v-row justify="center">
    <v-dialog
      v-model="dialog"
      persistent
      scrollable
      content-class="garment-dialog-container"
      :activator="activator"
    >
      <v-card style="position:relative; max-height: 100%; overflow:hidden">
        <!-- Top -->
        <stepper-modal-top
          :steps="steps"
          :currentStep="currentStep"
        ></stepper-modal-top>
        <!-- Center -->
        <div class="mh-100 oh-hidden center-container">
          <!-- garment type -->
          <div v-if="currentStep === 0" class="w-100">
            first
          </div>

          <!-- measurements -->
          <div
            v-else-if="currentStep === 1"
            class="mh-100 oh-hidden w-100 d-flex justify-space-around"
          >
            second
          </div>
          <!-- design fields -->
          <v-row dense v-else-if="currentStep === 2">
            three
          </v-row>
        </div>
        <!-- Bottom -->
        <div>
          <v-row no-gutters="">
            <v-divider></v-divider>
          </v-row>
          <v-row no-gutters>
            <v-col class="d-flex justify-space-between ma-2">
              <v-btn color="primary" @click="currentStep -= 1">Previous</v-btn>
              <v-btn color="error" @click="dialog = false">Cancel</v-btn>
              <v-btn color="primary" @click="currentStep += 1">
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

    finalButtonText: {
      default: "create",
      type: String
    }
  },
  data() {
    return {
      dialog: false,
      currentStep: 0,
      steps: [
        {
          name: "Info",
          isComplete: false
        },
        {
          name: "Measurements",
          isComplete: false
        },
        {
          name: "Design Fields",
          isComplete: false
        }
      ]
    };
  },
  computed: {
    theme() {
      return this.$vuetify.theme.themes.light;
    }
  }
};
</script>

<style lang="scss">
.w-100 {
  width: 100%;
}

.h-100 {
  height: 100%;
}

.mh-100 {
  max-height: 100%;
}
.oh-hidden {
  overflow: hidden;
}
.oh-auto {
  overflow: auto;
}
.center-container {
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
