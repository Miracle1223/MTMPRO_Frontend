<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="600">
    <v-card>
      <v-card-title class="title pb-3">Add Logic</v-card-title>
      <v-card-text class="pt-0">
        <v-row>
          <v-col class="col-12 col-md-6 d-flex align-center">
            <v-select
              class="text-capitalize"
              item-text="text"
              item-value="value"
              :items="visibleItems"
              v-model="isVisible"
            ></v-select>
            <div>this field by default.</div>
          </v-col>
        </v-row>
        <v-row class="d-flex align-center mx-1" style="margin-top: -20px">
          <div>
            {{ !isVisible | visible }} this field if the following option
          </div>
          <v-select
            class="mx-2"
            item-text="text"
            item-value="value"
            :items="chosenItems"
            v-model="isChosen"
          ></v-select>
          <div>chosen</div>
        </v-row>
        <v-divider></v-divider>
        <v-row>
          <v-col class="col-12 col-md-6 col-sm-6 d-flex">
            <div><v-divider vertical></v-divider></div>
            <div
              class="pt-4 px-6 custom-scroll"
              style="width: 100%; overflow-y: auto"
              :style="
                $vuetify.breakpoint.mdAndDown
                  ? 'height: calc( 100vh - 121px)'
                  : 'height: 300px;'
              "
            >
              <v-card-subtitle class="caps pa-0 pb-2">Field</v-card-subtitle>
              <v-list dense class="select-list custom-scroll">
                <v-list-item-group v-model="curFieldIndex">
                  <div v-for="field in curFields" :key="field.id">
                    <v-list-item
                      active-class="selected"
                      @click="curOptionIndex = -1"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ field.name }}
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
          <div class="my-3"><v-divider vertical></v-divider></div>
          <v-col class="col-12 col-md-6 col-sm-6 d-flex">
            <div
              class="pt-4 px-6 custom-scroll"
              style="width: 100%; overflow-y: auto"
              :style="
                $vuetify.breakpoint.mdAndDown
                  ? 'height: calc( 100vh - 121px)'
                  : 'height: 300px;'
              "
            >
              <v-card-subtitle class="caps pa-0 pb-2">Option</v-card-subtitle>
              <v-list dense class="select-list">
                <v-list-item-group v-model="curOptionIndex">
                  <div v-for="option in curOptions" :key="option.id">
                    <v-list-item active-class="selected">
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ option.value }}
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
            <div><v-divider vertical></v-divider></div>
          </v-col>
        </v-row>
        <v-divider></v-divider>
        <div>
          <v-radio-group
            v-model="isAlwaysVisible"
            dense
            hide-details
            class="mt-3 pt-0"
          >
            <v-radio
              :value="true"
              label="Always show this field on the PDF order."
              class="font-weight-bold"
            ></v-radio>
            <v-radio
              :value="false"
              label="Hide or show this field on the PDF order depending on logic"
              class="font-weight-bold"
            ></v-radio>
          </v-radio-group>
        </div>
      </v-card-text>
      <v-card-actions class="pt-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="getLogicString()"
          :disabled="curOptionIndex == -1"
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
import {
  filters,
  formInputRules,
  generateLogicString,
  parseLogicString,
} from "@/utils/utils";

export default {
  props: {
    activator: String,
    saveFieldHandler: {
      type: Function,
      default: () => {},
    },
    fields: {
      type: Array,
      default: () => [],
    },
    fieldId: {
      type: Number,
      default: 0,
    },
  },
  filters,
  data() {
    return {
      dialog: false,
      name: "",
      rules: formInputRules,
      field: null,
      visibleItems: [
        { value: false, text: "Hide" },
        { value: true, text: "Show" },
      ],
      chosenItems: [
        { value: true, text: "is" },
        { value: false, text: "is not" },
      ],
      isVisible: false,
      isChosen: true,
      isAlwaysVisible: true,
      curOptionIndex: -1,
      curFieldIndex: -1,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    curFields() {
      return this.fields.filter(
        (field) =>
          field.inputType == "SINGLE_SELECT" && field.id !== this.fieldId
      );
    },
    curFieldId() {
      const curField = this.curFields[this.curFieldIndex];
      if (!curField) {
        return 0;
      }
      return curField.id;
    },
    curOptions() {
      const curField = this.curFields[this.curFieldIndex];
      if (!curField) {
        return [];
      }
      return curField.options;
    },
    curOptionName() {
      const curOption = this.curOptions[this.curOptionIndex];
      if (!curOption) {
        return "";
      }
      return curOption.value;
    },
  },
  methods: {
    open(field) {
      this.resetForm();
      this.field = field;
      // this.curOptionIndex = -1;
      // this.curFieldIndex = -1;

      const obj = parseLogicString(field.logic);
      this.isVisible = obj.isVisible;
      this.isChosen = obj.isChosen;
      this.isAlwaysVisible = obj.isAlwaysVisible;
      this.curFieldIndex = this.curFields.findIndex(
        (field) => field.id == obj.fieldId
      );
      this.curOptionIndex = this.curOptions.findIndex(
        (option) => option.value == obj.optionName
      );
      this.dialog = true;
    },
    resetForm() {
      this.field = null;
      this.name = "";
      this.isVisible = false;
      this.isChosen = true;
      this.isAlwaysVisible = true;
      this.$refs.form && this.$refs.form.reset();
    },
    getLogicString() {
      this.$emit(
        "logic",
        generateLogicString({
          isVisible: this.isVisible,
          isChosen: this.isChosen,
          isAlwaysVisible: this.isAlwaysVisible,
          fieldId: this.curFieldId,
          optionName: this.curOptionName,
        })
      );
      this.field = null;
      this.name = "";
      this.$refs.form && this.$refs.form.reset();
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss">
.v-select {
  width: 100px;
  flex-grow: 0;
}
</style>
