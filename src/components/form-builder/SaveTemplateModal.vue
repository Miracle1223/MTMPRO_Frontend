<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="title pb-3">Save As Template</v-card-title>
      <v-card-text class="pt-0">
        <div class="mb-5">
          Saving this field as a template will allow you to reuse the field on
          other garment forms.
        </div>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-text-field
            @keydown.enter.prevent
            v-model="name"
            label="Template Name"
            color="primary"
            hide-details
            tabindex="2"
            required
            :rules="[rules.required]"
            outlined
          ></v-text-field>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateName()"
          :loading="updatingName"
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
import _ from "lodash";
import { formInputRules } from "@/utils/utils";

export default {
  props: {
    activator: String,
    saveFieldHandler: {
      type: Function,
      default: () => {},
    },
  },
  data() {
    return {
      dialog: false,
      valid: false,
      updatingName: false,
      name: "",
      rules: formInputRules,
      field: null,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(field) {
      this.resetForm();
      this.field = field;
      this.dialog = true;
    },
    resetForm() {
      this.field = null;
      this.valid = false;
      this.updatingName = false;
      this.name = "";
      this.$refs.form && this.$refs.form.reset();
    },
    async updateName() {
      const vm = this;
      try {
        if (!vm.$refs.form.validate()) {
          return;
        }
        vm.updatingName = true;
        await vm.saveFieldHandler(false, true);
        const template = {
          name: vm.name,
          storeId: vm.storeId,
          content: JSON.stringify(vm.field),
        };
        const resp = await vm.$http.post(`/field/template`, { template });
        if (resp.data == "failed") {
          const obj = {
            message: "Cannot update note.",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const obj = {
          message: "Template created.",
          color: "success",
        };
        vm.updatingName = false;
        vm.$root.openSnackbar(obj);
        vm.dialog = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
