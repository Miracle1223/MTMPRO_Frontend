<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="400"
    @keydown.enter="updateUnit"
  >
    <v-card>
      <v-card-title class="title">Manage Fabric Source</v-card-title>
      <v-card-text class="pt-0 pb-6">
        <div>An Active status will display the fabric source.</div>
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
      <v-divider />
      <v-card-title class="title">Measurement Units</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            Fabric quantities for this fabric source are measured in:
            <v-radio-group dense class="mt-1" v-model="unit">
              <v-radio label="Yards" color="grey darken-4" :value="0"></v-radio>
              <v-radio
                label="Meters"
                color="grey darken-4"
                :value="1"
              ></v-radio>
            </v-radio-group>
          </div>
        </v-form>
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
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(item) {
      this.dialog = true;
      this.fabricSourceToStoreId = item.fabricSourceToStoreId;
      this.unit = item.unit;
      this.status = item.status;
    },
    resetForm() {
      this.updatingUnit = false;
      this.fabricSourceToStoreId = 0;
      this.unit = 0;
    },
    async updateUnit() {
      const vm = this;
      if (vm.$refs.form.validate() && vm.fabricSourceToStoreId) {
        const payload = {
          fabricSourceToStoreId: vm.fabricSourceToStoreId,
          unit: vm.unit,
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
            message: "Unit selected!",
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
