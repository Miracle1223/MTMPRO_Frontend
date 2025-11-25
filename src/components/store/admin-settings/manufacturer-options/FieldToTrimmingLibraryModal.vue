<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="500">
    <v-card class="pa-1">
      <v-card-title>Create Trimming Library From Field</v-card-title>
      <v-card-text class="pt-0">
        <div class="mb-6">
          Select a manufacturer and garment type to view the available fields.
        </div>
        <v-form ref="form" autocomplete="off">
          <!-- Source -->
          <v-select
            v-if="$auth.isGlobalAdmin"
            class="text-capitalize mb-n2"
            label="Source"
            :items="sources"
            v-model="curSource"
            required
            outlined
            :menu-props="{ offsetY: true }"
            prepend-inner-icon="mdi-earth"
          ></v-select>
          <!-- Store -->
          <v-autocomplete
            v-if="curSource == 'Account' && $auth.isGlobalAdmin"
            label="Account"
            :items="stores"
            item-text="name"
            item-value="id"
            v-model="curStore"
            hide-details
            clearable
            tabindex="1"
            class="mb-6"
            outlined
            prepend-inner-icon="mdi-earth"
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Stores</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
          <!-- Manufacturer -->
          <v-autocomplete
            label="Manufacturer"
            :items="manufacturers"
            item-text="name"
            item-value="id"
            v-model="curManufacturer"
            hide-details
            outlined
            clearable
            tabindex="2"
            class="mb-6"
          >
            <template v-slot:item="{ item, on, attrs }">
              <v-list-item
                v-bind="attrs"
                v-on="on"
                :disabled="item.hasManagedForms"
                class="d-flex align-center justify-space-between"
              >
                <v-list-item-content>
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                </v-list-item-content>

                <v-chip v-if="item.hasManagedForms" x-small label>
                  Manufacturer Managed
                </v-chip>
              </v-list-item>
            </template>

            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Manufacturers</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
          <!-- Garment -->
          <v-autocomplete
            label="Garment Type"
            :items="forms"
            item-text="garmentType.name"
            item-value="id"
            v-model="curForm"
            hide-details
            clearable
            tabindex="3"
            class="mb-6"
            :disabled="!curManufacturer"
            outlined
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Garments</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
          <!-- Field -->
          <v-card
            outlined
            class="custom-scroll"
            style="max-height: 300px; height: 300px; overflow: auto"
          >
            <v-fade-transition mode="out-in">
              <div v-if="curForm" key="1">
                <v-text-field
                  v-model="search"
                  label="Search"
                  prepend-inner-icon="mdi-magnify"
                  clearable
                  flat
                  solo
                  hide-details
                  dense
                ></v-text-field>

                <v-divider></v-divider>
                <div
                  class="grey--text text--darken-1 font-italic text-subtitle-2 mt-2 ml-3"
                >
                  Showing all Single Select Fields
                </div>

                <v-list
                  dense
                  class="py-0 mt-2"
                  style="border-radius: 6px"
                  key="1"
                >
                  <v-list-item-group v-model="selectedFieldId" color="primary">
                    <v-list-item
                      v-for="(item, i) in filteredFields"
                      :key="i"
                      :value="item.id"
                    >
                      <v-list-item-action class="mr-4">
                        <v-icon
                          v-if="selectedFieldId === item.id"
                          color="primary"
                        >
                          mdi-radiobox-marked
                        </v-icon>
                        <v-icon v-else>mdi-radiobox-blank</v-icon>
                      </v-list-item-action>

                      <v-list-item-content>
                        <v-list-item-title>{{ item.name }}</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list-item-group>
                </v-list>
              </div>
              <div v-else key="2">
                <v-card-text class="grey--text font-italic">
                  No fields available
                </v-card-text>
              </div>
            </v-fade-transition>
          </v-card>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="fieldToLibrary()"
          :disabled="!curFields.length"
        >
          Create Library
        </v-btn>
        <v-btn
          text
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { inputTypeMap } from '@/utils/utils';
  import _ from 'lodash';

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
        dialog: false,
        sources: ['Account', 'Managed Forms', 'Preloaded Custom'],
        curSource: 'Account',
        stores: [],
        curStore: null,
        manufacturers: [],
        curManufacturer: null,
        forms: [],
        curForm: null,
        fields: [
          // { id: 1, name: "dafsf" },
          // { id: 2, name: "4444" },
        ],
        curFields: [],
        curFieldIndices: [],
        isFirstOpen: true,
        search: '',
        selectedFieldId: null,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      filteredFields() {
        const search = (this.search || '').toLowerCase();
        return this.fields.filter(
          (item) =>
            item.inputType === 'SINGLE_SELECT' &&
            item.name.toLowerCase().includes(search)
        );
      },
    },
    watch: {
      curSource(v) {
        this.fetchManufacturers();
      },
      curStore(v) {
        if (!v && this.curSource == 'Account') {
          this.manufacturers = [];
          this.curManufacturer = null;
        }
        this.fetchManufacturers();
      },
      curManufacturer(v) {
        if (!v) {
          this.forms = [];
          this.curForm = null;
          this.curFieldIndices = [];
        } else {
          this.fetchForms();
          this.curForm = null;
          this.curFieldIndices = [];
        }
      },
      curForm(v) {
        if (v) {
          this.curFieldIndices = [];
          this.fetchStyleFields();
        } else {
          this.fields = [];
          this.curFields = [];
          this.curFieldIndices = [];
        }
      },
      search() {
        this.curFieldIndices = this.curFields
          .map((el) => this.filteredFields.indexOf(el))
          .filter((el) => el != -1);
      },
      selectedFieldId(newVal) {
        if (newVal) {
          const selected = this.filteredFields.find((f) => f.id === newVal);
          this.curFields = selected ? [selected] : [];
        } else {
          this.curFields = [];
        }
      },
    },
    methods: {
      isSelected(item) {
        return this.curFields && this.curFields.find((el) => el.id == item.id);
      },
      open() {
        this.dialog = true;
        this.resetForm();
        if (this.$auth.isGlobalAdmin) {
          this.fetchStores();
        }
      },
      resetForm() {
        this.search = '';
        this.selectedFieldId = null;
        if (this.$auth.isGlobalAdmin || this.isFirstOpen) {
          this.curSource = 'Account';
          this.isFirstOpen = false;
          if (this.$auth.isGlobalAdmin) {
            this.curStore = null;
          } else {
            this.curStore = this.storeId;
            this.fetchManufacturers();
          }
          this.curManufacturer = null;
          this.curForm = null;
          this.curFields = [];
          this.curFieldIndices = [];
        } else {
          this.curFields = [];
          this.curFieldIndices = [];
        }
        this.fields.forEach((field) => {
          field.selected = false;
        });
      },
      async fetchStores() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/stores');
          vm.stores = resp.data;
          vm.stores.sort((a, b) => {
            if (a.name > b.name) {
              return 1;
            } else if (a.name < b.name) {
              return -1;
            }
            return 0;
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchManufacturers() {
        const vm = this;
        try {
          if (vm.curSource == 'Account') {
            if (vm.curStore) {
              const resp = await vm.$http.get(
                `/manufacturers?storeId=${vm.curStore}`
              );
              vm.manufacturers = resp.data;
              if (!this.$auth.isGlobalAdmin) {
                vm.manufacturers = vm.manufacturers.filter(
                  (el) => !el.hasManagedForms
                );
              }
            }
          } else {
            const resp = await vm.$http.get('/manufacturers?fromGlobal=1');

            if (vm.curSource === 'Preloaded Custom') {
              // Show ONLY Preloaded Custom
              vm.manufacturers = resp.data.filter(
                (el) => el.hasPreloadCustomForm
              );
            } else {
              // Managed Forms: Exclude Preloaded Custom to separate them
              vm.manufacturers = resp.data.filter(
                (el) => !el.hasPreloadCustomForm
              );
            }
          }
          vm.manufacturers.sort((a, b) => {
            if (a.name > b.name) {
              return 1;
            } else if (a.name < b.name) {
              return -1;
            }
            return 0;
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchForms() {
        const vm = this;
        try {
          if (vm.curSource == 'Account') {
            if (vm.curStore) {
              const resp = await vm.$http.get(`/forms?storeId=${vm.curStore}`);
              vm.forms = resp.data.filter(
                (el) =>
                  el.garmentType && el.manufacturer.id == vm.curManufacturer
              );
            }
          } else {
            const resp = await vm.$http.get('/forms');
            vm.forms = resp.data.filter(
              (el) => el.garmentType && el.manufacturer.id == vm.curManufacturer
            );
          }
          vm.forms.sort((a, b) => {
            if (a.garmentType.name > b.garmentType.name) {
              return 1;
            } else if (a.garmentType.name < b.garmentType.name) {
              return -1;
            }
            return 0;
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchStyleFields() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/forms/style-fields/${vm.curForm}`);
          vm.fields = resp.data.garmentType.childFields
            .filter((field) => field.type == 'DESIGN_OPTION')
            .map((field) => ({
              id: field.id,
              name: field.name,
              selected: false,
              inputType: field.inputType,
            }));
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fieldToLibrary() {
        const vm = this;
        const payload: Record<string, any> = {
          fieldId: this.curFields[0]?.id,
        };
        if (vm.$route.name === 'admin-settings') {
          payload.storeId = vm.storeId;
          payload.manufacturerId = vm.manu ? vm.manu.id : null;
        } else if (
          vm.$route.name !== 'admin-settings' &&
          vm.$route.name !== 'garment-types'
        ) {
          payload.manufacturerId = vm.manu ? vm.manu.id : null;
        }
        try {
          const resp = await vm.$http.post(
            '/trimming-library/create-from-field',
            payload
          );
          this.$emit('libraryCreated', resp.data);
          this.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
        }
      },
    },
    filters: {
      inputType(v) {
        return inputTypeMap[v];
      },
    },
  };
</script>
<style scoped lang="scss"></style>
