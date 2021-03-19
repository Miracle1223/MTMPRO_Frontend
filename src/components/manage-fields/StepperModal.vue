<template>
  <v-dialog
    v-model="dialog"
    persistent
    :content-class="contentClass"
    :activator="activator"
    max-width="1140"
    fullscreen
  >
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
  </v-dialog>
</template>

<script>
import SelectedFieldsCard from "@/components/manage-fields/SelectedFieldsCard.vue";
export default {
  components: {
    // SelectedFieldsCard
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
      manufacturer: null,
      tab: null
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
