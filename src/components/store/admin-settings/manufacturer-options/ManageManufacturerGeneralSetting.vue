<template>
  <v-card ref="options" flat>
    <!-- <v-divider></v-divider> -->
    <div class="scrollable">
      <v-card-title class="pt-5 pb-2">Status</v-card-title>
      <v-card-text class="pb-8">
        <div>
          An Active status will display the manufacturer when creating new
          orders.
        </div>
        <v-switch
          v-model="active"
          @click="updateManufacturerShow"
          dense
          inset
          color="success"
          :label="true ? 'Active' : 'Inactive'"
          class="pt-0"
          hide-details
        ></v-switch>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-title class="pt-8 pb-2">Custom Name</v-card-title>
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
      <v-card-title class="pt-8 pb-2">Automatic Garment Numbers</v-card-title>
      <v-card-text class="pt-0">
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
        <!-- <v-radio-group
          dense
          hide-details
          class="pt-0"
          v-model="manufacturer.isAutomatic"
        >
          <v-radio
            :value="false"
            label="Leave garment numbers blank and edit manually"
            color="black"
          >
          </v-radio>
          <v-radio
            :value="true"
            label="Automatically generate a garment number for each new garment"
            color="black"
          >
          </v-radio>
        </v-radio-group> -->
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
      <!-- <v-divider></v-divider> -->
      <!-- Conversion -->
      <!-- <v-card-title class="pt-8 pb-2">Units and Conversion</v-card-title>
      <v-card-text class="pt-0 mb-12">
        <div class="pb-0">
          Optionally strike-out the old measurements and highlight the updated
          values, when the customers measurements have been modified since the
          previous order was submitted.
        </div>
        <div class="mt-5 d-flex flex-row">
          <div class="d-flex flex-column" style="min-width: 280px">
            <v-card-subtitle class="pa-0 caps"
              >Enter Measurements As</v-card-subtitle
            >
            <v-radio-group dense hide-details class="pt-0 mt-2">
              <v-radio :value="false" label="Inches" color="black"> </v-radio>
              <v-radio :value="true" label="Centimeters" color="black">
              </v-radio>
            </v-radio-group>
            <div class="mt-7">
              <v-card-subtitle class="pa-0 caps"
                >Customer Height Format</v-card-subtitle
              >
              <v-radio-group dense hide-details class="pt-0 mt-2">
                <v-radio
                  :value="false"
                  label="Feet and Inches (5' 11&quot;)"
                  color="black"
                >
                </v-radio>
                <v-radio
                  :value="true"
                  label='Total Inches (142")'
                  color="black"
                >
                </v-radio>
              </v-radio-group>
            </div>
          </div>
          <div class="d-flex flex-column relative" style="min-width: 280px">
            <v-card-subtitle class="pa-0 caps"
              ><v-icon
                v-if="$vuetify.breakpoint.smAndUp"
                size="28"
                color="grey darken-2"
                style="position: absolute; left: -50px; margin-top: -4px"
                >mdi-arrow-right-thin</v-icon
              >Print Measurements As</v-card-subtitle
            >
            <v-radio-group dense hide-details class="pt-0">
              <v-radio :value="false" label="Inches" color="black"> </v-radio>
              <v-radio :value="true" label="Centimeters" color="black">
              </v-radio>
            </v-radio-group>
          </div>
        </div>
      </v-card-text> -->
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
        prefix: "",
        // showManuCode: false,
      },
      displayName: "",
      autoNumber: false,
      active: false,
    };
  },
  async mounted() {
    this.active = this.manu.active;
    if (this.manu.displayName && this.manu.displayName.length) {
      this.displayName = this.manu.showName;
    }
    this.manufacturer.isAutomatic = this.manu.isAutomatic;
    this.manufacturer.prefix = this.manu.prefix;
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
      } catch {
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
      } catch {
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
  },
  computed: {
    ...mapGetters({ storeId: "storeId" }),
  },
};
</script>

<style scoped lang="scss">
.recipient-email::v-deep .v-input__append-outer .v-icon {
  color: var(--v-error-base) !important;
}
</style>
