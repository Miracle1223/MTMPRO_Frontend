<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <div class="d-flex justify-space-between pt-1">
        <div>
          <v-card-title style="min-width: fit-content" class="pt-3">
            Add Boundaries
          </v-card-title>
        </div>
        <div>
          <v-card-text class="caption">
            Values for {{ manufacturerName }} are in
            <v-chip label small class="ml-1">
              {{ unit ? 'Centimeters' : 'Inches' }}
            </v-chip>
          </v-card-text>
        </div>
      </div>
      <v-card-text class="py-0" v-if="sections.length">
        <v-chip-group
          v-model="sectionId"
          @change="handleChangeSection"
          row
          class="tab-chips"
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
      </v-card-text>

      <v-card-text
        style="max-height: calc(100vh - 265px)"
        class="scrollable custom-scroll"
      >
        <v-list dense class="py-0">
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
                    <transition-group name="field" tag="div">
                      <boundary-field-row
                        v-for="secField in curSectionFields"
                        :key="secField.id"
                        :field="secField"
                        :ref="`row-${secField.id}`"
                        class="field"
                        @toggle="toggleBoundary"
                      />
                    </transition-group>
                  </v-list>
                </v-card-text>
              </v-card>
            </div>

            <div v-else>
              <boundary-field-row
                :field="field"
                :ref="`row-${field.id}`"
                @toggle="toggleBoundary"
              />
            </div>

            <v-divider class="ml-5 mr-3 grey lighten-3" />
          </div>
        </v-list>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :loading="saving"
          :disabled="!hasSelectedBoundary"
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
  import BoundaryFieldRow from './BoundaryFieldRow.vue';

  export default {
    components: {
      BoundaryFieldRow,
    },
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
    watch: {
      dialog(val) {
        if (val) {
          document.body.style.overflow = 'hidden';
        } else {
          document.body.style.overflow = '';
        }
      },
    },
    computed: {
      ...mapGetters(['storeId']),
      curSection() {
        return this.sections.find((el) => el.id === this.sectionId);
      },
      sectionName() {
        return this.curSection ? this.curSection.name : '';
      },
      /**
       * UPDATED LOGIC:
       * Returns true (enables Save) only if:
       * 1. There is AT LEAST ONE enabled field.
       * 2. AND there are NO enabled fields that are missing both min and max values.
       */
      hasSelectedBoundary() {
        const enabledFields = this.fields.filter(
          (field) => field.isBoundaryEnabled
        );

        // 1. Must have at least one enabled field to enable the save button at all.
        if (enabledFields.length === 0) {
          return false;
        }

        // 2. Check if ANY enabled field is missing both values.
        const hasInvalidEnabledField = enabledFields.some((field) => {
          const hasMinValue = field.minValue !== '' && field.minValue != null;
          const hasMaxValue = field.maxValue !== '' && field.maxValue != null;

          // If it's enabled but is missing both min AND max, it's invalid.
          return !(hasMinValue || hasMaxValue);
        });

        // The button is enabled if there are enabled fields AND none of them are invalid.
        return !hasInvalidEnabledField;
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
        document.body.style.overflow = '';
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

        // Toggle the state first
        field.isBoundaryEnabled = !field.isBoundaryEnabled;

        // NEW LOGIC: If boundary was just enabled, focus the input
        if (field.isBoundaryEnabled) {
          this.$nextTick(() => {
            // Access the child component instance using the dynamic ref
            const rowRef = this.$refs[`row-${field.id}`];

            // Dynamic refs in v-for return an array, otherwise it's a single element
            const componentInstance = Array.isArray(rowRef)
              ? rowRef[0]
              : rowRef;

            if (componentInstance && componentInstance.focusMinInput) {
              componentInstance.focusMinInput();
            }
          });
        }
      },
      async fetchMeasurementFields(item) {
        const vm = this;
        try {
          const garmentTypeId = item.garmentType.id;
          const manufacturerId = item.manufacturer.id;
          const resp = await vm.$http.get(
            `/field?parentGarmentTypeId=${garmentTypeId}&parentManufacturerId=${manufacturerId}&storeId=${vm.storeId}`
          );
          // const rawData = resp.data; // Unused in original code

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
  .formBuilderTabs.theme--light.v-chip--active::before {
    opacity: 0;
  }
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
  }
</style>
