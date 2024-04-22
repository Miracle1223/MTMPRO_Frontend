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
              v-if="item.value !== '' && item.value !== '#'"
              :class="
                item.selected &&
                item.value !== curVal &&
                getBaseValue(item.value) !== curVal
                  ? 'cross-text'
                  : ''
              "
            >
              <span
                v-if="item.field.inputType == 'NUMERIC_ALLOWANCE'"
                v-html="$options.filters.allowance([item.value, false])"
              ></span>
              <span v-else>
                {{ item.value }}
              </span>
            </span>
            <template v-else>
              <span class="grey--text font-italic">Empty</span>
            </template>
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
        <span class="mr-3" style="font-size: 16px">
          Updating {{ selectedItems.length }} values
        </span>
        <v-btn
          depressed
          color="primary"
          :disabled="!selectedItems.length"
          @click="overwrite"
        >
          Update Selected Measurements
        </v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { filters } from "@/utils/filters";
import { mapGetters } from "vuex";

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
      connectionName: "connectionName",
    };
  },
  computed: {
    ...mapGetters(["ongoingCustomer"]),
    customerName() {
      if (!this.ongoingCustomer) {
        return "";
      }
      return `${this.ongoingCustomer.firstName} ${this.ongoingCustomer.lastName}`;
    },
    selectedItems() {
      return this.items.filter((item) => item.selected);
    },
  },
  methods: {
    open(linkedItem) {
      this.isOpen = true;
      if (linkedItem) {
        this.connectionName = linkedItem.name;
      }
    },
    cancel() {
      this.isOpen = false;
    },
    applyToEmptyFields() {
      this.$emit("apply-to-empty");
    },
    getBaseValue(v) {
      const value = (v || "").split("#");
      return value[0];
    },
    overwrite() {
      const selectedIds = this.selectedItems.map((item) => item.id);
      this.$emit("overwrite", selectedIds);
    },
  },
};
</script>
<style scoped lang="scss">
.cross-text {
  text-decoration: line-through;
  color: red;
}
</style>
