<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="700">
    <v-card class="pa-1">
      <div class="d-flex">
        <!-- <v-card-title class="d-flex flex-grow"
          >Albini Group Jacket</v-card-title
        > -->
        <v-card-text class="text-right py-0 pr-8">
          All units in {{ unit ? 'centimeters' : 'inches' }}
        </v-card-text>
      </div>
      <div style="max-height: 600px" class="scrollable custom-scroll">
        <v-list dense>
          <div v-for="field in fields" :key="field.id">
            <v-list-item
              :disabled="
                field.inputType !== 'NUMERIC' &&
                field.inputType !== 'NUMERIC_ALLOWANCE'
              "
              :style="
                field.inputType !== 'NUMERIC' &&
                field.inputType !== 'NUMERIC_ALLOWANCE'
                  ? 'opacity: .5'
                  : ''
              "
            >
              <v-list-item-content
                class="d-flex align-center"
                style="max-width: 50px"
              >
                <v-checkbox
                  v-if="
                    field.inputType === 'NUMERIC' ||
                    field.inputType === 'NUMERIC_ALLOWANCE'
                  "
                  v-model="field.isBoundaryEnabled"
                  class="ml-3 mt-0 pt-0"
                  dense
                  hide-details
                ></v-checkbox>
              </v-list-item-content>
              <v-list-item-content
                :style="{ 'min-width: 190px': $vuetify.breakpoint.mdAndUp }"
              >
                <div class="d-flex flex-row">
                  <v-card-text
                    class="pa-0"
                    :class="
                      field.inputType === 'NUMERIC' ||
                      field.inputType === 'NUMERIC_ALLOWANCE'
                        ? 'black--text'
                        : ''
                    "
                  >
                    <div>
                      <span
                        class="font-weight-bold"
                        v-if="field.inputType == 'SECTION'"
                      >
                        {{ field.name }}
                      </span>
                      <span v-else>{{ field.name }}</span>
                      <span v-if="field.required" style="margin-left: 1px">
                        *
                      </span>
                    </div>
                    <!-- <div
                      class="caption"
                      style="margin-top: -2px"
                      v-if="field.mfCode"
                    >
                      {{ field.mfCode }}
                    </div> -->
                  </v-card-text>
                </div>
              </v-list-item-content>
              <!-- field type -->
              <v-list-item-content>
                <v-card-text class="pa-0 d-flex align-center">
                  <template>
                    <div v-if="field.inputType == 'ALPHA_NUM'">Text Field</div>
                    <div v-else-if="field.inputType == 'TEXT'">
                      Formatted Notes
                    </div>
                    <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                      Select Single
                    </div>
                    <div v-else-if="field.inputType == 'MULTI_SELECT'">
                      Select Multiple
                    </div>
                    <div v-else-if="field.inputType == 'NUMERIC'">
                      Measurement
                    </div>
                    <div v-else-if="field.inputType == 'BOOLEAN'">Checkbox</div>
                    <div v-else-if="field.inputType == 'SECTION'">
                      Section Header
                    </div>
                    <div v-else-if="field.inputType == 'NUMERIC_ALLOWANCE'">
                      Measurement + Allowance
                    </div>
                    <div v-else-if="field.inputType == 'TRY_ON_ADJUSTMENT'">
                      Try-on ± Adjustment
                    </div>
                    <div v-else-if="field.inputType == 'FIXED_VALUE'">
                      Fixed Value
                    </div>
                    <div v-else-if="field.inputType == 'ALTERATION_TYPE'">
                      Alteration
                    </div>
                  </template>
                </v-card-text>
              </v-list-item-content>
              <!-- Min Max Fields -->
              <v-list-item-content
                style="min-width: 134px; padding-top: 12px; overflow: visible"
              >
                <div
                  v-if="
                    field.inputType === 'NUMERIC' ||
                    field.inputType === 'NUMERIC_ALLOWANCE'
                  "
                  class="d-flex align-center justify-end"
                >
                  <v-text-field
                    v-model="field.minValue"
                    v-on:keydown.enter.prevent
                    v-on:keypress="isNumber($event)"
                    :disabled="!isAvailable(field)"
                    label="Min"
                    outlined
                    flat
                    solo
                    hide-details
                    dense
                    style="max-width: 60px"
                  ></v-text-field>
                  <v-icon
                    class="mx-2"
                    size="16"
                    :color="
                      !isAvailable(field) ? 'grey lighten-2' : 'grey darken-3'
                    "
                  >
                    mdi-arrow-left-right
                  </v-icon>
                  <v-text-field
                    v-model="field.maxValue"
                    v-on:keydown.enter.prevent
                    v-on:keypress="isNumber($event)"
                    :disabled="!isAvailable(field)"
                    label="Max"
                    outlined
                    flat
                    solo
                    hide-details
                    dense
                    style="max-width: 60px"
                  ></v-text-field>
                </div>
              </v-list-item-content>
            </v-list-item>
            <v-divider class="ml-5 mr-3 grey lighten-3" />
          </div>
        </v-list>
      </div>
      <v-card-actions class="pb-2">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :loading="saving"
          @click="handleClickSave"
        >
          Save
        </v-btn>
        <v-btn text @click="resetForm()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        dialog: false,
        saving: false,
        unit: 0,
        fields: [],
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(item) {
        this.dialog = true;
        const { unit } = this.getManufacturerPrefix(item.manufacturer.id);
        this.unit = unit;
        this.fetchMeasurementFields(item);
      },
      resetForm() {
        this.fields = [];
        this.unit = 0;
        this.dialog = false;
      },
      async getManufacturerPrefix(manuId) {
        try {
          const resp = await this.$http.get(
            `/manufacturers/prefix/${this.storeId}/${manuId}`
          );

          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
        return null;
      },
      async fetchMeasurementFields(item) {
        const vm = this;
        try {
          const garmentTypeId = item.garmentType.id;
          const manufacturerId = item.manufacturer.id;
          const resp = await vm.$http.get(
            `/field?parentGarmentTypeId=${garmentTypeId}&parentManufacturerId=${manufacturerId}&storeId=${vm.storeId}`
          );
          vm.fields = resp.data.filter(
            (f) => f.type === 'MEASUREMENT' && !f.isTopField
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      isNumber(evt) {
        if (this._isDestroyed) {
          return;
        }
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          charCode !== 46 &&
          charCode !== 45
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
      isAvailable(field) {
        return (
          (field.inputType === 'NUMERIC' ||
            field.inputType === 'NUMERIC_ALLOWANCE') &&
          field.isBoundaryEnabled
        );
      },
      async handleClickSave() {
        const vm = this;
        if (!vm.fields.length) {
          return;
        }
        try {
          const payload = vm.fields.map((el) => {
            return {
              fieldId: el.id,
              isBoundaryEnabled: el.isBoundaryEnabled,
              minValue: el.minValue,
              maxValue: el.maxValue,
            };
          });
          await vm.$http.post('/field/update-boundary', payload);
          const obj = {
            message: 'Measurement boundaries updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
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
  .v-list.v-list--dense::v-deep .v-list-item {
    min-height: 44px;
    height: 44px;
    &:not(.v-list-item--disabled):hover {
      background: $hover-row-background-color;
    }
  }

  .v-text-field--outlined.v-input--is-disabled::v-deep fieldset {
    border-color: rgba(0, 0, 0, 0.1);
  }
</style>
