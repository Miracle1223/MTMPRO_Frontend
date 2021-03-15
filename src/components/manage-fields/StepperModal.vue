<template>
  <v-dialog
    v-model="dialog"
    persistent
    :content-class="contentClass"
    :activator="activator"
    max-width="1140"
    fullscreen
  >
    <v-card class="background">
      <!-- Toolbar -->
      <v-toolbar dark color="secondary" sticky>
        <v-toolbar-title>
          {{ manufacturer ? manufacturer.name : null }}
          {{ garmentType.name }}
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-toolbar-items class="mr-10 mobile-hide">
          <div class="autosave d-flex align-center">
            <v-icon size="24" v-if="linearLoading > 0">
              mdi-cloud-sync
            </v-icon>
            <v-icon size="24" v-else>
              mdi-cloud-check
            </v-icon>
            <span :class="linearLoading > 0 ? 'save-opacity' : ''" class="ml-3">
              Saved
            </span>
          </div>
        </v-toolbar-items>
        <v-btn icon @click="close({ loading: true })">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>

      <v-container>
        <v-card-text>
          <v-card outlined class="mt-4 pt-5">
            <!-- <v-card-title class="headline">{{ manufacturer ? manufacturer.name : null }}
            {{ garmentType.name }}</v-card-title> -->
            <v-tabs fixed-tabs ref="tabs" v-model="tab" icons-and-text>
              <v-tab href="#measurements">
                Measurements
                <v-icon size="30">mdi-human-male-height</v-icon>
              </v-tab>
              <v-tab href="#design">
                Design Details
                <v-icon size="30">mdi-palette-swatch</v-icon>
              </v-tab>

              <v-tabs-items :value="tab">
                <v-divider></v-divider>
                <v-tab-item value="measurements">
                  <slot name="modal-content" :currentStep="currentStep"> </slot>
                  <selected-fields-card
                    :fields="activeMeasurementFields"
                    @fieldToggled="toggleField"
                  ></selected-fields-card>
                </v-tab-item>
                <v-tab-item value="design">
                  Design Options
                </v-tab-item>
              </v-tabs-items>
            </v-tabs>
          </v-card>

          <!--         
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

        </div> -->
        </v-card-text>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script>
import SelectedFieldsCard from "@/components/manage-fields/SelectedFieldsCard.vue";
export default {
  components: {
    SelectedFieldsCard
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
  computed: {}
};
</script>

<style lang="scss" scoped>
.v-tab {
  letter-spacing: 0.015rem;
  font-size: 1rem;
  text-transform: none;
  font-weight: 400;
}

element.style {
  border-bottom: 1px solid rgb(221, 221, 221);
}
.theme--light.v-list-item:not(.v-list-item--active):not(.v-list-item--disabled) {
  color: rgba(0, 0, 0, 0.87) !important;
}
.v-list-item::v-deep {
  min-height: 60px;
  max-height: 60px;
}
</style>
