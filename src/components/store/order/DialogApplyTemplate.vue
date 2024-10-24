<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    scrollable
    max-width="450"
  >
    <v-card class="pa-1">
      <v-card-title>Apply {{ choosedTemplate.name }}?</v-card-title>
      <v-card-text class="scrollable pt-0 notice"
        >This will apply values for the '{{ choosedTemplate.name }}' template.
        <div class="mt-3" v-if="!diffCount.isAllEmpty">
          <v-switch
            v-model="isClearAll"
            dense
            inset
            color="primary darken-1"
            class="mt-0"
          >
            <template v-slot:label>
              <div>
                Clear all existing
                <span style="text-transform: lowercase">{{
                  choosedTemplate.garmentType.name
                }}</span>
                values
              </div>
            </template></v-switch
          >
        </div>
        <!-- Overwrite Notice -->
        <div
          v-if="diffCount.count >= 1"
          class="notice-error notice--text px-6 py-4 mt-1 mb-6"
        >
          This action will overwrite {{ diffCount.count }} existing
          {{ diffCount.count >= 2 ? "values" : "value" }}.
          <div
            class="mt-2 custom-scroll"
            style="max-height: 250px; overflow-y: auto"
          >
            <li
              v-for="(val, index) in diffCount.fieldNames"
              :key="index"
              style="margin-left: 5px"
            >
              <span style="margin-left: -3px">
                <span class="d-inline mr-1">{{ val }}</span>
              </span>
            </li>
          </div>
        </div></v-card-text
      >
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          elevation="0"
          color="primary"
          class="px-4"
          @click="continueAddTemplateValues"
        >
          Apply {{ isTryonSize ? "Try-on Size" : "Template" }}
        </v-btn>
        <v-btn text @click="cancel"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { getAllowance, isNotNullish } from "@/utils/utils";
import _ from "lodash";

export default {
  props: {
    activator: String,
    isMeasurement: {
      type: Boolean,
      default: false,
    },
    garmentData: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      isOpen: false,
      // selected: true,
      isTryonSize: false,
      isClearAll: false,
      choosedTemplate: {
        name: "",
        garmentType: {
          name: "",
        },
      },
      templateData: [],
    };
  },
  mounted() {
    document.addEventListener("keydown", this.saveKey);
  },
  beforeDestroy() {
    document.removeEventListener("keydown", this.saveKey);
  },
  computed: {
    diffCount() {
      let count = 0;
      let isAllEmpty = true;
      const fieldNames = [];
      const garmentFields = [];
      for (const data of this.garmentData) {
        if (data.form) {
          garmentFields.push(...data.form);
        }
      }
      for (const curField of garmentFields) {
        if (curField.inputType == "SINGLE_SELECT") {
          if (
            isNotNullish(curField.selected) &&
            curField.selected !== "" &&
            !isNaN(curField.selected)
          ) {
            isAllEmpty = false;
          }
        } else if (curField.inputType == "MULTI_SELECT") {
          if (curField.selected.length) {
            isAllEmpty = false;
          }
        } else if (curField.inputType == "NUMERIC_ALLOWANCE") {
          const arr2 = getAllowance(curField.selected);
          // if ((this.isClearAll || arr1[0]) && arr1[0] != arr2[0] && arr2[0]) {
          //   count++;
          //   fieldNames.push(field.name + " Measurement");
          // }
          if (arr2[1]) {
            isAllEmpty = false;
          }
        } else if (curField.inputType == "TRY_ON_ADJUSTMENT") {
          const arr2 = getAllowance(curField.selected);
          if (arr2[0]) {
            isAllEmpty = false;
          }
        } else {
          if (curField.selected) {
            isAllEmpty = false;
          }
        }
      }
      for (const templateField of this.templateData) {
        const field = templateField.field;
        const curField = garmentFields.find((el) => el.id == field.id);
        if (!curField) {
          continue;
        }
        if (
          !this.isClearAll &&
          (!templateField.value || templateField.value == "#")
        ) {
          continue;
        }
        if (field.inputType == "SINGLE_SELECT") {
          let index = field.options.findIndex(
            (opt) => opt.value == templateField.value
          );
          if (index == -1) {
            index = null;
          }
          if (
            (this.isClearAll || isNotNullish(index)) &&
            index != curField.selected &&
            isNotNullish(curField.selected) &&
            curField.selected !== "" &&
            !isNaN(curField.selected)
          ) {
            count++;
            fieldNames.push(field.name);
          }
        } else if (field.inputType == "MULTI_SELECT") {
          let vals = (templateField.value || "").split(",");
          let indices = vals
            .map((v) => field.options.findIndex((opt) => opt.value == v))
            .filter((v) => v != -1);

          if (
            (this.isClearAll || indices.length) &&
            !_.isEqual(indices, curField.selected) &&
            curField.selected.length
          ) {
            count++;
            fieldNames.push(field.name);
          }
        } else if (field.inputType == "NUMERIC_ALLOWANCE") {
          const arr1 = getAllowance(templateField.value);
          const arr2 = getAllowance(curField.selected);
          // if ((this.isClearAll || arr1[0]) && arr1[0] != arr2[0] && arr2[0]) {
          //   count++;
          //   fieldNames.push(field.name + " Measurement");
          // }
          if ((this.isClearAll || arr1[1]) && arr1[1] != arr2[1] && arr2[1]) {
            count++;
            fieldNames.push(field.name + " Allowance");
          }
        } else if (field.inputType == "TRY_ON_ADJUSTMENT") {
          const arr1 = getAllowance(templateField.value);
          const arr2 = getAllowance(curField.selected);
          if ((this.isClearAll || arr1[0]) && arr1[0] != arr2[0] && arr2[0]) {
            count++;
            fieldNames.push(field.name);
          }
        } else {
          if (templateField.value != curField.selected && curField.selected) {
            count++;
            fieldNames.push(field.name);
          }
        }
      }
      return {
        count,
        fieldNames,
        isAllEmpty,
      };
    },
  },
  methods: {
    saveKey(e) {
      if (e.key == "Enter" && this.isOpen) {
        this.continueAddTemplateValues();
      } else return;
    },
    open(val, isTryonSize = false) {
      // this.choosedTemplate = {};
      this.choosedTemplate = val;
      this.isTryonSize = isTryonSize;
      this.isOpen = true;
      this.isClearAll = false;
      this.templateData = [];
      this.fetchTemplate();
    },
    async fetchTemplate() {
      const vm = this;
      try {
        if (this.isMeasurement) {
          if (vm.choosedTemplate.tid.startsWith("tryon")) {
            const resp = await vm.$http.get(
              `/tryon-size-template/single/${vm.choosedTemplate.id}`
            );
            vm.templateData = resp.data;
          } else {
            const resp = await vm.$http.get(
              `/measurement-template/single/${vm.choosedTemplate.id}`
            );
            vm.templateData = resp.data;
          }
        } else {
          const resp = await vm.$http.get(
            `/template/single/${vm.choosedTemplate.id}`
          );
          vm.templateData = resp.data;
        }
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    cancel() {
      this.isOpen = false;
      this.showBtns = false;
    },
    continueAddTemplateValues() {
      this.$emit(
        "continueAddTemplateValues",
        this.choosedTemplate,
        this.isClearAll
      );
      this.cancel();
    },
  },
};
</script>
<style scoped lang="scss">
.notice-error {
  padding-right: 4px !important;
}
</style>
