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
  <div>
    <v-autocomplete
      v-if="!$auth.isGlobalAdmin"
      label="Saved Filters"
      :items="savedFilters"
      :search-input.sync="search"
      :filter="filterFunc"
      v-model="curFilter"
      hide-details
      dense
      clearable
      tabindex="1"
      class="ml-10 filter-control"
      key="autocomplete"
      @click:clear="$emit('empty')"
    >
      <template v-slot:no-data>
        <v-list-item>
          <v-list-item-title>No saved filters</v-list-item-title>
        </v-list-item>
      </template>
      <template v-slot:selection="{ item }">
        <div>
          {{ item.name }}
        </div>
      </template>
      <template v-slot:item="{ props, item, on }">
        <v-list-item
          :key="item.id"
          class="px-2"
          @click="applyFilter(item, storeId)"
          v-bind="props"
          v-on="on"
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
          <v-list-item-content style="min-width: 126px">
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
      </template>
    </v-autocomplete>
    <dialog-edit-filter
      ref="dialogEditFilter"
      @updated="getSavedFilters($auth.user.sub)"
    />
  </div>
  <!-- <v-card flat max-width="420" min-width="420" width="420" class="mb-0">
    <v-list dense class="my-0">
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
            v-for="pinnedOrder in savedFilters"
            :key="pinnedOrder.id"
            class="px-2"
            @click="navigateToOrder(pinnedOrder, storeId)"
          >
            <v-list-item-content
              style="max-width: 20px; margin-right: 5px"
              class="move vertical"
            >
              <v-icon
                class="handle move vertical"
                size="20"
                @click="handleClickDrag"
                v-ripple="false"
              >
                mdi-drag-vertical
              </v-icon>
            </v-list-item-content>
            <v-list-item-content style="min-width: 126px">
              <v-list-item-title>
                {{ pinnedOrder.order.customer | name }}
              </v-list-item-title>
            </v-list-item-content>
            <v-list-item-content>
              <v-list-item-title>
                {{ pinnedOrder.order.createdDate | filteredDate1 }}
              </v-list-item-title>
            </v-list-item-content>
            <v-list-item-content>
              <v-list-item-title>
                {{ pinnedOrder.order.garments.length }} Garments
              </v-list-item-title>
            </v-list-item-content>
            <v-list-item-action style="max-width: max-content" class="ml-0"
              ><v-btn icon text small @click.stop="unpinOrder(pinnedOrder)"
                ><v-icon size="18">mdi-pin-off</v-icon></v-btn
              ></v-list-item-action
            >
          </v-list-item>
        </transition-group>
      </draggable>
      <v-card-text v-else
        >No pinned orders.
        <router-link to="/help/53"
          >Learn more about pins</router-link
        ></v-card-text
      >
    </v-list>
  </v-card> -->
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
// import draggable from "vuedraggable";
import DialogEditFilter from "@/components/store/garments/DialogEditFilter";

export default {
  components: {
    DialogEditFilter,
    // draggable,
  },
  data() {
    return {
      curFilter: null,
      search: "",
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
  },
  watch: {
    isMenuOpen(v) {
      if (v) {
        alert();
      }
    },
  },
  methods: {
    ...mapActions(["getSavedFilters", "removeSavedFilter"]),
    async updateDragSortOrder() {
      await this.updateOrder(this.savedFilters.map((po) => po.id));
      await this.getPinnedOrders(this.$auth.user.sub);
    },
    async unpinOrder(pinnedOrder) {
      await this.pinOrder({
        userId: this.$auth.user.sub,
        orderId: pinnedOrder.order.id,
        isPinned: false,
      });
      await this.getPinnedOrders(this.$auth.user.sub);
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
    filterFunc(item, queryText, itemText) {
      const search = (queryText || "").toLowerCase();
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
