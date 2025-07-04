<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    scrollable
    max-width="450"
  >
    <v-card class="pa-1">
      <v-card-title>
        Apply
        {{
          isTryonSize
            ? 'Try-On Size'
            : isMeasurement
            ? 'Measurement Template'
            : 'Style Template'
        }}
      </v-card-title>
      <v-card-text class="scrollable pt-0 notice">
        <div>
          <v-card outlined>
            <v-card-text
              class="template-name background font-weight-bold d-flex"
            >
              <img
                :src="
                  isTryonSize
                    ? '/hanger.png'
                    : isMeasurement
                    ? '/pattern.png'
                    : '/swatches.png'
                "
                class="template-img"
              />
              <div>
                <v-card-text class="pa-0 mb-1 explainer">
                  The following
                  {{
                    isTryonSize
                      ? 'try-on size'
                      : isMeasurement
                      ? 'measurement template'
                      : 'template'
                  }}
                  will be applied:
                </v-card-text>
                <div>{{ choosedTemplate.name }}</div>
              </div>
            </v-card-text>
          </v-card>
        </div>
        <div class="mt-3" v-if="!diffCount.isAllEmpty">
          <v-switch
            v-model="isClearAll"
            dense
            inset
            color="error"
            class="mt-0"
            hide-details
          >
            <template v-slot:label>
              <div>
                Overwrite all existing values
                <v-tooltip bottom max-width="250">
                  <template v-slot:activator="{ on }">
                    <v-icon
                      v-on="on"
                      class="ml-1"
                      size="15"
                      color="grey"
                      style="margin-top: -1px"
                    >
                      mdi-information-outline
                    </v-icon>
                  </template>
                  <span>
                    When you apply a template, only fields that have values in
                    the template are updated, leaving all other fields
                    untouched. This prevents overwriting any existing data with
                    blank values. If you choose the “Overwrite all existing
                    values” option, both filled and empty fields from the
                    template will be applied, replacing all data currently in
                    those fields.
                  </span>
                </v-tooltip>
              </div>
            </template>
          </v-switch>
        </div>
        <!-- Overwrite Notice -->
        <div
          v-if="diffCount.count >= 1"
          class="notice-error notice--text px-6 py-4 mt-4 mb-2"
        >
          This action will overwrite {{ diffCount.count }} existing
          {{ diffCount.count >= 2 ? 'values' : 'value' }}.
          <div
            class="mt-2 custom-scroll"
            style="max-height: 250px; overflow-y: auto"
          >
            <li
              v-for="(val, index) in diffCount.fieldNames"
              :key="index"
              style="margin-left: 5px"
            >
              <span style="margin-left: -3px">
                <span class="d-inline mr-1">{{ val }}</span>
              </span>
            </li>
          </div>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          elevation="0"
          color="primary"
          class="px-4"
          @click="continueAddTemplateValues"
        >
          Apply {{ isTryonSize ? 'Try-on Size' : 'Template' }}
        </v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { getAllowance, isNotNullish } from '@/utils/utils';
  import _ from 'lodash';

  export default {
    props: {
      activator: String,
      isMeasurement: {
        type: Boolean,
        default: false,
      },
      garmentData: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        isOpen: false,
        // selected: true,
        isTryonSize: false,
        isMeasurementTemplate: false,
        isClearAll: false,
        choosedTemplate: {
          name: '',
          garmentType: {
            name: '',
          },
        },
        templateData: [],
      };
    },
    mounted() {
      document.addEventListener('keydown', this.saveKey);
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.saveKey);
    },
    computed: {
      diffCount() {
        let count = 0;
        let isAllEmpty = true;
        const fieldNames = [];
        const garmentFields = [];
        for (const data of this.garmentData) {
          if (data.form) {
            garmentFields.push(...data.form);
          }
        }
        for (const curField of garmentFields) {
          if (curField.inputType == 'SINGLE_SELECT') {
            if (
              isNotNullish(curField.selected) &&
              curField.selected !== '' &&
              !isNaN(curField.selected)
            ) {
              isAllEmpty = false;
            }
          } else if (curField.inputType == 'MULTI_SELECT') {
            if (curField.selected && curField.selected.length) {
              isAllEmpty = false;
            }
          } else if (curField.inputType == 'NUMERIC_ALLOWANCE') {
            const arr2 = getAllowance(curField.selected);
            // if ((this.isClearAll || arr1[0]) && arr1[0] != arr2[0] && arr2[0]) {
            //   count++;
            //   fieldNames.push(field.name + " Measurement");
            // }
            if (arr2[1]) {
              isAllEmpty = false;
            }
          } else if (curField.inputType == 'TRY_ON_ADJUSTMENT') {
            const arr2 = getAllowance(curField.selected);
            if (arr2[0]) {
              isAllEmpty = false;
            }
          } else {
            if (curField.selected) {
              isAllEmpty = false;
            }
          }
        }
        for (const templateField of this.templateData) {
          const field = templateField.field;
          const curField = garmentFields.find((el) => el.id == field.id);
          if (!curField) {
            continue;
          }
          if (
            !this.isClearAll &&
            (!templateField.value || templateField.value == '#')
          ) {
            continue;
          }
          if (field.inputType == 'SINGLE_SELECT') {
            let index = field.options.findIndex(
              (opt) =>
                opt.value == templateField.value ||
                opt.id == templateField.value
            );
            if (index == -1) {
              index = null;
            }
            if (
              (this.isClearAll || isNotNullish(index)) &&
              index != curField.selected &&
              isNotNullish(curField.selected) &&
              curField.selected !== '' &&
              !isNaN(curField.selected)
            ) {
              count++;
              fieldNames.push(field.name);
            }
          } else if (field.inputType == 'MULTI_SELECT') {
            let vals = (templateField.value || '').split(',');
            let indices = vals
              .map((v) => field.options.findIndex((opt) => opt.value == v))
              .filter((v) => v != -1);

            if (
              (this.isClearAll || indices.length) &&
              !_.isEqual(indices, curField.selected) &&
              curField.selected.length
            ) {
              count++;
              fieldNames.push(field.name);
            }
          } else if (field.inputType == 'NUMERIC_ALLOWANCE') {
            const arr1 = getAllowance(templateField.value);
            const arr2 = getAllowance(curField.selected);
            // if ((this.isClearAll || arr1[0]) && arr1[0] != arr2[0] && arr2[0]) {
            //   count++;
            //   fieldNames.push(field.name + " Measurement");
            // }
            if ((this.isClearAll || arr1[1]) && arr1[1] != arr2[1] && arr2[1]) {
              count++;
              fieldNames.push(field.name + ' Allowance');
            }
          } else if (field.inputType == 'TRY_ON_ADJUSTMENT') {
            const arr1 = getAllowance(templateField.value);
            const arr2 = getAllowance(curField.selected);
            if ((this.isClearAll || arr1[0]) && arr1[0] != arr2[0] && arr2[0]) {
              count++;
              fieldNames.push(field.name);
            }
          } else {
            if (templateField.value != curField.selected && curField.selected) {
              count++;
              fieldNames.push(field.name);
            }
          }
        }
        return {
          count,
          fieldNames,
          isAllEmpty,
        };
      },
    },
    methods: {
      saveKey(e) {
        if (e.key == 'Enter' && this.isOpen) {
          this.continueAddTemplateValues();
        } else return;
      },
      open(val, isTryonSize = false) {
        // this.choosedTemplate = {};
        this.choosedTemplate = val;
        this.isTryonSize = isTryonSize;
        this.isOpen = true;
        this.isClearAll = false;
        this.templateData = [];
        this.fetchTemplate();
      },
      async fetchTemplate() {
        const vm = this;
        try {
          if (this.isMeasurement) {
            if (vm.choosedTemplate.tid.startsWith('tryon')) {
              let resp;
              if (!vm.choosedTemplate.hasOwnProperty('garmentType')) {
                resp = await vm.$http.get(
                  `/tryon-size-template/mmf/${vm.choosedTemplate.id}`
                );
              } else {
                resp = await vm.$http.get(
                  `/tryon-size-template/single/${vm.choosedTemplate.id}`
                );
              }
              vm.templateData = resp.data;
            } else {
              const resp = await vm.$http.get(
                `/measurement-template/single/${vm.choosedTemplate.id}`
              );
              vm.templateData = resp.data;
            }
          } else {
            const resp = await vm.$http.get(
              `/template/single/${vm.choosedTemplate.id}`
            );
            vm.templateData = resp.data;
          }
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      cancel() {
        this.isOpen = false;
        this.showBtns = false;
      },
      continueAddTemplateValues() {
        this.$emit(
          'continueAddTemplateValues',
          this.choosedTemplate,
          this.isClearAll
        );
        this.cancel();
      },
    },
  };
</script>
<style scoped lang="scss">
  .notice-error {
    padding-right: 4px !important;
  }
  .template-name {
    border-radius: $border-radius-root;
  }
  .template-img {
    width: auto;
    height: 42px;
    margin: 2px 16px 0 -4px;
  }
</style>
