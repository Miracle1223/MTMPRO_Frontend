<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="700">
    <v-card class="pa-1">
      <div class="d-flex flex-column">
        <!-- <v-card-title class="d-flex flex-grow"
          >Albini Group Jacket</v-card-title
        > -->
        <v-card-text class="text-right py-0 pr-8">
          All units for {{ manufacturerName }} are in
          {{ unit ? 'Metric' : 'Imperial' }}
        </v-card-text>
        <div v-if="sections.length">
          <v-chip-group
            v-model="sectionId"
            @change="handleChangeSection"
            row
            class="ml-3 tab-chips"
            mandatory
          >
            <v-chip
              v-for="(section, index) in sections"
              :key="section.id"
              :value="section.id"
              :outlined="sectionId !== section.id"
              :class="{ 'white--text': sectionId === section.id }"
              color="formBuilderTabs"
              :ripple="false"
              label
              small
              @click="sectionId = section.id"
            >
              {{ section.name }}
              <span v-if="index == 0" class="ml-1">&nbsp;(default)</span>
            </v-chip>
          </v-chip-group>
        </div>
      </div>
      <div style="max-height: 600px" class="scrollable custom-scroll">
        <v-list dense>
          <div v-for="field in allFields" :key="field.id">
            <div v-if="field.isSection">
              <v-card tile flat v-if="curSection" class="sub-field">
                <v-toolbar dense color="formBuilderTabs" dark>
                  <div class="d-flex align-center">
                    <v-card-text class="pa-0">
                      <v-chip
                        small
                        label
                        dark
                        class="mr-3"
                        color="rgba(255,255,255,.12)"
                      >
                        Tab
                      </v-chip>
                      <span class="sub-field-title">{{ sectionName }}</span>
                    </v-card-text>
                  </div>
                </v-toolbar>
                <v-card-text class="pa-0 sub-field-text">
                  <v-list class="py-0 field-list">
                    <!-- Section Fields -->
                    <transition-group name="field" tag="div">
                      <div
                        v-for="secField in curSectionFields"
                        :key="secField.id"
                        class="field"
                      >
                        <v-list-item
                          @click="toggleBoundary(secField)"
                          :disabled="
                            secField.inputType !== 'NUMERIC' &&
                            secField.inputType !== 'NUMERIC_ALLOWANCE'
                          "
                          :style="
                            secField.inputType !== 'NUMERIC' &&
                            secField.inputType !== 'NUMERIC_ALLOWANCE'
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
                                secField.inputType === 'NUMERIC' ||
                                secField.inputType === 'NUMERIC_ALLOWANCE'
                              "
                              v-model="secField.isBoundaryEnabled"
                              class="ml-3 mt-0 pt-0"
                              @click.stop
                              dense
                              hide-details
                            ></v-checkbox>
                          </v-list-item-content>
                          <v-list-item-content
                            :style="{
                              'min-width: 190px': $vuetify.breakpoint.mdAndUp,
                            }"
                          >
                            <div class="d-flex flex-row">
                              <v-card-text
                                class="pa-0"
                                :class="
                                  secField.inputType === 'NUMERIC' ||
                                  secField.inputType === 'NUMERIC_ALLOWANCE'
                                    ? 'black--text'
                                    : ''
                                "
                              >
                                <div>
                                  <span
                                    class="font-weight-bold"
                                    v-if="secField.inputType == 'SECTION'"
                                  >
                                    {{ secField.name }}
                                  </span>
                                  <span v-else>{{ secField.name }}</span>
                                  <span
                                    v-if="secField.required"
                                    style="margin-left: 1px"
                                  >
                                    *
                                  </span>
                                </div>
                              </v-card-text>
                            </div>
                          </v-list-item-content>
                          <!-- field type -->
                          <v-list-item-content>
                            <v-card-text class="pa-0 d-flex align-center">
                              <template>
                                <div v-if="secField.inputType == 'ALPHA_NUM'">
                                  Text Field
                                </div>
                                <div v-else-if="secField.inputType == 'TEXT'">
                                  Formatted Notes
                                </div>
                                <div
                                  v-else-if="
                                    secField.inputType == 'SINGLE_SELECT'
                                  "
                                >
                                  Select Single
                                </div>
                                <div
                                  v-else-if="
                                    secField.inputType == 'MULTI_SELECT'
                                  "
                                >
                                  Select Multiple
                                </div>
                                <div
                                  v-else-if="secField.inputType == 'NUMERIC'"
                                >
                                  Measurement
                                  <div
                                    class="chip-wrapper"
                                    v-if="displayMeasurementType(secField)"
                                  >
                                    <v-chip
                                      class="text-capitalize grey--text px-2 ml-auto"
                                      color="grey lighten-4"
                                      label
                                      small
                                    >
                                      <span
                                        v-if="secField.inputType === 'NUMERIC'"
                                      >
                                        {{ secField.measurementType }}
                                      </span>
                                    </v-chip>
                                  </div>
                                </div>
                                <div
                                  v-else-if="secField.inputType == 'BOOLEAN'"
                                >
                                  Checkbox
                                </div>
                                <div
                                  v-else-if="secField.inputType == 'SECTION'"
                                >
                                  Section Header
                                </div>
                                <div
                                  v-else-if="
                                    secField.inputType == 'NUMERIC_ALLOWANCE'
                                  "
                                >
                                  Measurement + Allowance
                                  <div
                                    class="chip-wrapper"
                                    v-if="displayMeasurementType(secField)"
                                  >
                                    <v-chip
                                      class="text-capitalize grey--text px-2 ml-auto"
                                      color="grey lighten-4"
                                      label
                                      small
                                    >
                                      <span
                                        v-if="
                                          secField.inputType ===
                                          'NUMERIC_ALLOWANCE'
                                        "
                                      >
                                        Skin +
                                      </span>
                                    </v-chip>
                                  </div>
                                </div>
                                <div
                                  v-else-if="
                                    secField.inputType == 'TRY_ON_ADJUSTMENT'
                                  "
                                >
                                  Try-on ± Adjustment
                                </div>
                                <div
                                  v-else-if="
                                    secField.inputType == 'FIXED_VALUE'
                                  "
                                >
                                  Fixed Value
                                </div>
                                <div
                                  v-else-if="
                                    secField.inputType == 'ALTERATION_TYPE'
                                  "
                                >
                                  Alteration
                                </div>
                              </template>
                            </v-card-text>
                          </v-list-item-content>
                          <!-- Min Max Fields -->
                          <v-list-item-content
                            style="
                              min-width: 134px;
                              padding-top: 12px;
                              overflow: visible;
                            "
                          >
                            <div
                              v-if="
                                secField.inputType === 'NUMERIC' ||
                                secField.inputType === 'NUMERIC_ALLOWANCE'
                              "
                              class="d-flex align-center justify-end"
                            >
                              <v-text-field
                                v-model="secField.minValue"
                                v-on:keydown.enter.prevent
                                v-on:keypress="isNumber($event)"
                                :disabled="!isAvailable(secField)"
                                label="Min"
                                @click.stop
                                @mousedown.stop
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
                                  !isAvailable(secField)
                                    ? 'grey lighten-2'
                                    : 'grey darken-3'
                                "
                              >
                                mdi-arrow-left-right
                              </v-icon>
                              <v-text-field
                                v-model="secField.maxValue"
                                v-on:keydown.enter.prevent
                                v-on:keypress="isNumber($event)"
                                :disabled="!isAvailable(secField)"
                                label="Max"
                                @click.stop
                                @mousedown.stop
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
                      </div>
                    </transition-group>
                  </v-list>
                </v-card-text>
              </v-card>
            </div>
            <div v-else>
              <v-list-item
                @click="toggleBoundary(field)"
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
                    @click.stop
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
                      <div v-if="field.inputType == 'ALPHA_NUM'">
                        Text Field
                      </div>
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
                        <div
                          class="chip-wrapper"
                          v-if="displayMeasurementType(field)"
                        >
                          <v-chip
                            class="text-capitalize grey--text px-2 ml-auto"
                            color="grey lighten-4"
                            label
                            small
                          >
                            <span v-if="field.inputType === 'NUMERIC'">
                              {{ field.measurementType }}
                            </span>
                          </v-chip>
                        </div>
                      </div>
                      <div v-else-if="field.inputType == 'BOOLEAN'">
                        Checkbox
                      </div>
                      <div v-else-if="field.inputType == 'SECTION'">
                        Section Header
                      </div>
                      <div v-else-if="field.inputType == 'NUMERIC_ALLOWANCE'">
                        Measurement + Allowance
                        <div
                          class="chip-wrapper"
                          v-if="displayMeasurementType(field)"
                        >
                          <v-chip
                            class="text-capitalize grey--text px-2 ml-auto"
                            color="grey lighten-4"
                            label
                            small
                          >
                            <span
                              v-if="field.inputType === 'NUMERIC_ALLOWANCE'"
                            >
                              Skin +
                            </span>
                          </v-chip>
                        </div>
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
                      @click.stop
                      @mousedown.stop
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
                      @click.stop
                      @mousedown.stop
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
            </div>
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
        allFields: [],
        sections: [],
        sectionId: null,
        form: null,
        sectionFields: [],
        curSectionFields: [],
        manufacturerName: '',
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      curSection() {
        return this.sections.find((el) => el.id === this.sectionId);
      },
      sectionName() {
        return this.curSection ? this.curSection.name : '';
      },
    },
    methods: {
      async open(item, formData) {
        this.dialog = true;
        this.form = formData;
        const { unit } = await this.getManufacturerPrefix(item.manufacturer.id);
        this.unit = unit;
        this.manufacturerName = item?.manufacturer?.name;
        await this.fetchMeasurementFields(item);
        // convert old stored values to metric only when unit = 1
        if (this.unit === 1) {
          this.fields.forEach((f) => {
            if (f.minValue !== '' && f.minValue != null) {
              const cm = this.inchToCm(parseFloat(f.minValue));
              f.minValue = this.roundToNearestHalf(cm);
            }

            if (f.maxValue !== '' && f.maxValue != null) {
              const cm = this.inchToCm(parseFloat(f.maxValue));
              f.maxValue = this.roundToNearestHalf(cm);
            }
          });
        }

        await this.handleUpdateSection();
      },
      resetForm() {
        this.fields = [];
        this.unit = 0;
        this.dialog = false;
        this.allFields = [];
        this.sections = [];
        this.sectionId = null;
        this.form = null;
        this.sectionFields = [];
        this.curSectionFields = [];
        this.manufacturerName = '';
      },
      displayMeasurementType(field) {
        return (
          (field.inputType === 'NUMERIC' && field.measurementType) ||
          field.inputType === 'NUMERIC_ALLOWANCE'
        );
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
      toggleBoundary(field) {
        if (
          field.inputType !== 'NUMERIC' &&
          field.inputType !== 'NUMERIC_ALLOWANCE'
        )
          return;

        field.isBoundaryEnabled = !field.isBoundaryEnabled;
      },
      async fetchMeasurementFields(item) {
        const vm = this;
        try {
          const garmentTypeId = item.garmentType.id;
          const manufacturerId = item.manufacturer.id;
          const resp = await vm.$http.get(
            `/field?parentGarmentTypeId=${garmentTypeId}&parentManufacturerId=${manufacturerId}&storeId=${vm.storeId}`
          );
          const rawData = resp.data;

          vm.fields = resp.data.filter(
            (f) => f.type === 'MEASUREMENT' && !f.isTopField
          );
          vm.sectionFields = vm.fields.filter((el) => el.sectionId);
          vm.allFields = vm.fields.filter((f) => !f.sectionId);
          vm.allFields = vm.allFields.map((field) => {
            field.isSection = false;
            return field;
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      updateAllFields() {
        const updatedMainFields = this.allFields.filter(
          (field) => !field.isSection
        );
        if (this.curSection) {
          updatedMainFields.splice(
            this.curSection.sortOrder - 1,
            0,
            this.curSection
          );
        }
        this.allFields = updatedMainFields;
      },
      handleUpdateSection() {
        this.updateSection(this.form?.toggleSection);
        this.updateAllFields();
      },
      updateSection(toggleSection) {
        let sections = [];
        try {
          if (toggleSection) {
            sections = JSON.parse(toggleSection);
          }
        } catch (error) {
          console.error(error);
        }
        this.sections = sections;
        this.sections = this.sections.map((sec) => {
          sec.sortOrder || (sec.sortOrder = 1);
          sec.isSection = true;
          return sec;
        });
        const selectedSection = sections.find((el) => el.selected);
        this.sectionId = selectedSection ? selectedSection.id : null;
        this.curSectionFields = this.sectionFields.filter(
          (el) => el.sectionId === this.sectionId
        );
      },
      async handleChangeSection() {
        if (!this.sectionId) {
          this.$nextTick(() => {
            this.sectionId = this.previousSectionId;
          });
          return;
        }
        this.previousSectionId = this.sectionId;
        this.curSectionFields = this.sectionFields.filter(
          (el) => el.sectionId === this.sectionId
        );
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
        vm.saving = true;
        try {
          const payload = vm.fields.map((el) => {
            let minVal = el.minValue;
            let maxVal = el.maxValue;

            // convert to imperial when in metric
            if (vm.unit === 1) {
              if (minVal !== '' && minVal != null)
                minVal = vm.cmToInch(parseFloat(minVal));

              if (maxVal !== '' && maxVal != null)
                maxVal = vm.cmToInch(parseFloat(maxVal));
            }

            return {
              fieldId: el.id,
              isBoundaryEnabled: el.isBoundaryEnabled,
              minValue: minVal,
              maxValue: maxVal,
            };
          });
          await vm.$http.post('/field/update-boundary', payload);
          const obj = {
            message: 'Measurement boundaries updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          vm.saving = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      // inches → cm
      inchToCm(value) {
        if (value == null || value === '') return value;
        return value * 2.54;
      },

      // cm → inches
      cmToInch(value) {
        if (value == null || value === '') return value;
        return value / 2.54;
      },

      // round to nearest .5
      roundToNearestHalf(value) {
        if (value == null || value === '') return value;
        return Math.round(value * 2) / 2;
      },
    },
  };
</script>
<style lang="scss" scoped src="../../../../scss/formbuilder.scss"></style>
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
  .tab-chips::v-deep {
    .v-chip {
      box-shadow: none;
    }

    // .v-slide-item--active,
    .sortable-drag,
    .sortable-chosen,
    .sortable-ghost {
      box-shadow: none !important;

      &:before {
        background: none;
      }

      &.v-chip--active {
        background: var(--v-formBuilderTabs-base) !important;
        color: white !important;
      }
    }

    .move.handle {
      cursor: ew-resize;
      margin-right: 4px;
    }
  }
  ::v-deep .chip-wrapper {
    min-width: 64px;
    margin-left: 6px;
  }
</style>
