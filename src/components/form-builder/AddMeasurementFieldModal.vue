<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="500">
    <v-card class="pa-1">
      <v-card-title>Copy fields from different form</v-card-title>
      <v-card-text class="pt-0">
        <div class="mb-6">
          Select a manufacturer and garment type to view the available fields.
        </div>
        <v-form ref="form" autocomplete="off">
          <!-- Source -->
          <v-select
            v-if="$auth.isGlobalAdmin"
            class="text-capitalize mb-n2"
            placeholder="Source"
            :items="sources"
            v-model="curSource"
            required
            outlined
            :menu-props="{ offsetY: true }"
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
          <!-- Sections -->
          <v-autocomplete
            v-if="sections.length > 0"
            label="Section"
            :items="sections"
            item-text="name"
            item-value="id"
            v-model="curSection"
            hide-details
            clearable
            tabindex="3"
            class="mb-6"
            outlined
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Sections</v-list-item-title>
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
                <v-list
                  dense
                  class="py-0 mt-2"
                  style="border-radius: 6px"
                  key="1"
                >
                  <v-list-item-group
                    v-model="curFieldIndices"
                    color="primary"
                    multiple
                  >
                    <v-list-item
                      v-for="(item, i) in filteredFields"
                      :key="i"
                      selectable
                      @click="toggleSelection(item)"
                    >
                      <v-list-item-action class="mr-4">
                        <v-checkbox
                          v-model="item.selected"
                          hide-details
                          dense
                        ></v-checkbox>
                      </v-list-item-action>
                      <v-list-item-content style="min-width: 50%">
                        <v-list-item-title>{{ item.name }}</v-list-item-title>
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-list-item-title class="grey--text">
                          <div v-if="item.inputType == 'ALPHA_NUM'">
                            <!-- <v-icon class="mr-2" size="16" color="grey"
                          >mdi-form-textbox</v-icon
                        > -->
                            Text Field
                          </div>
                          <div v-else-if="item.inputType == 'TEXT'">
                            <!-- <v-icon class="mr-3" size="16" color="grey"
                          >mdi-form-textarea</v-icon
                        > -->
                            Formatted Notes
                          </div>
                          <div v-else-if="item.inputType == 'SINGLE_SELECT'">
                            <!-- <v-icon class="mr-3" size="16" color="grey"
                          >mdi-order-bool-descending-variant</v-icon
                        > -->
                            Select Single
                          </div>
                          <div v-else-if="item.inputType == 'MULTI_SELECT'">
                            <!-- <v-icon class="mr-3" size="16" color="grey"
                          >mdi-format-list-checkbox</v-icon
                        > -->
                            Select Multiple
                          </div>
                          <div v-else-if="item.inputType == 'TRIMMING_LIBRARY'">
                            Trimming Library
                          </div>
                          <div v-else-if="item.inputType == 'NUMERIC'">
                            <!-- <v-icon class="mr-3" size="16" color="grey"
                          >mdi-numeric</v-icon
                        > -->
                            Measurement
                          </div>
                          <div v-else-if="item.inputType == 'BOOLEAN'">
                            Checkbox
                          </div>
                          <div v-else-if="item.inputType == 'SECTION'">
                            <!-- <v-icon class="mr-3" size="16" color="grey"
                          >mdi-format-size</v-icon
                        > -->
                            Section Header
                          </div>
                          <div
                            v-else-if="item.inputType == 'NUMERIC_ALLOWANCE'"
                          >
                            Measurement + Allowance
                          </div>
                          <div
                            v-else-if="item.inputType == 'TRY_ON_ADJUSTMENT'"
                          >
                            Try-on ± Adjustment
                          </div>
                          <div v-else-if="item.inputType == 'FIXED_VALUE'">
                            Fixed Value
                          </div>
                          <div v-else-if="item.inputType == 'ALTERATION_TYPE'">
                            Alteration
                          </div>
                        </v-list-item-title>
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
          @click="applyMeasurementField()"
          :disabled="!curFields.length"
        >
          Copy Fields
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
    },
    data() {
      return {
        dialog: false,
        sources: ['Account', 'Managed Forms'],
        curSource: 'Account',
        stores: [],
        curStore: null,
        manufacturers: [],
        curManufacturer: null,
        forms: [],
        curForm: null,
        curSection: null,
        fields: [],
        sectionFields: [],
        allFields: [],
        mainFields: [],
        curFields: [],
        curFieldIndices: [],
        isFirstOpen: true,
        search: '',
        isTopField: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      filteredFields() {
        const search = (this.search || '').toLowerCase();
        return this.fields.filter(
          (item) =>
            item.name.toLowerCase().includes(search) &&
            item.isTopField == this.isTopField
        );
      },
      curFormObj() {
        return this.forms.find((form) => form.id === this.curForm);
      },
      sections() {
        if (!this.curFormObj || !this.curFormObj.toggleSection) {
          return [];
        }

        let sections = [];

        try {
          sections = JSON.parse(this.curFormObj.toggleSection);
        } catch (error) {
          console.error('sections =>', this.curFormObj.toggleSection);
        }

        sections.sort((a, b) => {
          if (a.name > b.name) {
            return 1;
          } else if (a.name < b.name) {
            return -1;
          }
          return 0;
        });
        return sections;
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
          this.fetchMeasurementFields();
        } else {
          this.fields = [];
          this.curFields = [];
          this.curFieldIndices = [];
        }
      },
      curSection(v) {
        if (v) {
          this.fields = this.sectionFields.filter((el) => el.sectionId === v);
        } else {
          this.fields = this.mainFields;
        }
      },
      search() {
        this.curFieldIndices = this.curFields
          .map((el) => this.filteredFields.indexOf(el))
          .filter((el) => el != -1);
      },
    },
    methods: {
      toggleSelection(item) {
        const index = this.curFields.indexOf(item);
        if (index !== -1) {
          this.curFields.splice(index, 1);
          item.selected = false;
        } else {
          this.curFields.push(item);
          item.selected = true;
        }
      },
      isSelected(item) {
        return this.curFields && this.curFields.find((el) => el.id == item.id);
      },
      open(isTopField) {
        this.dialog = true;
        this.resetForm();
        this.isTopField = isTopField;
        if (this.$auth.isGlobalAdmin) {
          this.fetchStores();
        }
      },
      resetForm() {
        this.search = '';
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
            vm.manufacturers = resp.data;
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
      async fetchMeasurementFields() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/forms/style-fields/${vm.curForm}`);
          vm.allFields = resp.data.garmentType.childFields
            .filter((field) => field.type == 'MEASUREMENT')
            .map((field) => ({
              id: field.id,
              name: field.name,
              selected: false,
              inputType: field.inputType,
              isTopField: field.isTopField,
              sectionId: field.sectionId,
            }));
          vm.mainFields = vm.allFields.filter((el) => !el.sectionId);
          vm.sectionFields = vm.allFields.filter((el) => el.sectionId);
          vm.fields = vm.mainFields;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      applyMeasurementField() {
        if (!this.curFields.length) {
          return;
        }
        this.$emit('apply-measurement-fields', this.curFields);
        this.dialog = false;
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
