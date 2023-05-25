<template>
  <v-card ref="options" flat>
    <!-- <v-divider></v-divider> -->
    <div class="scrollable">
      <v-card-title class="pt-6">Status</v-card-title>
      <v-card-text class="pb-10">
        <div>
          An Active status will display the manufacturer when creating new
          orders.
        </div>
        <v-switch
          v-model="active"
          @click="updateManufacturerShow"
          dense
          inset
          color="success lighten-1"
          :label="true ? 'Active' : 'Inactive'"
          class="pt-0"
          hide-details
        ></v-switch>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-title class="pt-8">Custom Name</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-5">
          Setting a custom name will replace the name '{{ manu.name }}' in
          MTMPRO. The original manufacturer name will still be visible in the
          settings.
        </div>
        <div class="d-flex align-center pt-2 pb-7">
          <v-text-field
            v-model="displayName"
            placeholder="Custom Name"
            outlined
            style="max-width: 250px"
            hide-details
            clearable
          ></v-text-field>
          <v-btn depressed class="ml-3 primary--text" @click="saveDisplayName()"
            >Save</v-btn
          >
        </div>
      </v-card-text>
      <v-divider></v-divider>
      <!-- Garment Numbers -->
      <v-card-title class="pt-8">Automatic Garment Numbers</v-card-title>
      <v-card-text>
        <div class="pb-0">
          Automatically generate a unique garment number for each new
          {{ manu.name }} garment. Garment numbers can still be edited after
          they are generated. If this option is not selected, garment numbers
          will be blank by default.
        </div>
        <v-switch
          dense
          inset
          color="primary darken-1"
          v-model="manufacturer.isAutomatic"
          label="Automatically generate garment numbers"
          @click="updateManufacturer"
        ></v-switch>
        <div v-if="manufacturer.isAutomatic" class="mb-7">
          <v-card-subtitle class="caps pl-0 pt-6 pb-1"
            >Number Prefix</v-card-subtitle
          >
          <div class="pb-6">
            Add a custom prefix to your garment numbers for
            {{ manu.name }}. For example, a prefix of ABC will create a garment
            number of ABC-xxxx. Leave this field blank to omit this option.
          </div>
          <div class="d-flex align-center">
            <v-text-field
              v-if="manufacturer.isAutomatic"
              style="max-width: 250px"
              v-model="manufacturer.prefix"
              hide-details
              outlined
              placeholder="ABC"
            >
            </v-text-field>
            <v-text-field
              v-else
              dense
              outlined
              style="max-width: 250px"
              hide-details
              disabled
              placeholder="ABC"
            >
            </v-text-field>
            <v-btn depressed class="primary--text ml-3" @click="updatePrefix">
              Save
            </v-btn>
          </div>
        </div>
      </v-card-text>
      <!-- Conversion Options -->
      <template v-if="isMeasurementConversionEnabled">
        <v-divider></v-divider>
        <v-card-title class="pt-8">Units and Conversion</v-card-title>
        <v-card-text class="pt-0 mb-4">
          <div class="pb-6">
            Placeholder text: When ordering fabric, fabric lengths can be
            entered in yards, and automatically converted to meters, or vice
            versa. The converted units are displayed on fabric purchase orders
            and finished garment orders.
          </div>
          <div class="d-flex flex-row">
            <div class="d-flex flex-column" style="min-width: 238px">
              <v-card-text
                class="pa-0 font-weight-bold grey--text text--darken-2"
                >Enter measurements as</v-card-text
              >
              <v-radio-group
                v-model="manufacturer.unit"
                dense
                hide-details
                class="pt-0 mt-2"
              >
                <v-radio
                  :value="0"
                  label="Imperial (Inches and Pounds)"
                  color="black"
                >
                </v-radio>
                <v-radio
                  :value="1"
                  label="Metric (Centimeters and Kilograms)"
                  color="black"
                >
                </v-radio>
              </v-radio-group>

              <v-slide-y-transition>
                <div v-if="manufacturer.unit == 0">
                  <v-card-text
                    class="mt-6 pa-0 font-weight-bold grey--text text--darken-2"
                    >Enter height format as</v-card-text
                  >
                  <v-radio-group
                    v-model="manufacturer.heightUnit"
                    dense
                    hide-details
                    class="pt-0 mt-2"
                  >
                    <v-radio
                      :value="0"
                      label="Feet and Inches (5' 11&quot;)"
                      color="black"
                    ></v-radio>
                    <v-radio
                      :value="1"
                      label='Total Inches (142")'
                      color="black"
                    ></v-radio>
                  </v-radio-group>
                </div>
              </v-slide-y-transition>
            </div>

            <div class="d-flex flex-column relative">
              <v-icon
                v-if="$vuetify.breakpoint.smAndUp"
                size="28"
                color="grey darken-2"
                style="position: absolute; left: -56px; margin-top: -2px"
                >mdi-arrow-right-thin</v-icon
              >
              <v-card flat>
                <v-card-text
                  class="pa-0 font-weight-bold grey--text text--darken-2"
                >
                  Order measurements as
                </v-card-text>
                <v-radio-group
                  v-model="manufacturer.targetUnit"
                  :disabled="manufacturer.isUserOption != 1"
                  dense
                  hide-details
                  class="pt-0 mt-2"
                >
                  <v-radio :value="0" label="Inches" color="black"> </v-radio>
                  <v-radio :value="1" label="Centimeters" color="black">
                  </v-radio>
                </v-radio-group>
                <template v-if="manufacturer.targetUnit == 0">
                  <v-card-text
                    class="mt-6 pa-0 font-weight-bold grey--text text--darken-2"
                    >Order height format as</v-card-text
                  >
                  <v-radio-group
                    v-model="manufacturer.targetHeightUnit"
                    :disabled="manufacturer.isUserOption != 1"
                    dense
                    hide-details
                    class="pt-0 mt-2"
                  >
                    <template v-if="!manufacturer.targetUnit">
                      <v-radio
                        :value="0"
                        label="Feet and Inches (5' 11&quot;)"
                        color="black"
                      ></v-radio>
                      <v-radio
                        :value="1"
                        label='Total Inches (142")'
                        color="black"
                      ></v-radio>
                    </template>
                    <template v-else>
                      <v-radio
                        :value="0"
                        label="Meters (1.8)"
                        color="black"
                      ></v-radio>
                      <v-radio
                        :value="1"
                        label="Centimeters (180)"
                        color="black"
                      ></v-radio>
                    </template>
                  </v-radio-group>
                </template>
              </v-card>
            </div>
          </div>
          <div class="mt-8">
            <v-icon
              v-if="manufacturer.unit !== manufacturer.targetUnit"
              size="30"
              class="mr-2"
              color="blue"
            >
              mdi-calculator-variant
            </v-icon>
            <v-icon v-else size="30" class="mr-2">
              mdi-calculator-variant-outline
            </v-icon>
            <span
              :class="
                manufacturer.unit !== manufacturer.targetUnit ||
                (manufacturer.unit == 0 &&
                  manufacturer.heightUnit !== manufacturer.targetHeightUnit)
                  ? 'blue--text text--darken-1'
                  : ''
              "
            >
              Unit conversion is
              <span
                v-if="
                  manufacturer.unit !== manufacturer.targetUnit ||
                  (manufacturer.unit == 0 &&
                    manufacturer.heightUnit !== manufacturer.targetHeightUnit)
                "
              >
                on
              </span>
              <span v-else>off</span>
            </span>
          </div>
          <div class="mt-12">
            <v-btn
              color="primary"
              depressed
              @click="updateUnit()"
              :loading="updatingUnit"
            >
              Save
            </v-btn>
          </div>
        </v-card-text>
      </template>
    </div>
  </v-card>
</template>

<script>
import { mapGetters } from "vuex";
export default {
  props: {
    activator: String,
    manu: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      manufacturer: {
        isAutomatic: true,
        isUserOption: 1,
        prefix: "",
        unit: 0,
        targetUnit: 0,
        heightUnit: 0,
        targetHeightUnit: 0,
        // showManuCode: false,
      },
      displayName: "",
      autoNumber: false,
      active: false,
      updatingUnit: false,
    };
  },
  async mounted() {
    this.active = this.manu.active;
    if (this.manu.displayName && this.manu.displayName.length) {
      this.displayName = this.manu.showName;
    }
    this.manufacturer.isAutomatic = this.manu.isAutomatic;
    this.manufacturer.isUserOption = this.manu.isUserOption;
    this.manufacturer.prefix = this.manu.prefix;
    this.manufacturer.unit = this.manu.unit;
    this.manufacturer.targetUnit = this.manu.targetUnit;
    this.manufacturer.heightUnit = this.manu.heightUnit;
    this.manufacturer.targetHeightUnit = this.manu.targetHeightUnit;
  },
  methods: {
    close() {
      this.displayName = "";
    },
    async saveDisplayName() {
      try {
        if (!this.displayName && this.manu.showName !== this.manu.name) {
          let deleteID;
          if (this.manu.displayName.length) {
            this.manu.displayName.forEach((el) => {
              if (el.displayName === this.manu.showName) {
                deleteID = el.id;
              }
            });
          }
          await this.$http.delete(
            `/manufacturers/displayName/${this.storeId}/${deleteID}`
          );
        } else if (
          this.displayName &&
          this.displayName !== this.manu.showName
        ) {
          const payload = {
            displayName: this.displayName,
            storeId: this.storeId,
            manuId: this.manu.id,
          };
          await this.$http.put("/manufacturers", payload);
        }

        const obj = {
          message: `Custom name updated`,
          color: "success",
        };
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async updateManufacturer() {
      const vm = this;
      try {
        const payload = {
          isAutomatic: vm.manufacturer.isAutomatic,
          storeId: vm.storeId,
        };
        await vm.$http.put("/manufacturers/update/" + vm.manu.id, payload);

        const obj = {
          message: vm.manufacturer.isAutomatic
            ? "Automatic garment numbers enabled"
            : !vm.manufacturer.isAutomatic
            ? "Automatic garment numbers disabled"
            : "",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async updatePrefix() {
      const vm = this;
      try {
        const payload = {
          prefix: vm.manufacturer.prefix,
          storeId: vm.storeId,
        };
        await vm.$http.put("/manufacturers/update/" + vm.manu.id, payload);

        const obj = {
          message: "Number prefix updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async updateManufacturerShow() {
      const vm = this;

      try {
        const manuId = vm.manu.id;
        await vm.$http.post(`/manufacturers/show/${vm.storeId}/${manuId}`, {
          isShow: vm.active,
        });
        const obj = {
          message: `Status updated`,
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async updateUnit() {
      const vm = this;
      try {
        vm.updatingUnit = true;
        const payload = {
          unit: vm.manufacturer.unit,
          targetUnit: vm.manufacturer.targetUnit,
          heightUnit: vm.manufacturer.heightUnit,
          targetHeightUnit: vm.manufacturer.targetHeightUnit,
          storeId: vm.storeId,
        };
        await vm.$http.put("/manufacturers/unit/" + vm.manu.id, payload);

        const obj = {
          message: "Unit conversion updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.updatingUnit = false;
    },
  },
  computed: {
    ...mapGetters(["storeId", "isMeasurementConversionEnabled"]),
  },
  watch: {
    "manufacturer.unit"() {
      // alert();
    },
  },
};
</script>

<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
