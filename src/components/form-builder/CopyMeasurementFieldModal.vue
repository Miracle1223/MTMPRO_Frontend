<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Copy Measurement Fields</v-card-title>
      <v-card-text class="pt-2">
        <v-form ref="form" autocomplete="off">
          <!-- Source -->
          <v-select
            v-if="$auth.isGlobalAdmin"
            class="text-capitalize mb-n2"
            placeholder="Source"
            :items="sources"
            v-model="curSource"
            required
            :menu-props="{ offsetY: true }"
          ></v-select>
          <!-- Store -->
          <v-autocomplete
            v-if="curSource == 'Account'"
            label="Account"
            :items="stores"
            item-text="name"
            item-value="id"
            v-model="curStore"
            hide-details
            dense
            clearable
            tabindex="1"
            class="mb-6"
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
            dense
            clearable
            tabindex="1"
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
            label="Garment"
            :items="forms"
            item-text="garmentType.name"
            item-value="id"
            v-model="curForm"
            hide-details
            dense
            clearable
            tabindex="1"
            class="mb-6"
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Garments</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
          <v-checkbox
            v-model="isCopyTopFields"
            label="Copy Top Section Fields"
            class="mt-0"
            hide-details
            color="black"
          ></v-checkbox>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="applyMeasurementFields()">
          Apply
        </v-btn>
        <v-btn
          depressed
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
        garments: [],
        curGarment: null,
        forms: [],
        curForm: null,
        isCopyTopFields: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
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
        } else {
          this.fetchForms();
        }
      },
    },
    methods: {
      open() {
        this.dialog = true;
        this.resetForm();
        this.fetchStores();
      },
      resetForm() {
        if (this.$auth.isGlobalAdmin) {
          this.curSource = 'Account';
        } else {
          this.curSource = 'Managed Forms';
        }
        this.curStore = null;
        this.curManufacturer = null;
        this.curGarment = null;
        this.curForm = null;
        this.isCopyTopFields = false;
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
      applyMeasurementFields() {
        if (!this.curForm) {
          return;
        }
        this.$emit('apply-measurement', this.curForm, this.isCopyTopFields);
        this.dialog = false;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
