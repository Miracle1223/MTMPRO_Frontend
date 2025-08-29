<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="800">
    <v-card class="pa-1">
      <v-card-title class="pb-0">Connected Measurements</v-card-title>

      <v-card-text class="pt-0">
        <div class="d-flex flex-row mb-4">
          <div class="grey--text">
            {{ connectionName }} measurements for {{ customerName }}
          </div>
          <v-btn
            class="ml-auto"
            small
            @click="toggleSelectAll"
            :disabled="!hasSelectableItems"
          >
            {{ allSelectableSelected ? 'Deselect All' : 'Select All' }}
          </v-btn>
        </div>

        <v-data-table
          :headers="headers"
          :items="sortedItems"
          item-key="id"
          :loading="false"
          no-data-text="There are currently no linked measurements. Click 'Add Link' to get started."
          :items-per-page="-1"
          hide-default-footer
          :item-class="rowClass"
          @click:row="onRowClick"
        >
          <!-- Value -->
          <template v-slot:[`item.value`]="{ item }">
            <div class="value-cell">
              <span v-if="getBaseValue(item.value)">
                <span
                  :class="[
                    item.selected &&
                    getBaseValue(item.value) !== getBaseValue(curVal)
                      ? 'cross-text'
                      : '',
                  ]"
                >
                  {{ getBaseValue(item.value) }}
                </span>
              </span>
              <span v-else>
                <span class="grey--text font-italic">Empty</span>
              </span>

              <!-- Inline arrow + new value appears only if row is enabled AND selected -->
              <v-slide-x-transition>
                <div v-if="item.selected && !isRowDisabled(item)">
                  <v-icon x-small class="mx-2">mdi-arrow-right</v-icon>
                  <span>{{ getBaseValue(curVal) || '' }}</span>
                </div>
              </v-slide-x-transition>
            </div>
          </template>

          <!-- Profile Name -->
          <template v-slot:[`item.profileName`]="{ item }">
            {{
              item.isMeasurementProfileEnabled
                ? item.profileName || item.defaultName
                : 'NA'
            }}
          </template>

          <!-- Checkbox -->
          <template v-slot:[`item.action`]="{ item }">
            <v-checkbox
              class="mt-0"
              :input-value="!!item.selected"
              :disabled="isRowDisabled(item)"
              hide-details
              dense
              @click.stop
              @change="(val) => setItemSelected(item, val)"
            />
          </template>
        </v-data-table>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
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
      // Parent field's typed value
      curVal: String,
    },
    data() {
      return {
        isOpen: false,
        connectionName: 'connectionName',
      };
    },
    computed: {
      ...mapGetters(['ongoingCustomer']),

      customerName(): string {
        const c = this.ongoingCustomer;
        return c ? `${c.firstName} ${c.lastName}` : '';
      },

      selectedItems(): any[] {
        return (this.items || []).filter((i: any) => !!i.selected);
      },

      selectableItems(): any[] {
        return (this.items || []).filter((i: any) => !this.isRowDisabled(i));
      },

      hasSelectableItems(): boolean {
        return this.selectableItems.length > 0;
      },

      allSelectableSelected(): boolean {
        return (
          this.selectableItems.length > 0 &&
          this.selectableItems.every((i: any) => !!i.selected)
        );
      },

      showProfileColumn(): boolean {
        // Show only if there’s at least one row with a custom profile name
        const arr = this.items || [];
        return arr.some(
          (it: any) =>
            it?.isMeasurementProfileEnabled &&
            !!String(it?.profileName || '').trim()
        );
      },

      headers(): any[] {
        const base: any[] = [
          { text: 'Manufacturer', value: 'showName' },
          { text: 'Garment', value: 'garmentType' },
        ];
        if (this.showProfileColumn) {
          base.push({ text: 'Fit Profile', value: 'profileName' });
        }
        base.push(
          { text: 'Field', value: 'fieldName', width: '25%' },
          { text: 'Value', value: 'value' },
          {
            text: 'Update',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '1%',
          }
        );
        return base;
      },

      sortedItems(): any[] {
        const list = Array.isArray(this.items) ? [...this.items] : [];

        const manuName = (it: any) =>
          (it?.displayName ??
            it?.showName ??
            it?.manufacturer?.showName ??
            it?.manufacturer?.name ??
            it?.brand?.name ??
            '') as string;

        const garmentName = (it: any) =>
          (it?.garmentType ??
            it?.garmentTypeName ??
            it?.garment?.name ??
            it?.garmentType?.name ??
            '') as string;

        const collator = new Intl.Collator(undefined, { sensitivity: 'base' });

        return list.sort((a: any, b: any) => {
          const aDisabled = this.isRowDisabled(a);
          const bDisabled = this.isRowDisabled(b);

          // 1) non-disabled first
          if (aDisabled !== bDisabled) return aDisabled ? 1 : -1;

          // 2) by manufacturer
          const m = collator.compare(manuName(a), manuName(b));
          if (m !== 0) return m;

          // 3) by garment type
          return collator.compare(garmentName(a), garmentName(b));
        });
      },
    },
    methods: {
      open(linkedItem: any) {
        this.isOpen = true;
        if (linkedItem) this.connectionName = linkedItem.name;
      },
      cancel() {
        this.isOpen = false;
      },

      toggleSelectAll(): void {
        const shouldSelect = !this.allSelectableSelected;
        this.selectableItems.forEach((it: any) => {
          this.$set(it, 'selected', shouldSelect);
        });
      },

      // Disable row if its current base value equals the parent field's base value
      isRowDisabled(item: any): boolean {
        return (
          this.getBaseValue(item?.value) === this.getBaseValue(this.curVal)
        );
      },

      rowClass(item: any): string {
        return this.isRowDisabled(item) ? 'row-disabled' : 'row-enabled';
      },

      // Toggle selection by clicking anywhere on an enabled row
      onRowClick(item: any, event: MouseEvent) {
        if (this.isRowDisabled(item)) return;

        // Guard against click bubbling from the checkbox
        const target = (event && (event.target as HTMLElement)) || null;
        if (target && target.closest('.v-input--selection-controls')) return;

        this.$set(item, 'selected', !item.selected);
      },

      getBaseValue(v: string | undefined | null): string {
        return (v || '').split('#')[0];
      },

      overwrite() {
        const selectedIds = this.selectedItems.map((item: any) => item.id);
        this.$emit('overwrite', selectedIds);
      },

      setItemSelected(item: any, val: boolean) {
        this.$set(item, 'selected', !!val);
      },
    },
  };
</script>

<style scoped lang="scss">
  .cross-text {
    text-decoration: line-through;
    color: var(--v-error-base);
  }
  .value-cell {
    display: flex;
    align-items: center;
    min-width: 110px;
  }
  /* Scoped deep selectors to style table rows */
  ::v-deep tr.row-disabled {
    opacity: 0.3;
    pointer-events: none;
  }
  ::v-deep tr.row-enabled {
    cursor: pointer;
  }
</style>
