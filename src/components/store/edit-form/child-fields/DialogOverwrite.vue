<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="550">
    <v-card>
      <v-card-title class="pb-3">Overwrite?</v-card-title>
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
              v-html="
                $options.filters.allowance([item.value, item.isDividedByTwo])
              "
            ></span>
            <span v-else>
              {{ item.value }}
            </span>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-actions class="d-flex justify-space-between">
        <v-btn depressed dark color="error" @click="overwrite">
          Overwrite all
        </v-btn>
        <v-btn text @click="applyToEmptyFields">Apply to empty fields</v-btn>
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
  },
  filters,
  data() {
    return {
      isOpen: false,
      headers: [
        { text: "Manufacturer", value: "showName", width: "25%" },
        { text: "Garment", value: "garmentType", width: "25%" },
        { text: "Field", value: "fieldName", width: "25%" },
        { text: "Value", value: "value", width: "25%" },
      ],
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
