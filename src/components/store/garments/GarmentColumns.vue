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
      <v-btn icon class="ml-auto">
        <v-icon size="22" v-bind="attrs" v-on="on">mdi-table-cog</v-icon>
      </v-btn>
    </template>
    <v-sheet>
      <v-list class="py-1" dense>
        <v-list-item
          v-for="(item, i) in filteredColumns"
          dense
          :key="item.id"
          class="px-2 py-2 filter-item"
          :class="!i ? 'mt-1' : ''"
          style="cursor:"
          @click="item.show = !item.show"
        >
          <v-list-item-content style="max-width: 44px">
            <v-checkbox
              v-model="item.show"
              dense
              flat
              color="primary darken-1"
              inset
              hide-details
              class="mt-0 pt-0 pl-2 status-check"
              @click="handleClickShow"
            ></v-checkbox>
          </v-list-item-content>
          <v-list-item-content style="min-width: 112px">
            <v-list-item-title>{{ item.text }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
      <div class="pa-2">
        <v-btn block depressed @click="saveSetting">Update Settings</v-btn>
      </div>
    </v-sheet>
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
        columns: [],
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
      filteredColumns() {
        return this.columns.filter((el) => !el.action);
      },
    },
    mounted() {
      this.columns = _.cloneDeep(this.cols);
    },
    methods: {
      ...mapActions(['getColumnSetting', 'saveColumnSetting']),
      async saveSetting() {
        await this.saveColumnSetting({
          userId: this.$auth.user.sub,
          colIds: this.columns.filter((el) => el.show).map((el) => el.id),
        });
        await this.getColumnSetting(this.$auth.user.sub);
        this.isMenuOpen = false;
      },
      handleClickShow(e) {
        e.stopPropagation();
      },
      updateColumns() {
        this.columns = _.cloneDeep(this.cols);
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
