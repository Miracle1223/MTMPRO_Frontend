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
      <v-btn class="ml-2" v-bind="attrs" v-on="on" id="drafts-col-settings">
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
    name: 'DraftsColumns',
    components: {
      draggable,
    },
    data() {
      return {
        isMenuOpen: false,
        columns: [], // working copy of columns
        originalColumns: [], // store the original here
        draggableFilteredColumns: [], // data property for draggable
        originalDraggableFilteredColumns: [],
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
      ...mapGetters(['storeId', 'draftsColumnSetting']),

      filteredColumns() {
        return this.columns.filter((el) => !el.action);
      },

      isChanged() {
        return !_.isEqual(this.columns, this.originalColumns);
      },
    },
    watch: {
      draftsColumnSetting: {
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
      this.columns = _.cloneDeep(this.cols);
      this.originalColumns = _.cloneDeep(this.cols);
      this.originalDraggableFilteredColumns = this.draggableFilteredColumns.map(
        (col) => ({ ...col })
      );

      if (this.draftsColumnSetting && this.draftsColumnSetting.length > 0) {
        this.$nextTick(() => {
          this.restoreColumnOrder(this.draftsColumnSetting);
        });
      }
    },
    methods: {
      ...mapActions(['getDraftsColumnSetting', 'saveDraftsColumnSetting']),

      onDragEnd() {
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
          await this.saveDraftsColumnSetting({
            userId: this.$auth.user.sub,
            colIds: visibleColumns.map((el) => el.id),
          });
          await this.getDraftsColumnSetting(this.$auth.user.sub);
          this.$emit('saved', this.columns);

          this.originalColumns = _.cloneDeep(this.columns);
          this.originalDraggableFilteredColumns =
            this.draggableFilteredColumns.map((col) => ({ ...col }));
          this.isMenuOpen = false;
        } finally {
          this.saveColumnsLoading = false;
        }
      },

      handleClickShow(e) {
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

        // Apply saved visibility: a column is shown only if it's in the saved
        // list (or has no saved config yet).
        if (savedOrder && savedOrder.length) {
          reorderedColumns.forEach((col) => {
            if (col && !col.action) {
              col.show = orderMap.has(col.id);
            }
          });
        }

        this.columns.splice(0, this.columns.length, ...reorderedColumns);
        this.$emit('saved', this.columns);
      },

      updateColumns() {
        this.columns = _.cloneDeep(this.cols);
        this.originalColumns = _.cloneDeep(this.cols);
        this.originalDraggableFilteredColumns =
          this.draggableFilteredColumns.map((col) => ({ ...col }));

        if (this.draftsColumnSetting && this.draftsColumnSetting.length > 0) {
          this.$nextTick(() => {
            this.restoreColumnOrder(this.draftsColumnSetting);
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
