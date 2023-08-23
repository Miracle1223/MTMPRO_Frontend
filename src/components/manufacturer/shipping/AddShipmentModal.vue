<template>
  <v-dialog
    v-model="isOpen"
    persistent
    max-width="1200"
    :fullscreen="$vuetify.breakpoint.lgAndDown"
    transition="dialog-bottom-transition"
  >
    <v-card>
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="isOpen = false"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
      <v-stepper v-model="formStep" style="box-shadow: none" alt-labels>
        <v-stepper-header class="px-7">
          <v-stepper-step :complete="formStep > 1" step="1">
            <span class="stepper-caption">Destination</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 2" step="2">
            <span class="stepper-caption">Add Garments to Shipment</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 3" step="3">
            <span class="stepper-caption">Tracking Number</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 4" step="4">
            <span class="stepper-caption">
              <!-- View Packing Slip and Complete Shipment -->
              Complete Shipment
            </span>
          </v-stepper-step>
        </v-stepper-header>
        <!-- <v-divider></v-divider> -->
        <v-stepper-items>
          <!-- Step 1 -->
          <v-stepper-content
            step="1"
            class="step-content"
            :style="
              $vuetify.breakpoint.lgAndDown ? 'height: calc(100vh - 73px);' : ''
            "
          >
            <v-card-text class="pb-8">
              <div>
                <v-autocomplete
                  :items="stores"
                  item-text="name"
                  item-value="id"
                  outlined
                  label="Select Account"
                ></v-autocomplete>
                <!-- v-if selected account has garments with multiple ship-to locations. In autocomplete show the available ship-to in the current array of garments for the selected account -->
                <!-- <div>
                  <v-autocomplete outlined label="Ship To"></v-autocomplete>
                </div> -->
              </div>
            </v-card-text>
            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed large @click="reset()">Cancel</v-btn>
              <v-btn
                color="primary"
                elevation="0"
                @click="goToSecondStep()"
                large
              >
                Next
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>

          <!-- STEP 2 -->
          <v-stepper-content
            step="2"
            :style="
              $vuetify.breakpoint.lgAndDown ? 'height: calc(100vh - 73px);' : ''
            "
          >
            <v-divider></v-divider>
            <v-card-text class="d-flex flex-row">
              <!-- List of garments in production and rush production for the selected account (and applicable ship-to if selected, sort by date oldest to newest), checmark next to each garment item -->
              <div class="w-100">
                <v-card-text class="px-0"
                  >Available garments in Production and Rush
                  Production</v-card-text
                >
                <v-card outlined>
                  <v-data-table
                    :items-per-page="-1"
                    hide-default-footer
                  ></v-data-table>
                </v-card>
              </div>
              <!-- Add to shipment -->
              <div class="d-flex flex-column px-6" style="max-width: 150px">
                <v-btn class="mb-6" block>
                  Add<v-icon right>mdi-chevron-right</v-icon>
                </v-btn>
                <v-btn block>
                  <v-icon left>mdi-chevron-left</v-icon>Remove
                </v-btn>
              </div>
              <!-- Shipmet list  -->
              <div class="w-100">
                <v-card-text class="px-0">Garments in Shipment</v-card-text>

                <v-card outlined>
                  <v-data-table
                    :items-per-page="-1"
                    hide-default-footer
                  ></v-data-table>
                </v-card>
              </div>
            </v-card-text>
            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed @click="formStep = 1" large>
                <v-icon left>mdi-chevron-left</v-icon> Back
              </v-btn>
              <v-btn
                elevation="0"
                color="primary"
                @click="goToThirdStep()"
                large
              >
                Next
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>

          <!-- STEP 3 -->
          <v-stepper-content
            step="3"
            :style="
              $vuetify.breakpoint.lgAndDown ? 'height: calc(100vh - 73px);' : ''
            "
          >
            <v-card-text>
              <v-autocomplete outlined label="Carrier"></v-autocomplete>
              <v-text-field outlined label="Tracking Number"></v-text-field>
            </v-card-text>
            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed @click="formStep = 2" large>
                <v-icon left>mdi-chevron-left</v-icon> Back
              </v-btn>
              <v-btn
                elevation="0"
                color="primary"
                @click="goToFourthStep()"
                large
              >
                Next
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>

          <!-- STEP 4 -->
          <v-stepper-content
            step="4"
            :style="
              $vuetify.breakpoint.lgAndDown ? 'height: calc(100vh - 73px);' : ''
            "
          >
            <v-card-text>text</v-card-text>
            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed @click="formStep = 3" large>
                <v-icon left>mdi-chevron-left</v-icon> Back
              </v-btn>
              <v-btn
                elevation="0"
                color="primary"
                @click="createShipment"
                large
              >
                Create Shipment
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>
        </v-stepper-items>
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";

export default {
  props: {
    stores: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      isOpen: false,
      formStep: 1,
    };
  },

  computed: {
    ...mapGetters(["portalId"]),
  },
  methods: {
    open() {
      this.isOpen = true;
      this.fetchAccountsShippingInfo();
    },
    goToSecondStep() {
      this.formStep = 2;
    },
    goToThirdStep() {
      this.formStep = 3;
    },
    goToFourthStep() {
      this.formStep = 4;
    },
    createShipment() {},
    async fetchAccountsShippingInfo() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/m/portals/accounts/shipping-info/${vm.portalId}`
        );
        console.log(resp.data);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
  watch: {},
};
</script>
<style lang="scss" scoped>
.v-dialog__content::v-deep .scroll-bar {
  overflow-y: scroll !important;
}

// .v-input::v-deep {
//   .v-input__prepend-inner {
//     padding-right: 8px;
//   }
//   input {
//     font-size: 1.2rem !important;
//     padding: 8px 0 14px;
//   }
//   .v-icon {
//     font-size: 23px;
//     margin-bottom: 2px;
//   }
// }
.v-stepper::v-deep {
  .v-stepper__label {
    margin-top: -4px;
  }
  .v-stepper__content {
    padding: 0;
    min-height: 600px;
  }
}
.v-stepper__header {
  box-shadow: none;
}

.stepper-caption {
  font-size: 0.9rem;
}
</style>
