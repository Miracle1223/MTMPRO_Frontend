<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="700"
    @keydown.enter="updateUnit"
  >
    <!-- max-width="700" -->
    <v-card class="pa-1">
      <v-card-title>Status</v-card-title>
      <v-card-text class="pt-0 pb-6">
        <div>An Active status will display the fabric supplier.</div>
        <v-switch
          v-model="status"
          dense
          inset
          color="success"
          :label="true ? 'Active' : 'Inactive'"
          class="pt-0"
          hide-details
        ></v-switch>
      </v-card-text>
      <!-- <v-divider /> -->
      <v-card-title class="pt-8 pb-2"
        >Units<span v-if="isPOEnabled">&nbsp;and Conversion</span></v-card-title
      >
      <v-card-text class="pt-0 mb-12">
        <div class="pb-0" v-if="isPOEnabled">
          When ordering fabric, fabric lengths can be entered in yards, and
          automatically converted to meters, or vice versa. The converted units
          are displayed on fabric purchase orders and finished garment orders.
        </div>
        <div class="mt-4 mb-4" v-if="isPOEnabled">
          <v-icon v-if="unit !== targetUnit" size="30" class="mr-2" color="blue"
            >mdi-calculator-variant</v-icon
          ><v-icon v-else size="30" class="mr-2"
            >mdi-calculator-variant-outline</v-icon
          ><span :class="unit !== targetUnit ? 'blue--text text--darken-1' : ''"
            >Unit conversion is <span v-if="unit !== targetUnit">on</span
            ><span v-else>off</span>.</span
          >
        </div>
        <!-- <div class="pb-0">
          Optionally strike-out the old measurements and highlight the updated
          values, when the customers measurements have been modified since the
          previous order was submitted.
        </div> -->
        <div class="mt-3 d-flex flex-row">
          <div class="d-flex flex-column" style="min-width: 206px">
            <v-card-text class="pa-0 font-weight-bold grey--text text--darken-2"
              >Enter fabric length as</v-card-text
            >
            <v-radio-group v-model="unit" dense hide-details class="pt-0 mt-2">
              <v-radio :value="0" label="Yards" color="black"> </v-radio>
              <v-radio :value="1" label="Meters" color="black"> </v-radio>
            </v-radio-group>
          </div>
          <v-card flat v-if="isPOEnabled">
            <div class="d-flex flex-column relative">
              <v-icon
                v-if="$vuetify.breakpoint.smAndUp"
                size="28"
                color="grey darken-2"
                style="position: absolute; left: -50px; margin-top: -2px"
                >mdi-arrow-right-thin</v-icon
              >
              <v-card-text
                class="pa-0 font-weight-bold grey--text text--darken-2"
                >Order fabric length as</v-card-text
              >
              <v-radio-group
                v-model="targetUnit"
                dense
                hide-details
                class="pt-0 mt-2"
              >
                <v-radio :value="0" label="Yards" color="black"> </v-radio>
                <v-radio :value="1" label="Meters" color="black"> </v-radio>
              </v-radio-group>
            </div>
          </v-card>
        </div>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateUnit()"
          :loading="updatingUnit"
        >
          Save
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
import { mapGetters } from "vuex";

export default {
  props: {
    activator: String,
    selectedStores: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
      valid: false,
      updatingUnit: false,
      status: false,
      fabricSourceToStoreId: 0,
      unit: 0,
      targetUnit: 0,
    };
  },
  computed: {
    ...mapGetters(["storeId", "isPOEnabled"]),
  },
  methods: {
    open(item) {
      this.dialog = true;
      this.fabricSourceToStoreId = item.fabricSourceToStoreId;
      this.unit = item.unit;
      this.targetUnit = item.targetUnit;
      this.status = item.status;
    },
    resetForm() {
      this.updatingUnit = false;
      this.fabricSourceToStoreId = 0;
      this.unit = 0;
      this.targetUnit = 0;
    },
    async updateUnit() {
      const vm = this;
      if (vm.fabricSourceToStoreId) {
        const payload = {
          fabricSourceToStoreId: vm.fabricSourceToStoreId,
          unit: vm.unit,
          targetUnit: vm.targetUnit,
          status: vm.status,
        };
        try {
          vm.updatingUnit = true;
          const resp = await vm.$http.post(`/fabric-sources/unit`, payload);
          if (resp.data == "failed") {
            const obj = {
              message: "Cannot update unit",
              color: "error",
            };
            vm.$root.openSnackbar(obj);
            return;
          }
          const obj = {
            message: "Supplier settings updated",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          vm.$emit("updated");
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }

        vm.updatingUnit = false;
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
