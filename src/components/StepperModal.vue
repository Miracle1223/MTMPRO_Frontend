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
        <div>
          <v-row align="center" class="px-10 py-5" no-gutters>
            <template v-for="(step, i) in steps">
              <v-icon
                :color="
                  currentStep > i || i === currentStep ? 'primary' : 'grey'
                "
                :key="'icon' + step.name"
              >
                {{
                  currentStep > i
                    ? "mdi-check-circle"
                    : "mdi-checkbox-blank-circle-outline"
                }}
              </v-icon>
              <div
                class="pl-1 title"
                :key="'name' + step.name"
                :style="
                  'color:' +
                    (currentStep > i || i === currentStep
                      ? theme.primary
                      : 'grey')
                "
              >
                {{ step.name }}
              </div>
              <v-divider
                class="mx-5"
                :key="'div' + step.name"
                v-if="i !== steps.length - 1"
              ></v-divider>
            </template>
          </v-row>
          <v-row>
            <v-divider></v-divider>
          </v-row>
        </div>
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
              <v-btn color="primary">Previous</v-btn>
              <v-btn color="error" @click="dialog = false">Cancel</v-btn>
              <v-btn color="primary" @click="currentStep += 1">
                Next
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
export default {
  props: {
    activator: String
  },
  data() {
    return {
      dialog: false,
      currentStep: 0,
      steps: [
        // {
        //     name: 'Type',
        //     isComplete: false,
        // },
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
