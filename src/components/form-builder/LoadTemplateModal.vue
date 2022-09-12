<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="title">Load Template</v-card-title>
      <v-card-text class="pt-2">
        <!-- <v-list dense>
          <v-list-item selectable v-for="template in templates" :key="template.index"
          >
        {{ template.name }}
        </v-list-item>
        </v-list> -->
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-select
            outlined
            class="text-capitalize mb-n2"
            placeholder="Select a Template"
            :rules="[rules.required]"
            item-text="name"
            item-value="content"
            :items="templates"
            v-model="curTemplate"
            required
            :menu-props="{ offsetY: true }"
          >
          </v-select>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="selectTemplate()">
          Load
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
  },
  data() {
    return {
      dialog: false,
      valid: false,
      templates: [],
      curTemplate: null,
      rules: formInputRules,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.dialog = true;
      this.resetForm();
      this.fetchTemplates();
      this.$refs.form && this.$refs.form.reset();
    },
    resetForm() {
      this.templates = [];
      this.curTemplate = null;
    },
    async fetchTemplates() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/field/template/${vm.storeId}`);
        vm.templates = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    selectTemplate() {
      if (!this.$refs.form.validate()) {
        return;
      }
      this.$emit("load-template", this.curTemplate);
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
