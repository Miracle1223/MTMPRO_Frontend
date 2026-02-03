<template>
  <v-menu
    v-model="isMenuOpen"
    close-on-click
    :close-on-content-click="false"
    transition="slide-y-transition"
    offset-y
    bottom
    left
    content-class="saved-filter-menu-content"
    z-index="11"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn @click="openExport" class="ml-2" id="export">
        <v-icon left size="16">mdi-application-export</v-icon>
        Export
      </v-btn>
      <v-btn class="ml-auto" v-bind="attrs" v-on="on" id="col-settings">
        <v-icon left size="16">mdi-cog</v-icon>
        Columns
      </v-btn>
    </template>
    <v-card>
      <v-list class="py-1 padded">
        <draggable
          :list="draggableFilteredColumns"
          animation="200"
          v-bind="{ animation: 200, scroll: true }"
          handle=".handle"
          force-fallback="true"
          chosen-class="sortable-chosen"
          ghost-class="sortable-ghost"
          drag-class="sortable-drag"
          @end="onDragEnd"
        >
          <v-list-item
            v-for="(item, i) in draggableFilteredColumns"
            :key="item.id"
            dense
            class="pl-1 pr-2 py-4 filter-item column-item"
            :class="!i ? 'mt-1' : ''"
          >
            <v-icon class="handle move" color="grey" size="20" @click.stop>
              mdi-drag-vertical
            </v-icon>
            <v-list-item-content style="max-width: 44px">
              <v-checkbox
                v-model="item.show"
                dense
                flat
                color="primary"
                inset
                hide-details
                class="mt-0 pt-0 pl-2 status-check"
                @click.stop="handleClickShow"
              />
            </v-list-item-content>
            <v-list-item-content
              style="min-width: 112px"
              @click="item.show = !item.show"
            >
              <v-list-item-title>{{ item.text }}</v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </draggable>
      </v-list>
      <div class="pa-2">
        <v-btn
          block
          color="primary"
          :loading="saveColumnsLoading"
          :disabled="!isChanged || saveColumnsLoading"
          @click="saveSetting"
        >
          Save Columns
        </v-btn>
      </div>
    </v-card>
  </v-menu>
</template>

<script>
  import _ from 'lodash';
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';
  import draggable from 'vuedraggable';

  export default {
    components: {
      draggable,
    },
    data() {
      return {
        curFilter: null,
        search: '',
        isMenuOpen: false,
        columns: [], // working copy of columns
        originalColumns: [], // store the original here
        draggableFilteredColumns: [], // data property for draggable (computed properties can't be modified)
        originalDraggableFilteredColumns: [], // store original draggableFilteredColumns when menu opens
        saveColumnsLoading: false,
      };
    },
    filters,
    props: {
      loading: {
        default: false,
        type: Boolean,
      },
      cols: {
        type: Array,
        default: () => [],
      },
    },
    computed: {
      ...mapGetters(['storeId', 'savedFilters', 'columnSetting']),

      // Filter out columns that are not "action" columns
      filteredColumns() {
        return this.columns.filter((el) => !el.action);
      },

      // Compare columns with the original. If there's any difference,
      // it means user has unsaved changes.
      isChanged() {
        return !_.isEqual(this.columns, this.originalColumns);
      },
    },
    watch: {
      columnSetting: {
        handler(newSetting) {
          if (newSetting && newSetting.length > 0 && this.columns.length > 0) {
            this.restoreColumnOrder(newSetting);
          }
        },
        immediate: false,
      },
      filteredColumns: {
        handler(newFiltered) {
          this.draggableFilteredColumns = newFiltered.map((col) => col);
        },
        immediate: true,
      },
      isMenuOpen: {
        handler(isOpen) {
          if (isOpen) {
            this.originalColumns = _.cloneDeep(this.columns);
            this.originalDraggableFilteredColumns =
              this.draggableFilteredColumns.map((col) => ({ ...col }));
          } else {
            if (this.isChanged) {
              this.columns = _.cloneDeep(this.originalColumns);
              this.draggableFilteredColumns =
                this.originalDraggableFilteredColumns.map((col) => ({
                  ...col,
                }));
            }
          }
        },
        immediate: false,
      },
    },
    mounted() {
      // Clone props.cols into both columns (working copy)
      // and originalColumns (the baseline for comparison).
      this.columns = _.cloneDeep(this.cols);
      this.originalColumns = _.cloneDeep(this.cols);
      this.originalDraggableFilteredColumns = this.draggableFilteredColumns.map(
        (col) => ({ ...col })
      );

      if (this.columnSetting && this.columnSetting.length > 0) {
        this.$nextTick(() => {
          this.restoreColumnOrder(this.columnSetting);
        });
      }
    },
    methods: {
      ...mapActions(['getColumnSetting', 'saveColumnSetting']),

      onDragEnd() {
        const newOrder = this.draggableFilteredColumns.map((col) => col.id);

        const actionColumns = this.columns.filter((el) => el.action);
        const columnMap = new Map(this.columns.map((col) => [col.id, col]));

        const reorderedColumns = [
          ...this.draggableFilteredColumns.map((col) => {
            const originalCol = columnMap.get(col.id);
            return originalCol ? { ...originalCol, show: col.show } : col;
          }),
          ...actionColumns,
        ].filter(Boolean);

        this.columns.splice(0, this.columns.length, ...reorderedColumns);
      },

      async saveSetting() {
        this.saveColumnsLoading = true;
        try {
          const visibleColumns = this.draggableFilteredColumns.filter(
            (el) => el.show
          );
          await this.saveColumnSetting({
            userId: this.$auth.user.sub,
            colIds: visibleColumns.map((el) => el.id),
          });
          await this.getColumnSetting(this.$auth.user.sub);

          // After a successful save, reset 'originalColumns' and 'originalDraggableFilteredColumns'
          // to match the new columns state, so "no changes" is now the new baseline.
          this.originalColumns = _.cloneDeep(this.columns);
          this.originalDraggableFilteredColumns =
            this.draggableFilteredColumns.map((col) => ({ ...col }));
          this.isMenuOpen = false;
        } finally {
          this.saveColumnsLoading = false;
        }
      },

      openExport() {
        this.$emit('exportModal');
      },

      handleClickShow(e) {
        // Stop the checkbox’s own click from toggling
        // the entire list item’s click
        e.stopPropagation();
      },

      restoreColumnOrder(savedOrder) {
        const orderMap = new Map();
        savedOrder.forEach((id, index) => {
          orderMap.set(id, index);
        });

        const savedColumns = [];
        const unsavedColumns = [];

        this.filteredColumns.forEach((col) => {
          if (orderMap.has(col.id)) {
            savedColumns.push({ col, order: orderMap.get(col.id) });
          } else {
            unsavedColumns.push(col);
          }
        });

        savedColumns.sort((a, b) => a.order - b.order);

        const reorderedFiltered = [
          ...savedColumns.map((item) => item.col),
          ...unsavedColumns,
        ];

        const actionColumns = this.columns.filter((el) => el.action);

        const columnMap = new Map(this.columns.map((col) => [col.id, col]));

        const reorderedColumns = [
          ...reorderedFiltered.map((col) => columnMap.get(col.id)),
          ...actionColumns.map((col) => columnMap.get(col.id)),
        ].filter(Boolean);

        this.columns.splice(0, this.columns.length, ...reorderedColumns);
        // draggableFilteredColumns synced by filteredColumns watcher
      },

      updateColumns() {
        // If you ever need to re-init columns from props
        this.columns = _.cloneDeep(this.cols);
        this.originalColumns = _.cloneDeep(this.cols);

        // draggableFilteredColumns synced by filteredColumns watcher
        this.originalDraggableFilteredColumns =
          this.draggableFilteredColumns.map((col) => ({ ...col }));

        // Restore order from saved columnSetting if available
        if (this.columnSetting && this.columnSetting.length > 0) {
          this.$nextTick(() => {
            this.restoreColumnOrder(this.columnSetting);
          });
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-list.v-list--dense::v-deep .v-list-item {
    min-height: 30px;
    height: 30px;
  }
  .filter-item {
    min-height: 30px;
    height: 30px;
  }
  .handle {
    &:after {
      opacity: 0 !important;
      position: relative;
    }
  }
  .v-list-item__content::v-deep {
    > span.v-ripple__container {
      display: none;
    }
  }
  i.mdi-drag-vertical {
    transition: color 0s;
  }

  .handle.move:hover,
  .handle.move.v-icon:hover,
  .v-icon.handle.move:hover {
    cursor: ns-resize !important;
  }

  .sortable-chosen {
    opacity: 1 !important;
    background-color: #fff !important;
    border-radius: 4px;
    z-index: 999;
    outline: 1px solid var(--v-primary-base);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  .sortable-ghost {
    outline: 1px solid var(--v-primary-base);
  }
</style>
