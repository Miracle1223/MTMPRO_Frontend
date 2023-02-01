<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title class="headline">Add Portal</v-card-title>
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-autocomplete
            label="Manufacturer"
            :items="manufacturers"
            :rules="[rules.required]"
            item-text="name"
            item-value="id"
            v-model="manufacturerId"
            chips
          ></v-autocomplete>
        </v-form>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn depressed @click="resetForm"> Cancel </v-btn>
          <v-btn color="primary" @click="addPortal" :loading="savingPortal">
            Save
          </v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { formInputRules } from "@/utils/utils";
const defaultForm = Object.freeze({
  name: "",
  isGlobal: true,
  storeId: [],
});
export default {
  props: {
    activator: String,
    manufacturers: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
      valid: true,
      manufacturerId: null,
      rules: formInputRules,
      savingPortal: false,
    };
  },
  async created() {
    if (this.$auth.isGlobalAdmin) {
      const vm = this;
      try {
        const resp = await vm.$http.get("/stores");
        this.stores = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    }
  },
  methods: {
    open() {
      this.dialog = true;
      this.valid = true;
      this.manufacturerId = null;
      this.savingPortal = false;
    },
    resetForm() {
      this.dialog = false;
      this.valid = true;
      this.manufacturerId = null;
      this.savingPortal = false;
      this.$refs.form.reset();
    },
    async addPortal() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.savingPortal = true;

        try {
          const resp = await vm.$http.post("/m/portals", {
            manufacturerId: vm.manufacturerId,
          });
          const obj = {
            message: "Manufacturer portal created!",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.form.resetValidation();
          vm.$emit("created");
          vm.resetForm();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingPortal = false;
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
