<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="900">
    <v-card>
      <v-card-title>Connected Measurements</v-card-title>
      <v-card-subtitle
        >Review and overwrite {{ connectionName }} measurements for
        {{ customerName }}</v-card-subtitle
      >
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="items"
          :loading="false"
          no-data-text="There are currently linked measurements. Click 'Add Link' to get started."
          :items-per-page="-1"
          hide-default-footer
        >
          <template v-slot:[`item.value`]="{ item }">
            <span
              v-if="item.field.inputType == 'NUMERIC_ALLOWANCE'"
              v-html="$options.filters.allowance([item.value, false])"
            ></span>
            <span v-else>
              {{ item.value }}
            </span>
          </template>
          <template v-slot:[`item.newValue`]="{ item }">
            {{ item.selected ? curVal : "" }}
          </template>
          <template v-slot:[`item.profileName`]="{ item }">
            {{
              item.isMeasurementProfileEnabled
                ? item.profileName || item.defaultName
                : "NA"
            }}
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-checkbox
              class="mt-0"
              v-model="item.selected"
              hide-details
              dense
            ></v-checkbox>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-actions class="d-flex justify-end">
        <v-btn depressed color="primary" @click="overwrite">
          Update Selected Measurements
        </v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { filters } from "@/utils/filters";

export default {
  props: {
    activator: String,
    items: {
      type: Array,
      default: () => [],
    },
    curVal: String,
  },
  filters,
  data() {
    return {
      isOpen: false,
      headers: [
        { text: "Manufacturer", value: "showName", width: "25%" },
        { text: "Garment", value: "garmentType", width: "25%" },
        { text: "Profile", value: "profileName", width: "25%" },
        { text: "Field", value: "fieldName", width: "25%" },
        { text: "Current Value", value: "value", width: "25%" },
        { text: "New Value", value: "newValue", width: "25%" },
        { text: "Overwrite", value: "action", align: "right", sortable: false },
      ],
      customerName: "customerName",
      connectionName: "connectionName",
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
    applyToEmptyFields() {
      this.$emit("apply-to-empty");
    },
    overwrite() {
      this.$emit("overwrite");
    },
  },
};
</script>
<style scoped lang="scss"></style>
