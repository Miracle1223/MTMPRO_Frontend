<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="550"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card class="pa-2">
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="cancel()"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
      <v-stepper
        class="pb-5"
        v-model="formStep"
        vertical
        style="box-shadow: none"
      >
        <v-stepper-step dark step="1" :complete="formStep > 1">
          <v-fade-transition>
            <div v-if="formStep > 1 && radioMode === 'garment'">
              {{ selectedManufacturerGarmentLabel }}
            </div>
            <div v-else-if="formStep > 1 && radioMode === 'master'">
              Master Measurement Form
            </div>
            <div v-else>
              {{
                radioMode === 'garment'
                  ? 'Select a Garment'
                  : 'Master Measurement Form'
              }}
            </div>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="1">
          <v-card-text class="px-0 mx-1">
            <v-radio-group
              v-if="
                isMasterMeasurementFormEnabled &&
                isMasterMeasurementFormEnabledForStore
              "
              v-model="radioMode"
              row
              class="mb-4"
            >
              <v-radio label="For a Garment" value="garment"></v-radio>
              <v-radio label="For the Master Form" value="master"></v-radio>
            </v-radio-group>
            <div v-if="radioMode === 'garment'">
              <div class="mb-6">
                Which garment would you like to create a try-on size for?
              </div>

              <v-select
                :items="sortedManufacturers"
                item-text="name"
                item-value="id"
                label="Select Manufacturer"
                v-model="manufacturerId"
                outlined
                @keydown.enter.prevent
                ref="selectInput1"
                :menu-props="{ offsetY: true }"
                style="width: calc(100% - 24px)"
              />
              <v-select
                :items="garmentTypes"
                item-text="name"
                item-value="id"
                label="Select Garment"
                v-model="garmentTypeId"
                outlined
                @keydown.enter.prevent
                ref="selectInput2"
                :disabled="!manufacturerId"
                :menu-props="{ offsetY: true }"
                style="width: calc(100% - 24px)"
                @change="formStep = 2"
              />
            </div>
            <div class="mt-0 mb-5">
              <v-btn
                color="primary"
                @click="formStep = 2"
                class="mr-2"
                :disabled="
                  radioMode === 'garment'
                    ? !garmentTypeId || !manufacturerId
                    : radioMode !== 'master'
                "
                elevation="0"
              >
                Next
              </v-btn>
              <v-btn text @click="cancel()">Cancel</v-btn>
            </div>
          </v-card-text>
        </v-stepper-content>
        <v-stepper-step step="2" :complete="formStep > 2">
          <v-fade-transition>
            <div v-if="formStep > 2">
              {{ sizeLabel }}
            </div>
            <div v-else>Name Try-on Size</div>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="2">
          <v-card-text class="px-0 mx-1">
            <div
              v-if="
                staticSizeMode !== 'size-length' && staticSizeMode !== 'custom'
              "
              class="mb-8"
            >
              <v-card-subtitle class="caps pa-0">Format</v-card-subtitle>
              Once a format is selected, all other try-on sizes for
              {{ selectedManufacturerGarmentLabel }} will use the same format.
              <v-radio-group
                v-model="sizeMode"
                dense
                hide-details
                class="pt-0 mt-2 mb-4"
              >
                <v-radio
                  value="size-length"
                  label="Number and Length"
                  color="primary"
                  :disabled="staticSizeMode === 'custom'"
                ></v-radio>
                <v-radio
                  value="custom"
                  label="Custom Name"
                  color="primary"
                  :disabled="staticSizeMode === 'size-length'"
                ></v-radio>
              </v-radio-group>
            </div>
            <v-fade-transition mode="out-in">
              <div v-if="sizeMode === 'size-length'" key="1">
                <div>
                  What is the number and length for this size? Example: '42 Reg'
                </div>
                <div class="mt-4 mb-5 d-flex align-center">
                  <v-text-field
                    autofocus
                    hide-details
                    outlined
                    v-on:keypress="isNumber($event)"
                    inputmode="decimal"
                    pattern="[0-9]*"
                    placeholder="Number"
                    v-model="size"
                    style="max-width: 200px"
                  ></v-text-field>
                  <v-select
                    class="text-capitalize ml-4"
                    placeholder="Length"
                    :items="filteredLengths"
                    v-model="length"
                    required
                    outlined
                    hide-details
                    :menu-props="{ offsetY: true }"
                    style="max-width: 200px"
                  ></v-select>
                </div>
              </div>
              <div v-else key="2">
                <div>What is the custom name for this size?</div>
                <div class="mt-4 mb-5 d-flex align-center">
                  <v-text-field
                    autofocus
                    outlined
                    placeholder="Custom Name"
                    v-model="customSize"
                    style="max-width: calc(100% - 24px)"
                    :rules="[() => isValidCustomSize]"
                    hide-details
                  ></v-text-field>
                </div>
                <div
                  class="mt-n2 notice-error py-2 px-4"
                  style="max-width: calc(100% - 24px)"
                  v-if="!isValidCustomSize"
                >
                  <template v-if="radioMode === 'master'">
                    Size name already exists
                  </template>
                  <template v-else>
                    Size name already exists for
                    {{ selectedManufacturerGarmentLabel }}
                  </template>
                </div>
              </div>
            </v-fade-transition>
            <div class="mt-10">
              <!-- <v-btn
                color="primary"
                elevation="0"
                class="mr-2"
                @click="formStep = 3"
                :disabled="!isValidSize || !isValidCustomSize"
              >
                Next
              </v-btn> -->

              <v-btn
                color="primary"
                elevation="0"
                class="mr-2"
                @click="continueAddTemplate()"
                :disabled="!isValidSize || !isValidCustomSize"
              >
                Continue
                <v-icon right size="16">mdi-arrow-right</v-icon>
              </v-btn>

              <v-btn text @click="back()">Back</v-btn>
            </div>
          </v-card-text>
        </v-stepper-content>
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { formInputRules } from '@/utils/utils';

  export default {
    components: {},
    props: {
      activator: String,
      manufacturers: {
        type: Array,
        default: () => [],
      },
      forms: {
        type: Array,
        default: () => [],
      },
      templates: {
        type: Array,
        default: () => [],
      },
      mmfTemplates: {
        type: Array,
        default: () => [],
      },
      isManaged: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        radioMode: 'garment',
        formStep: 1,
        steps: 2,
        rules: formInputRules,
        isOpen: false,
        isLoading: false,
        manufacturerId: null,
        garmentTypeId: null,
        allowedSizeMode: '',
        sizeMode: 'size-length',
        customSize: '',
        size: '',
        length: null,
        lengths: ['X-Short', 'Short', 'Reg', 'Long', 'X-Long'],
      };
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isMasterMeasurementFormEnabled',
        'isMasterMeasurementFormEnabledForStore',
      ]),
      staticSizeMode() {
        let templates;
        if (this.radioMode === 'garment') {
          if (!this.garmentTypeId || !this.manufacturerId) return '';
          templates = this.templates.filter(
            (item) =>
              item.garmentType.id === this.garmentTypeId &&
              item.manufacturer.id === this.manufacturerId
          );
        } else {
          templates = this.mmfTemplates;
        }
        if (!templates.length) return '';
        if (templates[0].length) {
          return 'size-length';
        }
        return 'custom';
      },
      isValidSize() {
        if (this.sizeMode === 'size-length') {
          return this.size && this.length;
        }
        return !!this.customSize;
      },
      isValidCustomSize() {
        if (this.radioMode === 'master') {
          return (
            this.mmfTemplates.findIndex(
              (item) => item.size === this.customSize.trim()
            ) === -1
          );
        }
        if (this.sizeMode === 'size-length') return true;
        if (!this.garmentTypeId || !this.manufacturerId) return false;
        const templates = this.templates.filter(
          (item) =>
            item.garmentType.id === this.garmentTypeId &&
            item.manufacturer.id === this.manufacturerId
        );
        return (
          templates.findIndex((item) => item.size === this.customSize) === -1
        );
      },
      sortedManufacturers() {
        return this.manufacturers.sort((a, b) => a.name.localeCompare(b.name));
      },
      selectedManufacturerGarmentLabel() {
        if (!this.garmentTypeId || !this.manufacturerId) return '';
        const manufacturer = this.manufacturers.find(
          (item) => item.id === this.manufacturerId
        );
        const garment = this.garmentTypes.find(
          (item) => item.id === this.garmentTypeId
        );

        return `${manufacturer.name} ${garment.name}`;
      },
      sizeLabel() {
        if (this.sizeMode === 'size-length') {
          return `${this.size} ${this.length}`;
        }
        return this.customSize;
      },
      garmentTypes() {
        if (!this.manufacturerId) {
          return [];
        }
        return this.forms
          .filter((el) => el.manufacturer.id === this.manufacturerId)
          .map((el) => el.garmentType)
          .sort((a, b) => a.name.localeCompare(b.name));
      },
      filteredLengths() {
        if (this.radioMode === 'garment') {
          if (!this.garmentTypeId && !this.manufacturerId) {
            return this.lengths.map((item) => {
              return {
                text: item,
                disabled: false,
              };
            });
          }
        }
        const garmentTypeId = this.garmentTypeId;
        const manufacturerId = this.manufacturerId;
        if (!this.size) {
          return this.lengths.map((item) => {
            return {
              text: item,
              disabled: false,
            };
          });
        }
        return this.lengths.map((length) => {
          let disabled = false;
          if (this.radioMode === 'master') {
            if (
              this.mmfTemplates.some(
                (template) =>
                  template.size == this.size && template.length == length
              )
            ) {
              disabled = true;
            }
          } else {
            if (
              this.templates.some(
                (template) =>
                  template.size == this.size &&
                  template.length == length &&
                  template.garmentType.id == garmentTypeId &&
                  template.manufacturer.id === manufacturerId
              )
            ) {
              disabled = true;
            }
          }
          return {
            text: length,
            disabled,
          };
        });
      },
    },
    watch: {
      staticSizeMode(newMode) {
        if (!newMode) return;
        this.sizeMode = newMode;
      },
    },
    methods: {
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
      open() {
        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
        this.formStep = 1;
        this.manufacturerId = null;
        this.garmentTypeId = null;
        this.customSize = '';
        this.size = '';
        this.length = null;
        this.radioMode = 'garment';
      },
      back() {
        this.formStep = 1;
        this.manufacturerId = null;
        this.garmentTypeId = null;
      },
      async continueAddTemplate() {
        const vm = this;
        vm.isLoading = true;
        const payload = {
          size: '',
          length: '',
          storeId: vm.storeId,
          manufacturerId: vm.manufacturerId,
          garmentTypeId: vm.garmentTypeId,
        };
        if (this.sizeMode === 'size-length') {
          payload.size = vm.size;
          payload.length = vm.length;
        } else {
          payload.size = vm.customSize;
        }
        try {
          let url;
          if (vm.radioMode === 'garment') {
            url = this.isManaged
              ? '/tryon-size-template/managed'
              : '/tryon-size-template';
          } else {
            delete payload.manufacturerId;
            delete payload.garmentTypeId;
            url = '/tryon-size-template/mmf';
          }
          const resp = await vm.$http.post(url, payload);
          if (resp.data && resp.data.length) {
            resp.data.forEach((el) => {
              el.name = `${el.size} ${el.length}`;
            });
            vm.$emit('continue', {
              size: payload.size,
              length: payload.length,
              response: resp.data,
            });
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.isLoading = false;
        vm.cancel();
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-stepper::v-deep {
    .v-stepper__step--active {
      padding-bottom: 12px;
      .v-stepper__wrapper {
        overflow: visible;
      }
    }
    .v-stepper__content {
      padding-top: 0;
    }
    .v-stepper__label {
      margin-top: 5px;
    }
  }
</style>
