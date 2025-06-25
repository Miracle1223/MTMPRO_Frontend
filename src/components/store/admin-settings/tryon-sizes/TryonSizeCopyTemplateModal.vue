<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="380"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card flat class="pa-1">
      <v-card-title>Clone Try-on Size</v-card-title>
      <v-card-text class="pt-0" v-if="sizeMode === 'size-length'">
        <div class="mb-3">Please enter the new number and length</div>
        <div class="d-flex align-center">
          <v-text-field
            autofocus
            hide-details
            outlined
            v-on:keypress="isNumber($event)"
            inputmode="decimal"
            pattern="[0-9]*"
            placeholder="Number"
            v-model="size"
            style="max-width: 46%"
          ></v-text-field>
          <v-select
            outlined
            hide-details
            class="text-capitalize ml-4"
            placeholder="Length"
            :items="filteredLengths"
            v-model="length"
            required
            :menu-props="{ offsetY: true }"
            style="max-width: 46%"
          ></v-select>
        </div>
      </v-card-text>
      <v-card-text class="pt-0" v-else>
        <div class="mb-3">Please enter the name of the new size</div>
        <v-text-field
          autofocus
          outlined
          placeholder="Custom Name"
          v-model="customSize"
          style="max-width: 400px"
          :rules="[() => isValidCustomSize]"
          hide-details
        ></v-text-field>
        <div class="mt-4 notice-error py-2 px-4 mb-4" v-if="!isValidCustomSize">
          <template v-if="isMMF">Size name already exists</template>
          <template v-else>
            Size name already exists for
            {{ item.manufacturer.name }} {{ item.garmentType.name }}
          </template>
        </div>
      </v-card-text>
      <v-card-actions class="text-right pt-6">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="copyTemplate"
          :disabled="!isValidSize || !isValidCustomSize"
        >
          Modify Size
          <v-icon right size="16">mdi-arrow-right</v-icon>
        </v-btn>
        <v-btn @click="cancel()" class="ml-2" text>Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    components: {},
    props: {
      activator: String,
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
        isLoading: true,
        item: null,
        sizeMode: 'size-length',
        customSize: '',
        size: '',
        length: null,
        lengths: ['X-Short', 'Short', 'Reg', 'Long', 'X-Long'],
        isMMF: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      isValidSize() {
        if (this.sizeMode === 'size-length') {
          return this.size && this.length;
        }
        return !!this.customSize;
      },
      isValidCustomSize() {
        if (this.sizeMode === 'size-length') return true;
        if (this.isMMF) {
          return (
            this.mmfTemplates.findIndex(
              (item) => item.size === this.customSize.trim()
            ) === -1
          );
        }
        const garmentTypeId = this.item.garmentType.id || null;
        const manufacturerId = this.item.manufacturer.id || null;
        if (!garmentTypeId || !manufacturerId) return false;
        const templates = this.templates.filter(
          (item) =>
            item.garmentType.id === garmentTypeId &&
            item.manufacturer.id === manufacturerId
        );
        return (
          templates.findIndex((item) => item.size === this.customSize) === -1
        );
      },
      filteredLengths() {
        if (!this.item || !this.size) {
          return this.lengths.map((item) => {
            return {
              text: item,
              disabled: false,
            };
          });
        }
        const garmentTypeId = this.item?.garmentType?.id;
        const manufacturerId = this.item?.manufacturer?.id;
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
      open(item) {
        this.isOpen = true;
        this.item = item;
        this.sizeMode = item.length ? 'size-length' : 'custom';
        this.isMMF = item?.isMMF;
      },
      cancel() {
        this.isOpen = false;
        this.size = '';
        this.customSize = '';
        this.length = null;
      },
      async copyTemplate() {
        const vm = this;
        try {
          const payload = {
            size: '',
            length: '',
          };
          if (this.sizeMode === 'size-length') {
            payload.size = vm.size;
            payload.length = vm.length;
          } else {
            payload.size = vm.customSize;
          }
          if (this.isMMF) {
            await vm.$http.post(
              `/tryon-size-template/mmf/copy/${vm.item.mmfId}`,
              payload
            );
          } else {
            await vm.$http.post(
              `/tryon-size-template/copy/${vm.item.id}`,
              payload
            );
          }
          vm.$emit('copied', payload);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.cancel();
      },
    },
  };
</script>
