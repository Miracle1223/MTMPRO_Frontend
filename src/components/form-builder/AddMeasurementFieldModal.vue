<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card class="pa-1">
      <v-card-title>Copy field from another form</v-card-title>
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
            dense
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
          <v-autocomplete
            label="Field"
            :items="filteredFields"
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
          </v-autocomplete>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="applyMeasurementField()"
          :disabled="!curField"
        >
          Copy Field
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
      isTopField: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    filteredFields() {
      return this.fields.filter((el) => el.isTopField == this.isTopField);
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
        this.fetchMeasurementFields();
      } else {
        this.fields = [];
        this.curField = null;
      }
    },
  },
  methods: {
    open(isTopField) {
      this.dialog = true;
      this.resetForm();
      this.isTopField = isTopField;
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
    async fetchMeasurementFields() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms/style-fields/${vm.curForm}`);
        vm.fields = resp.data.garmentType.childFields
          .filter((field) => field.type == "MEASUREMENT")
          .map((field) => ({
            id: field.id,
            name: field.name,
            isTopField: field.isTopField,
          }));
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    applyMeasurementField() {
      if (!this.curField) {
        return;
      }
      this.$emit("apply-measurement-field", this.curField);
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
