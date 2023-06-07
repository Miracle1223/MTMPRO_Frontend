<template>
  <!-- <draggable
    :list="savedFilters"
    animation="200"
    :options="{ animation: 200, scroll: true }"
    handle=".handle"
    force-fallback="true"
    @change="updateDragSortOrder"
  >
    <transition-group name="field" tag="div"> -->
  <!-- </transition-group>
  </draggable> -->
  <div class="ml-10">
    <v-text-field
      outlined
      placeholder="Search filters"
      v-model="search"
      hide-details
      dense
      style="max-width: 200px"
      @focus="isMenuOpen = true"
    >
      <template v-slot:append>
        <v-menu
          v-model="isMenuOpen"
          :close-on-click="false"
          transition="slide-y-reverse-transition"
          offset-y
          max-width="200px"
          bottom
          left
          content-class="saved-filter-menu-content"
          nudge-top="-10"
          nudge-right="12"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-icon
              size="24"
              v-bind="attrs"
              @click="isMenuOpen = !isMenuOpen"
              style="margin-top: -4px !important"
            >
              {{ isMenuOpen ? "mdi-menu-up" : "mdi-menu-down" }}
            </v-icon>
          </template>
          <draggable
            v-if="savedFilters.length"
            :list="savedFilters"
            animation="200"
            :options="{ animation: 200, scroll: true }"
            handle=".handle"
            force-fallback="true"
            @change="updateDragSortOrder"
          >
            <transition-group name="field" tag="div">
              <v-list-item
                v-for="item in computedFilters"
                :key="item.id"
                class="px-2"
                @click="applyFilter(item, storeId)"
              >
                <v-list-item-content
                  style="max-width: 20px; margin-right: 5px"
                  class="move vertical"
                >
                  <v-icon
                    v-if="!search"
                    class="handle move vertical"
                    size="20"
                    @click="handleClickDrag"
                    v-ripple="false"
                  >
                    mdi-drag-vertical
                  </v-icon>
                </v-list-item-content>
                <v-list-item-content
                  :style="{ minWidth: search ? '126px' : '100px' }"
                >
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                </v-list-item-content>
                <v-list-item-action
                  style="max-width: max-content"
                  class="ml-0 d-flex flex-row align-center"
                >
                  <v-btn icon text small @click.stop="editFilter(item)">
                    <v-icon size="18">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn icon text small @click.stop="removeFilter(item)">
                    <v-icon size="18">mdi-close</v-icon>
                  </v-btn>
                </v-list-item-action>
              </v-list-item>
            </transition-group>
          </draggable>
        </v-menu>
      </template>
    </v-text-field>
    <dialog-edit-filter
      ref="dialogEditFilter"
      @updated="getSavedFilters($auth.user.sub)"
    />
  </div>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
import draggable from "vuedraggable";
import DialogEditFilter from "@/components/store/garments/DialogEditFilter";

export default {
  components: {
    DialogEditFilter,
    draggable,
  },
  data() {
    return {
      curFilter: null,
      search: "",
      isMenuOpen: false,
    };
  },
  filters,
  props: {
    loading: {
      default: false,
      type: Boolean,
    },
  },
  computed: {
    ...mapGetters(["storeId", "savedFilters"]),
    computedFilters() {
      return this.savedFilters.filter((el) => this.filterFunc(el));
    },
  },
  watch: {
    isMenuOpen(v) {
      if (v) {
        // alert();
      }
    },
  },
  methods: {
    ...mapActions([
      "getSavedFilters",
      "removeSavedFilter",
      "updateSavedFilterOrder",
    ]),
    async updateDragSortOrder() {
      await this.updateSavedFilterOrder(this.savedFilters.map((el) => el.id));
      await this.getSavedFilters(this.$auth.user.sub);
    },
    navigateToOrder(pinnedOrder, storeId) {
      const orderAliasId = pinnedOrder.order.aliasId;
      this.$router.push(`/orders/${storeId}/${orderAliasId}`);
      this.$emit("close");
    },
    handleClickDrag(e) {
      e.stopPropagation();
    },
    applyFilter(item) {
      this.curFilter = item;
      this.$emit("apply-filter", this.curFilter.filter);
    },
    editFilter(item) {
      this.$refs.dialogEditFilter.open(item);
    },
    async removeFilter(item) {
      await this.removeSavedFilter(item.id);
      await this.getSavedFilters(this.$auth.user.sub);
    },
    filterFunc(item) {
      const search = (this.search || "").toLowerCase();
      return item.name.toLowerCase().includes(search);
    },
  },
};
</script>

<style scoped lang="scss">
.move.vertical {
  cursor: ns-resize !important;
}
.handle:after {
  opacity: 0 !important;
}
</style>
