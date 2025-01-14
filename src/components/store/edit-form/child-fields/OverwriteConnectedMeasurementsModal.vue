<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="800">
    <v-card class="pa-1">
      <v-card-title class="pb-2">Connected Measurements</v-card-title>
      <v-card-text class="pt-0">
        View and update '{{ connectionName }}' measurements for
        {{ customerName }}
      </v-card-text>
      <v-card-text class="pt-0">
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
            {{ getCurrentValue(item) }}
          </template>
          <template v-slot:[`item.profileName`]="{ item }">
            {{
              item.isMeasurementProfileEnabled
                ? item.profileName || item.defaultName
                : 'NA'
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
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          depressed
          color="primary"
          :disabled="!selectedItems.length"
          @click="overwrite"
        >
          Update {{ selectedItems.length }}
          {{ selectedItems.length === 1 ? 'Measurement' : 'Measurements' }}
        </v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { filters } from '@/utils/filters';
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
      items: {
        type: Array,
        default: () => [],
      },
      linkedItem: {
        type: Object,
        default: null,
      },
      curVal: String,
    },
    filters,
    data() {
      return {
        isOpen: false,
        headers: [
          { text: 'Manufacturer', value: 'showName' },
          { text: 'Garment', value: 'garmentType' },
          { text: 'Fit Profile', value: 'profileName' },
          { text: 'Field', value: 'fieldName', width: '25%' },
          { text: 'Current Value', value: 'value' },
          { text: 'New Value', value: 'newValue' },
          {
            text: 'Overwrite',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '1%',
          },
        ],
        connectionName: 'connectionName',
      };
    },
    computed: {
      ...mapGetters(['ongoingCustomer']),
      customerName() {
        if (!this.ongoingCustomer) {
          return '';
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
      getCurrentValue(item) {
        if (!this.linkedItem) {
          return item.selected ? this.curVal : '';
        }
        const fields = this.linkedItem.fields;
        const field = fields.find((el) => el.field.id === item.fieldId);
        if (field && field.fieldOption) {
          return field.fieldOption.value;
        } else {
          return '';
        }
      },
      getBaseValue(v) {
        const value = (v || '').split('#');
        return value[0];
      },
      overwrite() {
        const selectedIds = this.selectedItems.map((item) => item.id);
        this.$emit('overwrite', selectedIds);
      },
    },
  };
</script>
<style scoped lang="scss">
  .cross-text {
    text-decoration: line-through;
    color: var(--v-error-base);
  }
</style>
