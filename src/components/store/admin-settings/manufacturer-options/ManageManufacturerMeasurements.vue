<template>
  <v-card flat>
    <v-row>
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Height and Weight Fields</v-card-title>
        <v-card-text class="pt-0 pb-10">
          <p>
            Toggle on or off the height and weight fields in the measurements
            for {{ manu.name }}. Toggling both options off will hide the section
            completely.
          </p>
          <p>
            Check with your manufacturer if you are not sure which fields to
            display.
          </p>
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pt-8">
          <v-checkbox
            v-model="showHeight"
            label="Height"
            class="mt-0 pt-0"
            hide-details
            color="primary"
          ></v-checkbox>
          <v-checkbox
            v-model="showWeight"
            label="Weight"
            class="mt-4 pt-0"
            hide-details
            color="primary"
          ></v-checkbox>

          <div class="mt-8">
            <v-btn depressed @click="handleSaveHeightWeightSetting">Save</v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>
    <v-divider class="ml-6"></v-divider>
    <v-row>
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Print Measurement Types</v-card-title>
        <div v-if="manu.showMeasurementType" class="mt-n1 mb-4 ml-6">
          <v-tooltip bottom max-width="250">
            <template v-slot:activator="{ on }">
              <v-chip v-on="on" label class="notice-info notice-info-text">
                <v-icon size="15" class="mr-2" style="margin-top: -1px">
                  mdi-factory
                </v-icon>
                Manufacturer Controlled
              </v-chip>
            </template>
            <span>
              {{ manu.name }} has control of this setting. Controlled settings
              settings are disabled (grey).
            </span>
          </v-tooltip>
        </div>
        <v-card-text class="pt-0 pb-10">
          Print the measurement type (Skin, Finished, and Skin + Allowance) on
          the finished order forms below each field name.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <v-switch
            v-if="manu.showMeasurementType"
            inset
            dense
            color="primary darken-1"
            v-model="manu.showMeasurementType"
            disabled
            label="Print Measurement Type"
          ></v-switch>
          <v-switch
            v-else
            inset
            color="primary darken-1"
            dense
            v-model="showMeasurementType"
            label="Print Measurement Type"
            @click="updateManufacturerShowMeasurementType"
          ></v-switch>
        </v-card-text>
      </v-col>
    </v-row>
  </v-card>
</template>

<script>
  import { mapGetters } from 'vuex';
  export default {
    props: {
      manu: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        showHeight: true,
        showWeight: true,
        showMeasurementType: true,
      };
    },
    async mounted() {
      this.showHeight = this.manu.showHeight;
      this.showWeight = this.manu.showWeight;
      this.showMeasurementType = this.manu.showMeasurementType1;
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      updateInfo() {
        this.$root.$emit('update-manu');
      },
      async handleSaveHeightWeightSetting() {
        const vm = this;
        try {
          await vm.$http.put(`/manufacturers/height-weight/${vm.manu.id}`, {
            storeId: vm.storeId,
            showHeight: vm.showHeight,
            showWeight: vm.showWeight,
          });

          const obj = {
            message: 'Height and weight option updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.updateInfo();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateManufacturerShowMeasurementType() {
        const vm = this;
        try {
          await vm.$http.put(`/manufacturers/measurement-type/${vm.manu.id}`, {
            storeId: vm.storeId,
            showMeasurementType: vm.showMeasurementType,
          });

          const obj = {
            message: 'Measurement type option updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.updateInfo();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-radio::v-deep {
    .v-input--selection-controls__input {
      margin-top: -20px;
    }
  }
</style>
