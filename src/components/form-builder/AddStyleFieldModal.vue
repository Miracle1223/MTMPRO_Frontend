<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="500">
    <v-card class="pa-1">
      <v-card-title>Copy fields from another form</v-card-title>
      <v-card-text>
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
          >
          </v-select>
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
            label="Garment"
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
          <!-- <v-autocomplete
            label="Field"
            :items="fields"
            item-text="name"
            item-value="id"
            v-model="curField"
            hide-details
            outlined
            clearable
            tabindex="4"
            class="mb-6"
            :disabled="!curForm"
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Fields</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete> -->
          <v-card
            outlined
            class="custom-scroll"
            style="max-height: 300px; height: 300px; overflow: auto"
          >
            <v-fade-transition>
              <div v-if="filteredFields.length">
                <div>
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
                </div>
                <v-divider></v-divider>
                <v-list dense class="py-0 mt-2" style="border-radius: 6px">
                  <v-list-item-group
                    v-model="curField"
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
                          :value="isSelected(item)"
                          hide-details
                          dense
                        ></v-checkbox>
                      </v-list-item-action>
                      <v-list-item-content
                        ><v-list-item-title>{{
                          item.name
                        }}</v-list-item-title></v-list-item-content
                      >
                      <v-list-item-content
                        ><v-list-item-title>{{
                          item.fieldId
                        }}</v-list-item-title></v-list-item-content
                      ></v-list-item
                    ></v-list-item-group
                  >
                </v-list>
              </div>
              <div v-else>
                <v-card-text
                  >Select a manufacturer and garment to view the available
                  fields to copy.</v-card-text
                >
              </div></v-fade-transition
            >
          </v-card>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="applyStyleField()"
          :disabled="!curField"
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
import { mapGetters } from "vuex";
import _ from "lodash";

export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      sources: ["Account", "Managed Forms"],
      curSource: "Account",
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
      curField: null,
      isFirstOpen: true,
      search: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    filteredFields() {
      const search = this.search.toLowerCase();
      return this.fields.filter((item) =>
        item.name.toLowerCase().includes(search)
      );
    },
  },
  watch: {
    curSource(v) {
      this.fetchManufacturers();
    },
    curStore(v) {
      if (!v && this.curSource == "Account") {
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
    curForm(v) {
      if (v) {
        this.fetchStyleFields();
      } else {
        this.fields = [];
        this.curField = null;
      }
    },
  },
  methods: {
    toggleSelection(item) {
      const index = this.curField.indexOf(item);
      if (index !== -1) {
        this.curField.splice(index, 1);
      } else {
        this.curField.push(item);
      }
    },
    isSelected(item) {
      return this.curField && this.curField.includes(item);
    },
    open() {
      this.dialog = true;
      this.resetForm();
      if (this.$auth.isGlobalAdmin) {
        this.fetchStores();
      }
    },
    resetForm() {
      if (this.$auth.isGlobalAdmin || this.isFirstOpen) {
        this.curSource = "Account";
        this.isFirstOpen = false;
        if (this.$auth.isGlobalAdmin) {
          this.curStore = null;
        } else {
          this.curStore = this.storeId;
          this.fetchManufacturers();
        }
        this.curManufacturer = null;
        this.curForm = null;
        this.curField = null;
      } else {
        this.curField = null;
      }
    },
    async fetchStores() {
      const vm = this;
      try {
        const resp = await vm.$http.get("/stores");
        vm.stores = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchManufacturers() {
      const vm = this;
      try {
        if (vm.curSource == "Account") {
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
          const resp = await vm.$http.get("/manufacturers?fromGlobal=1");
          vm.manufacturers = resp.data;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchForms() {
      const vm = this;
      try {
        if (vm.curSource == "Account") {
          if (vm.curStore) {
            const resp = await vm.$http.get(`/forms?storeId=${vm.curStore}`);
            vm.forms = resp.data.filter(
              (el) => el.garmentType && el.manufacturer.id == vm.curManufacturer
            );
          }
        } else {
          const resp = await vm.$http.get("/forms");
          vm.forms = resp.data.filter(
            (el) => el.garmentType && el.manufacturer.id == vm.curManufacturer
          );
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchStyleFields() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms/style-fields/${vm.curForm}`);
        vm.fields = resp.data.garmentType.childFields
          .filter((field) => field.type == "DESIGN_OPTION")
          .map((field) => ({
            id: field.id,
            name: field.name,
          }));
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    applyStyleField() {
      if (!this.curField) {
        return;
      }
      this.$emit("apply-style-field", this.curField);
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
