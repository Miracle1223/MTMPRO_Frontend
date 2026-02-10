<template>
  <div
    class="virtual-table-header"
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
      <thead>
        <tr>
          <th v-if="showSelect" class="select-column">
            <slot
              name="header.data-table-select"
              v-bind="{ props: selectAllProps }"
            >
              <v-simple-checkbox
                :value="allSelected"
                :indeterminate="someSelected"
                color="primary"
                @input="$emit('select-all')"
              />
            </slot>
          </th>

          <th
            v-for="header in headers"
            :key="header.value"
            :class="[header.cellClass, { sortable: header.sortable !== false }]"
            @click="header.sortable !== false && $emit('sort', header.value)"
          >
            <span>{{ header.text }}</span>
            <v-icon v-if="header.sortable !== false" small>
              {{ getSortIcon(header.value) }}
            </v-icon>
          </th>
        </tr>
      </thead>
    </table>
  </div>
</template>

<script>
  export default {
    name: 'VirtualTableHeader',

    props: {
      headers: { type: Array, required: true },
      colWidths: { type: Array, required: true },
      sortBy: { type: String, default: '' },
      sortDesc: { type: Boolean, default: false },
      allSelected: { type: Boolean, default: false },
      someSelected: { type: Boolean, default: false },
      showSelect: { type: Boolean, default: false },
    },

    computed: {
      selectAllProps() {
        return {
          value: this.allSelected,
          indeterminate: this.someSelected,
        };
      },

      /**
       * Calculate total minimum width needed for the table
       * Sum all column widths to ensure table extends properly during horizontal scroll
       */
      tableMinWidth() {
        try {
          if (
            !this.colWidths ||
            !Array.isArray(this.colWidths) ||
            this.colWidths.length === 0
          ) {
            return '100%';
          }

          let totalWidth = 0;
          this.colWidths.forEach((width) => {
            if (width && typeof width === 'string') {
              const numValue = parseFloat(width);
              if (!isNaN(numValue)) {
                totalWidth += numValue;
              }
            }
          });

          // Return calculated width or fallback to 100%
          return totalWidth > 0 ? `${totalWidth}px` : '100%';
        } catch (error) {
          console.error('Error calculating tableMinWidth:', error);
          return '100%';
        }
      },
    },

    methods: {
      getSortIcon(headerValue) {
        if (this.sortBy !== headerValue) {
          return 'mdi-unfold-more-horizontal';
        }
        return this.sortDesc ? 'mdi-arrow-down' : 'mdi-arrow-up';
      },
    },
  };
</script>

<style scoped>
  .virtual-table-header {
    background: #fbfbfb !important;
    border-bottom: 1px solid rgba(0, 0, 0, 0.12);
    position: relative;
    margin: 0;
    padding: 0;
    height: 48px;
    min-height: 48px;
    max-height: 48px;
    overflow: hidden;
  }

  .virtual-table-header table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    margin: 0;
    height: 48px;
  }

  .virtual-table-header thead,
  .virtual-table-header tr {
    height: 48px;
  }

  .virtual-table-header th {
    padding: 0 16px;
    text-align: left;
    font-weight: 600;
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.87);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    height: 48px;
    min-height: 48px;
    max-height: 48px;
    box-sizing: border-box;
    vertical-align: middle;
  }

  .virtual-table-header th.sortable {
    cursor: pointer;
    user-select: none;
  }

  .virtual-table-header th.sortable:hover {
    background-color: rgba(0, 0, 0, 0.03);
  }

  .virtual-table-header th.select-column {
    padding: 0 16px;
  }

  .virtual-table-header th span {
    margin: 0;
  }
</style>
