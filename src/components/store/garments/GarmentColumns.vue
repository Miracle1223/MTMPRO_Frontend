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
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn @click="openExport" class="ml-4">
        <v-icon left>mdi-export</v-icon>
        Export
      </v-btn>
      <v-btn class="ml-auto" v-bind="attrs" v-on="on">
        <v-icon left>mdi-table</v-icon>
        Columns
      </v-btn>
    </template>
    <v-card>
      <v-list class="py-1 padded">
        <v-list-item
          v-for="(item, i) in filteredColumns"
          :key="item.id"
          dense
          class="pl-1 pr-2 py-4 filter-item"
          :class="!i ? 'mt-1' : ''"
          @click="item.show = !item.show"
        >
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
          <v-list-item-content style="min-width: 112px">
            <v-list-item-title>{{ item.text }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
      <div class="pa-2">
        <v-btn
          block
          color="primary"
          :disabled="!isChanged"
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

  export default {
    data() {
      return {
        curFilter: null,
        search: '',
        isMenuOpen: false,
        columns: [], // working copy of columns
        originalColumns: [], // store the original here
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
      ...mapGetters(['storeId', 'savedFilters']),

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
    mounted() {
      // Clone props.cols into both columns (working copy)
      // and originalColumns (the baseline for comparison).
      this.columns = _.cloneDeep(this.cols);
      this.originalColumns = _.cloneDeep(this.cols);
    },
    methods: {
      ...mapActions(['getColumnSetting', 'saveColumnSetting']),

      async saveSetting() {
        // Save the setting (whatever that means in your app)
        await this.saveColumnSetting({
          userId: this.$auth.user.sub,
          colIds: this.columns.filter((el) => el.show).map((el) => el.id),
        });
        await this.getColumnSetting(this.$auth.user.sub);

        // After a successful save, reset 'originalColumns'
        // to match the new columns state, so "no changes" is now the new baseline.
        this.originalColumns = _.cloneDeep(this.columns);
        this.isMenuOpen = false;
      },

      openExport() {
        this.$emit('exportModal');
      },

      handleClickShow(e) {
        // Stop the checkbox’s own click from toggling
        // the entire list item’s click
        e.stopPropagation();
      },

      updateColumns() {
        // If you ever need to re-init columns from props
        this.columns = _.cloneDeep(this.cols);
        this.originalColumns = _.cloneDeep(this.cols);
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
  .sortable-chosen {
    &:before {
      display: none; //hides background color on click
    }
    i.mdi-drag-vertical {
      color: black !important;
    }
  }
</style>
