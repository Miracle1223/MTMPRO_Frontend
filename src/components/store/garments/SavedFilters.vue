<template>
  <div>
    <v-text-field
      outlined
      placeholder="Saved Filters"
      v-model="search"
      hide-details
      dense
      style="max-width: 200px"
      @focus="isMenuOpen = true"
      :disabled="!savedFilters.length"
    >
      <template v-slot:append>
        <v-menu
          v-model="isMenuOpen"
          close-on-click
          transition="slide-y-transition"
          offset-y
          max-width="400px"
          min-width="340px"
          bottom
          left
          content-class="saved-filter-menu-content"
          nudge-top="-10"
          nudge-right="158"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-icon
              size="19"
              v-bind="attrs"
              @click="isMenuOpen = !isMenuOpen"
              style="margin-top: -1px !important"
              :class="{ 'menu-up': isMenuOpen }"
              :disabled="!savedFilters.length"
            >
              mdi-menu-down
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
            <transition-group name="field" tag="div" class="py-2">
              <v-list-item
                dense
                v-for="item in computedFilters"
                :key="item.id"
                class="px-2"
                @click="applyFilter(item, storeId)"
                style="cursor:"
              >
                <v-list-item-content
                  v-if="!search"
                  style="max-width: 20px; margin-right: 8px"
                  class="move vertical handle"
                  v-ripple
                  @click.stop="handleClickDrag"
                >
                  <v-icon
                    class="move vertical"
                    size="20"
                    v-ripple="false"
                    color="grey lighten-1"
                  >
                    mdi-drag-vertical
                  </v-icon>
                </v-list-item-content>
                <v-list-item-content :class="search ? 'pl-2' : ''">
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                </v-list-item-content>
                <v-list-item-action
                  style="max-width: max-content"
                  class="ml-0 d-flex flex-row align-center"
                >
                  <v-btn icon text small @click.stop="editFilter(item)">
                    <v-icon size="16" color="grey-darken-3">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn icon text small @click.stop="removeFilter(item)">
                    <v-icon size="15" color="error">
                      mdi-trash-can-outline
                    </v-icon>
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
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';
  import draggable from 'vuedraggable';
  import DialogEditFilter from '@/components/store/garments/DialogEditFilter';

  export default {
    components: {
      DialogEditFilter,
      draggable,
    },
    data() {
      return {
        curFilter: null,
        search: '',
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
      ...mapGetters(['storeId', 'savedFilters']),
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
      loading(v) {
        this.updateDragSortOrder();
        this.search = '';
        this.curFilter = null;
      },
      savedFilters() {
        if (!this.savedFilters.length) {
          this.isMenuOpen = false;
        }
      },
    },
    methods: {
      ...mapActions([
        'getSavedFilters',
        'removeSavedFilter',
        'updateSavedFilterOrder',
      ]),
      async updateDragSortOrder() {
        await this.updateSavedFilterOrder(this.savedFilters.map((el) => el.id));
        await this.getSavedFilters(this.$auth.user.sub);
      },
      navigateToOrder(pinnedOrder, storeId) {
        const orderAliasId = pinnedOrder.order.aliasId;
        this.$router.push(`/orders/${storeId}/${orderAliasId}`);
        this.$emit('close');
      },
      handleClickDrag(e) {
        e.stopPropagation();
      },
      applyFilter(item) {
        this.curFilter = item;
        this.search = this.curFilter.name;
        this.isMenuOpen = false;
        this.$emit('apply-filter', this.curFilter.filter);
      },
      editFilter(item) {
        this.$refs.dialogEditFilter.open(item);
      },
      async removeFilter(item) {
        await this.removeSavedFilter(item.id);
        await this.getSavedFilters(this.$auth.user.sub);
      },
      filterFunc(item) {
        const search = (this.search || '').toLowerCase();
        return item.name.toLowerCase().includes(search);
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
