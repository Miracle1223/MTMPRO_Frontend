<template>
  <v-menu
    v-model="isMenuOpen"
    close-on-click
    :close-on-content-click="false"
    transition="slide-y-transition"
    offset-y
    max-width="400px"
    bottom
    right
    content-class="saved-filter-menu-content"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-icon
        size="22"
        v-bind="attrs"
        v-on="on"
        style="margin-top: -1px !important"
        class="ml-auto"
      >
        mdi-table-cog
      </v-icon>
    </template>
    <v-list class="px-1" dense>
      <v-list-item
        v-for="(item, i) in filteredColumns"
        dense
        :key="item.id"
        class="px-1 py-2"
        :class="!i ? 'mt-1' : ''"
        style="cursor: "
        @click="item.show = !item.show"
      >
        <v-list-item-content style="max-width: 44px">
          <v-checkbox
            v-model="item.show"
            dense
            flat
            color="grey darken-4"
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
    <v-btn class="primary w-100" @click="saveSetting" elevation="0">
      Save Setting
    </v-btn>
  </v-menu>
</template>

<script>
import _ from "lodash";
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";

export default {
  data() {
    return {
      curFilter: null,
      search: "",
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
    ...mapGetters(["storeId", "savedFilters"]),
    filteredColumns() {
      return this.columns.filter((el) => !el.action);
    },
  },
  watch: {
    cols(v) {
      this.columns = _.cloneDeep(v);
    },
  },
  mounted() {
    this.columns = _.cloneDeep(this.cols);
  },
  methods: {
    ...mapActions(["getColumnSetting", "saveColumnSetting"]),
    async saveSetting() {
      await this.saveColumnSetting({
        userId: this.$auth.user.sub,
        colIds: this.columns.filter((el) => el.show).map((el) => el.id),
      });
      await this.getColumnSetting(this.$auth.user.sub);
    },
    handleClickShow(e) {
      e.stopPropagation();
    },
  },
};
</script>

<style scoped lang="scss">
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
.menu-up {
  transform: rotate(180deg) !important;
}
</style>
