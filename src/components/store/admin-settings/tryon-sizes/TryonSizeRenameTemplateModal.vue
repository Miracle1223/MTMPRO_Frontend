<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="400">
    <v-card class="pa-1">
      <v-card-title>Rename Try-On Size</v-card-title>
      <v-card-text class="pt-0">
        <div v-if="sizeMode === 'size-length'">
          <div>What is the number and length for this size?</div>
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
        <div v-else>
          <div>What is the name for this size?</div>
          <div class="mt-4 mb-5 d-flex align-center">
            <v-text-field
              autofocus
              outlined
              placeholder="Custom Name"
              v-model="customSize"
              :rules="[() => isValidCustomSize]"
              hide-details
            ></v-text-field>
          </div>
          <v-scroll-y-transition>
            <v-card-text
              class="notice-error error--text text--darken-1 explainer py-2 px-4 mt-n1 mb-2"
              v-if="!isValidCustomSize"
            >
              Size name already exists for
              {{ selectedManufacturerGarmentLabel }}
            </v-card-text>
          </v-scroll-y-transition>
        </div>
      </v-card-text>
      <modal-buttons
        :saveText="'Save'"
        :disableBtn="!isValidCustomSize || !hasChanges"
        @cancel="close()"
        @save="saveTemplateName"
      />
    </v-card>
  </v-dialog>
</template>

<script>
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import { mapGetters } from 'vuex';
  export default {
    components: {
      ModalButtons,
    },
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
    },
    data() {
      return {
        isOpen: false,
        editingdata: {},
        templateName: '',
        garmentTypeId: null,
        manufacturerId: null,
        sizeMode: 'size-length',
        customSize: '',
        size: '',
        lengths: ['X-Short', 'Short', 'Reg', 'Long', 'X-Long'],
        length: '',
        orgSize: '',
        orgLength: '',
        isMMF: false,
      };
    },
    methods: {
      open(param) {
        this.templateName = param.name;
        this.editingdata = param;
        this.isOpen = true;
        this.garmentTypeId = param?.garmentType?.id;
        this.manufacturerId = param?.manufacturer?.id;
        this.sizeMode = param.length ? 'size-length' : 'custom';
        this.customSize = param.size;
        this.size = param.size;
        this.length = param.length;
        this.orgSize = param.size;
        this.orgLength = param.length;
        this.isMMF = param?.isMMF;
      },
      close() {
        this.isOpen = false;
      },
      async saveTemplateName() {
        const vm = this;
        const payload = {
          id: this.isMMF ? this.editingdata.mmfId : this.editingdata.id,
          size: '',
          length: '',
        };

        if (this.sizeMode === 'size-length') {
          payload.size = vm.size;
          payload.length = vm.length;
        } else {
          payload.size = vm.customSize;
        }

        this.templateName = `${payload.size} ${payload.length}`;
        if (this.templateName !== this.editingdata.name) {
          try {
            if (this.isMMF) {
              await this.$http.put('/tryon-size-template/mmf', payload);
            } else {
              await this.$http.put('/tryon-size-template', payload);
            }
            const obj = {
              message: 'Try-On Size Name updated',
              color: 'success',
            };
            this.$emit('updateData');
            this.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
        }
        this.close();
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
    },
    computed: {
      hasChanges() {
        if (this.sizeMode === 'size-length') {
          return this.size !== this.orgSize || this.length !== this.orgLength;
        }
        return this.customSize.trim() !== this.orgSize.trim();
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
      garmentTypes() {
        if (!this.manufacturerId) {
          return [];
        }
        return this.forms
          .filter((el) => el.manufacturer.id === this.manufacturerId)
          .map((el) => el.garmentType)
          .sort((a, b) => a.name.localeCompare(b.name));
      },
      isValidCustomSize() {
        if (this.sizeMode === 'size-length') {
          return (
            (this.size !== this.orgSize || this.length !== this.orgLength) &&
            this.size !== '' &&
            this.length !== ''
          );
        }
        if (this.customSize === this.orgSize) {
          return true;
        }
        if (this.isMMF) {
          return (
            this.mmfTemplates.findIndex(
              (item) => item.size === this.customSize.trim()
            ) === -1
          );
        }
        if (!this.garmentTypeId || !this.manufacturerId) return false;
        const templates = this.templates.filter(
          (item) =>
            item.garmentType.id === this.garmentTypeId &&
            item.manufacturer.id === this.manufacturerId
        );
        return (
          templates.findIndex(
            (item) => item.size === this.customSize.trim()
          ) === -1
        );
      },
      filteredLengths() {
        if (!this.isMMF) {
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
          if (this.isMMF) {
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
  };
</script>
<style scoped lang="scss"></style>
