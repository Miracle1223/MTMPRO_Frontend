<template>
  <div
    :class="['virtual-table-row', itemClass, { selected }]"
    :style="{ minWidth: tableMinWidth, width: tableMinWidth }"
  >
    <table :style="{ minWidth: tableMinWidth, width: tableMinWidth }">
      <colgroup>
        <col
          v-for="(width, index) in colWidths"
          :key="index"
          :style="width ? { width } : null"
        />
      </colgroup>
      <tbody>
        <tr>
          <td v-if="showSelect" class="select-cell">
            <v-simple-checkbox
              :value="selected"
              color="primary"
              @input="$emit('select', $event)"
              @mousedown="$emit('mousedown-checkbox', selected)"
              @mouseup="$emit('mouseup-checkbox')"
              @mouseout="$emit('mouseout-checkbox')"
              @touchstart="$emit('mousedown-checkbox', selected)"
              @touchend="$emit('mouseup-checkbox', true)"
            />
          </td>

          <td
            v-for="header in headers"
            :key="header.value"
            :class="[
              header.cellClass,
              { 'sticky-right': header.value === 'action' },
            ]"
          >
            <slot :name="header.value">
              {{ getNestedValue(item, header.value) }}
            </slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
  export default {
    name: 'VirtualTableRow',

    props: {
      item: { type: Object, required: true },
      index: { type: Number, required: true },
      headers: { type: Array, required: true },
      colWidths: { type: Array, required: true },
      tableWidth: { type: String, default: '100%' },
      selected: { type: Boolean, default: false },
      showSelect: { type: Boolean, default: false },
      itemClass: { type: String, default: '' },
    },

    computed: {
      /**
       * Use pre-calculated table width from parent
       * Avoids expensive recalculation on every row render
       */
      tableMinWidth() {
        return this.tableWidth;
      },
    },

    methods: {
      getNestedValue(obj, path) {
        if (!path) return '';

        const keys = path.split('.');
        let value = obj;

        for (const key of keys) {
          if (value && typeof value === 'object' && key in value) {
            value = value[key];
          } else {
            return '';
          }
        }

        return value;
      },
    },
  };
</script>

<style scoped>
  .virtual-table-row {
    margin: 0;
    padding: 0;
    border-bottom: 1px solid rgba(0, 0, 0, 0.12);
  }

  .virtual-table-row:hover {
    background-color: rgba(0, 0, 0, 0.03);
  }

  .virtual-table-row.selected {
    background-color: rgba(25, 118, 210, 0.08);
  }

  .virtual-table-row.red-bg {
    background-color: #fff7f7;
  }

  .virtual-table-row table {
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    margin: 0;
  }

  .virtual-table-row tr {
    height: 40px;
  }

  .virtual-table-row td {
    padding: 0 16px;
    vertical-align: middle;
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.87);
    white-space: normal;
    word-break: break-word;
    border-right: 1px solid rgba(0, 0, 0, 0.12);
    box-sizing: border-box;
  }

  .virtual-table-row td:last-child {
    border-right: none;
  }

  .virtual-table-row td.select-cell {
    padding: 0 16px;
  }

  .virtual-table-row td.col-garment-type {
    font-weight: bold;
  }

  /* Fabric column - ensure wrapping */
  .virtual-table-row td {
    overflow-wrap: break-word;
    word-wrap: break-word;
  }

  /* Sticky right column */
  .virtual-table-row td.sticky-right {
    position: sticky;
    right: 0;
    z-index: 5;
    background: white;
    box-shadow: -2px 0 4px rgba(0, 0, 0, 0.1);
  }

  .virtual-table-row:hover td.sticky-right {
    background-color: rgba(0, 0, 0, 0.03);
  }

  .virtual-table-row.selected td.sticky-right {
    background-color: rgba(25, 118, 210, 0.08);
  }

  .virtual-table-row.red-bg td.sticky-right {
    background-color: #fff7f7;
  }

  .virtual-table-row.red-bg:hover td.sticky-right {
    background-color: #fff0f0;
  }
</style>
