<template>
  <v-navigation-drawer
    v-model="isOpen"
    :activator="activator"
    :width="$vuetify.breakpoint.xs ? '100%' : 700"
    class="elevation-10"
    app
    temporary
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <template v-slot:prepend>
      <v-tabs v-model="tab" fixed-tabs>
        <v-tab href="#new" class="px-2">
          <v-icon size="18" class="mr-2" style="margin-top: -3px">
            mdi-creation
          </v-icon>
          New
        </v-tab>
        <v-tab href="#duplicate" class="px-2" id="reorder">
          <v-icon class="mr-2" style="margin-top: -2px" size="18">
            mdi-reload
          </v-icon>
          Reorder
        </v-tab>
        <v-tab href="#replicate" class="px-2" id="replicate">
          <v-icon class="mr-2" style="margin-top: -2px" size="20">
            mdi-account-sync-outline
          </v-icon>
          Replicate
          <v-icon
            v-if="!isReplicateCustomerGarment"
            color="upgrade"
            class="ml-1"
          >
            mdi-arrow-up-bold-circle
          </v-icon>
        </v-tab>
      </v-tabs>
      <v-tabs-items :value="tab">
        <v-tab-item value="new" class="tab-item-fill">
          <div class="new-tab">
            <template v-if="loadingForms">
              <div class="mt-2 px-6">
                <v-skeleton-loader type="list-item" height="40" />
                <v-skeleton-loader type="list-item" height="40" />
                <v-skeleton-loader type="list-item" height="40" />
                <v-skeleton-loader type="list-item" height="40" />
                <v-skeleton-loader type="list-item" height="40" />
              </div>
            </template>
            <template v-else-if="items.length === 0 && !loadingForms">
              <v-card-text
                class="mt-6 ml-4 notice-error error--text"
                style="max-width: fit-content"
              >
                There are no garments to display. You must first add a
                manufacturer and garments in the settings before they can be
                added to an order.
              </v-card-text>
            </template>
            <template v-else>
              <!-- One field matches garment type and manufacturer at once, so
                   nobody has to remember which brand carries "Overcoat". -->
              <div class="search-block">
                <v-text-field
                  v-model="search"
                  placeholder="Search garment or manufacturer"
                  prepend-inner-icon="mdi-magnify"
                  solo
                  flat
                  dense
                  hide-details
                  clearable
                  autocomplete="off"
                />
              </div>
              <div class="pane-grid">
                <div class="mfr-rail custom-scroll">
                  <div
                    v-for="g in mfrGroups"
                    :key="g.name"
                    class="rail-row"
                    :class="{ 'rail-row--active': g.name === activeMfr }"
                    @click="selectedMfr = g.name"
                  >
                    <span class="rail-row__name text-truncate">
                      {{ g.name }}
                    </span>
                    <span class="rail-row__count">{{ g.count }}</span>
                  </div>
                </div>
                <div class="pane-items custom-scroll">
                  <template v-if="paneItems.length">
                    <div
                      v-for="it in paneItems"
                      :key="it.formId"
                      class="pane-row"
                      :class="{ 'pane-row--picked': it.quantity > 0 }"
                      @click="onRowClick(it, $event)"
                    >
                      <span class="pane-row__name text-truncate">
                        {{ it.garmentType }}
                      </span>
                      <!-- Zero state is a single Add: one tap covers "one of
                           these", and there is no meaningless 0 to decrement.
                           The stepper only exists once it has something to
                           step, and drops to a bin at the last one. -->
                      <span v-if="!it.quantity" class="pane-row__add">
                        <v-icon size="16">mdi-plus</v-icon>
                        Add
                      </span>
                      <div v-else class="stepper">
                        <v-btn icon small @click="it.quantity--">
                          <v-icon size="14">
                            {{
                              it.quantity === 1
                                ? 'mdi-trash-can-outline'
                                : 'mdi-minus'
                            }}
                          </v-icon>
                        </v-btn>
                        <span class="stepper__qty">{{ it.quantity }}</span>
                        <v-btn icon small @click="it.quantity++">
                          <v-icon size="14">mdi-plus</v-icon>
                        </v-btn>
                      </div>
                    </div>
                  </template>
                  <div v-else class="no-results">
                    <v-icon size="28" color="grey lighten-1">
                      mdi-magnify-close
                    </v-icon>
                    <div class="no-results__title">
                      No garments match that search
                    </div>
                    <div class="no-results__hint">
                      Try a garment type, or part of a manufacturer name.
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </v-tab-item>

        <v-tab-item value="duplicate">
          <reorder-garments
            v-if="lazyLoadTabs.duplicate"
            ref="reorderTab"
            :order="order"
            :store-id="storeId"
            :ongoing-customer="ongoingCustomer"
            :is-add-limit-reached="isAddLimitReached"
            @update-reorder-garments="reorderGarments = $event"
          />
        </v-tab-item>

        <v-tab-item value="replicate">
          <replicate-garments
            v-if="lazyLoadTabs.replicate"
            ref="replicateTab"
            :order="order"
            :isAddLimitReached="isAddLimitReached"
            @update-replicate-garments="replicateGarments = $event"
            :isReplicateCustomerGarment="isReplicateCustomerGarment"
          />
        </v-tab-item>
      </v-tabs-items>
    </template>
    <template v-slot:append>
      <v-sheet class="w-100" :class="$vuetify.breakpoint.xs ? 'px-6' : ''">
        <!-- Every pick stays visible with a remove affordance, even when its
             manufacturer isn't the one showing in the pane. -->
        <div v-if="tab === 'new' && newPicks.length" class="picks-row">
          <span v-for="it in newPicks" :key="it.formId" class="pick-chip">
            <span class="pick-chip__qty">{{ it.quantity }}&times;</span>
            <span>{{ it.garmentType }}</span>
            <v-icon
              size="14"
              class="pick-chip__remove"
              @click="it.quantity = 0"
            >
              mdi-close
            </v-icon>
          </span>
        </div>
        <v-card-actions class="d-flex">
          <span class="pick-summary">
            {{
              selectedItems === 0
                ? 'Nothing selected yet'
                : `${selectedItems} garment${
                    selectedItems === 1 ? '' : 's'
                  } selected`
            }}
          </span>
          <v-spacer></v-spacer>
          <!-- The count lives in the verb, not a badge after it. -->
          <v-btn
            color="primary"
            @click="addToOrder"
            :loading="isLoading"
            :disabled="disableAddButton"
            :class="$vuetify.breakpoint.xs ? 'px-4 mr-2 d-flex' : 'px-4 mr-1'"
            elevation="0"
            id="add-to-order"
          >
            {{
              selectedItems === 0
                ? 'Add to Order'
                : `Add ${selectedItems} to Order`
            }}
          </v-btn>
          <v-btn
            text
            @click="closeModal()"
            :class="$vuetify.breakpoint.xs ? 'px-4 d-flex' : ''"
          >
            Cancel
          </v-btn>
        </v-card-actions>
      </v-sheet>
    </template>
  </v-navigation-drawer>
</template>

<script lang="ts">
  import { globalErrorShow } from '@/utils/utils';
  import { mapGetters } from 'vuex';
  import { filters } from '@/utils/filters';
  import ReplicateGarments from './ReplicateGarments.vue';
  import ReorderGarments from './ReorderGarments.vue';

  export default {
    props: {
      activator: String,
      order: Object,
    },
    components: {
      ReplicateGarments,
      ReorderGarments,
    },
    data() {
      return {
        isOpen: false,
        isLoading: false,
        loadingForms: false,
        quantity: [],
        items: [],
        // These now hold the selected items passed from children
        reorderGarments: [],
        replicateGarments: [],
        manufacturers: null,
        tab: 'new',
        search: '',
        // Rail selection; falls back to the first visible manufacturer when
        // null or filtered out by search (see activeMfr).
        selectedMfr: null,
        // Flags to control lazy loading of heavy components
        lazyLoadTabs: {
          duplicate: false,
          replicate: false,
        },
      };
    },
    mounted() {
      this.getGarments();
      document.addEventListener('keydown', this.addToOrderKey);
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.addToOrderKey);
    },
    watch: {
      // Lazy load tab contents only when first accessed
      tab(val) {
        if (val === 'duplicate') {
          this.lazyLoadTabs.duplicate = true;
        } else if (val === 'replicate') {
          this.lazyLoadTabs.replicate = true;
        }
      },
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isGarmentShortcutEnabled',
        'ongoingCustomer',
        'isFreeTier',
        'garmentsCount',
        'isReplicateCustomerGarment',
      ]),
      addLimit() {
        return 10 - this.garmentsCount;
      },
      isAddLimitReached() {
        return this.isFreeTier && this.selectedItems >= this.addLimit;
      },
      disableAddButton() {
        // isLoading too: Vuetify's `loading` only paints a spinner and sets
        // pointer-events: none, it never sets the disabled attribute. That
        // stops the mouse but not Enter, which addToOrderKey listens for on
        // the document, so the add could be fired again while in flight.
        return this.selectedItems === 0 || this.isLoading;
      },
      selectedItems() {
        let total = 0;

        // Tab 1: New
        this.items.forEach((i) => {
          total += Number(i.quantity || 0);
        });

        // Tab 2: Duplicate/Reorder (sum of quantities from child event)
        this.reorderGarments.forEach((r) => {
          total += Number(r.quantity || 0);
        });

        // Tab 3: Replicate (sum of quantities from child event)
        this.replicateGarments.forEach((r) => {
          total += Number(r.quantity || 0);
        });

        return total;
      },
      /** Items surviving the search: matches garment type OR manufacturer. */
      filteredItems() {
        const q = (this.search || '').trim().toLowerCase();
        if (!q) return this.items;
        return this.items.filter(
          (i) =>
            (i.garmentType || '').toLowerCase().includes(q) ||
            (i.manufacturer || '').toLowerCase().includes(q)
        );
      },
      /**
       * Rail entries. count is availability within the current search; picks
       * comes from ALL of that manufacturer's items so a selection stays
       * visible on the rail even while a search hides its row in the pane.
       */
      mfrGroups() {
        const groups = [];
        this.filteredItems.forEach((item) => {
          let g = groups.find((r) => r.name === item.manufacturer);
          if (!g) {
            g = { name: item.manufacturer, count: 0, picks: 0 };
            groups.push(g);
          }
          g.count++;
        });
        this.items.forEach((item) => {
          const g = groups.find((r) => r.name === item.manufacturer);
          if (g) g.picks += Number(item.quantity || 0);
        });
        groups.sort((a, b) => a.name.localeCompare(b.name));
        return groups;
      },
      /** The rail selection, or the first visible manufacturer as fallback. */
      activeMfr() {
        if (this.mfrGroups.some((g) => g.name === this.selectedMfr)) {
          return this.selectedMfr;
        }
        return this.mfrGroups.length ? this.mfrGroups[0].name : null;
      },
      paneItems() {
        return this.filteredItems
          .filter((i) => i.manufacturer === this.activeMfr)
          .slice()
          .sort((a, b) => (a.garmentType || '').localeCompare(b.garmentType));
      },
      /** Footer chips: every item with a quantity, across all manufacturers. */
      newPicks() {
        return this.items.filter((i) => Number(i.quantity || 0) > 0);
      },
    },
    methods: {
      /**
       * Add-only: once the counter is showing, the row is no longer a toggle,
       * so a stray tap can't wipe a pick. Clearing is the bin's job.
       *
       * The stepper's clicks are excluded by target rather than by a .stop on
       * the stepper - a real pointer click still reached this handler through
       * that, and since the bin had already decremented to 0 the guard below
       * read it as an empty row and immediately added it back.
       */
      onRowClick(it, event) {
        if (event.target.closest('.stepper')) return;
        if (!it.quantity) it.quantity = 1;
      },
      addToOrderKey(e) {
        if (e.key === 'Enter' && !this.disableAddButton) {
          e.preventDefault();
          this.addToOrder();
        }
      },
      resetDrawerState() {
        this.tab = 'new';
        this.search = '';
        this.selectedMfr = null;

        // Reset local New Items
        if (this.items && this.items.length) {
          this.items.forEach((item) => {
            item.quantity = 0;
          });
        }

        // Reset Child State
        this.reorderGarments = [];
        this.replicateGarments = [];

        if (this.$refs.reorderTab) this.$refs.reorderTab.resetAllQuantities();
        if (this.$refs.replicateTab)
          this.$refs.replicateTab.resetAllQuantities();

        this.isOpen = false;

        // Optional: Reset lazy load state if you want them to refresh every time dialog opens
        // this.lazyLoadTabs = { duplicate: false, replicate: false };
      },
      open() {
        this.tab = 'new';
        this.isOpen = true;
      },
      closeModal() {
        this.resetDrawerState();
        this.$emit('close');
      },
      async handleChangePinStatus(item, index) {
        const vm = this;
        try {
          const isPinned = !item.isPinned;
          item.isPinLoading = true;
          vm.items.splice(index, 1, vm.items[index]);
          await vm.$http.post(`/forms/pin/${vm.storeId}/${item.formId}`, {
            isPinned,
          });
          item.isPinned = isPinned;

          if (isPinned) {
            vm.$root.openSnackbar({
              message: 'Garment pinned successfully',
              color: 'success',
            });
          }

          vm.$emit('pinGarment');
        } catch (error) {
          const obj = {
            message: `${
              error.response?.data?.message ||
              error.response?.statusText ||
              'An error occurred'
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        item.isPinLoading = false;
        vm.items.splice(index, 1, vm.items[index]);
      },
      async getGarments() {
        const vm = this;
        vm.loadingForms = true;
        try {
          const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
          const respManu = await vm.$http.get('/manufacturers');
          const respShows = await vm.$http.get(
            `/manufacturers/show/${vm.storeId}`
          );
          let manuShows = respShows.data;
          vm.manufacturers = respManu.data.filter((manu) => {
            const manuShow = manuShows.find((item) => item.manu.id == manu.id);
            if (!manuShow) {
              return true;
            }
            return manuShow.isShow;
          });
          resp.data = resp.data.filter((form) => {
            if (form.isDisabled) {
              return false;
            }
            const manuShow = manuShows.find(
              (item) => item.manu.id == form.manufacturer.id
            );
            if (!manuShow) {
              return true;
            }
            return manuShow.isShow;
          });

          vm.manufacturers.forEach((el) => {
            el['showName'] = '';
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === vm.storeId) {
                  el.showName = ele.displayName;
                }
              });
            } else {
              el.showName = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
          });
          resp.data.forEach((el) => {
            const manus = vm.manufacturers.filter(
              (ele) =>
                ele.id === el.manufacturer.id &&
                ele.name === el.manufacturer.name
            );
            el.manufacturer = manus[0];
          });
          const forms = [];
          resp.data.forEach((element) => {
            forms.push({
              garmentType:
                element.garmentType?.name || element.compositeGarmentType?.name,
              manufacturer: element.manufacturer.showName,
              manufacturerIsGlobal: element.manufacturer.isGlobal,
              formId: element.id,
              quantity: 0,
              isPinned: element.isPinned,
            });
          });

          vm.items = forms;
        } catch (error) {
          console.error(error);
          const obj = {
            message:
              error.response?.statusText ||
              error.message ||
              'Failed to load forms',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.loadingForms = false;
        }
      },
      async addToOrder() {
        const vm = this;
        // Last line of defence for the in-flight case: the disabled binding
        // and the Enter handler both check it, but this method is also the
        // click handler and reachable before those re-render.
        if (vm.isLoading) return;
        vm.isLoading = true;

        let formItems = [];
        let arr_quantity = [];
        let arr_formId = [];
        let FormObj = {};

        // Prepare Standard "New" Items
        FormObj['orderId'] = vm.order.id;
        FormObj['priority'] = 'STANDARD';
        FormObj['status'] = 'NEW';
        FormObj['customId'] = vm.order.customId;
        FormObj['storeId'] = vm.storeId;
        FormObj['createdBy'] = vm.$auth.user.picture;

        vm.items.forEach((item) => {
          if (item.quantity) {
            arr_quantity.push(item.quantity);
            arr_formId.push(item.formId);
          }
        });

        if (arr_quantity.length) {
          FormObj['quantity'] = arr_quantity;
          FormObj['garmentFormId'] = arr_formId;
          formItems.push(FormObj);
        }

        try {
          // Process Reorder (Duplicate) Items
          // vm.reorderGarments comes from event emit now
          if (vm.reorderGarments && vm.reorderGarments.length > 0) {
            const payload = {
              data: vm.reorderGarments,
              orderId: vm.order.id,
            };
            const resp = await vm.$http.post(
              '/garment/duplicate/multiple',
              payload
            );
            if (
              resp.data ===
              'Some duplicate garments could not be added to this order'
            ) {
              vm.$root.openSnackbar({
                message: resp.data,
                color: 'error',
              });
            }
          }

          // Process Replicate Items
          if (vm.replicateGarments && vm.replicateGarments.length > 0) {
            const repPayload = {
              data: vm.replicateGarments,
              orderId: vm.order.id,
            };
            const repResp = await vm.$http.post(
              '/garment/replicate/multiple',
              repPayload
            );
            if (
              repResp.data ===
              'Some duplicate garments could not be added to this order'
            ) {
              vm.$root.openSnackbar({
                message: repResp.data,
                color: 'error',
              });
            }
          }

          // Process New Items
          let createdIds = null;
          if (
            formItems.length &&
            formItems[0].quantity &&
            formItems[0].quantity.length
          ) {
            const resp = await vm.$http.post('/garment', formItems[0]);
            const created = Array.isArray(resp.data) ? resp.data : [];
            createdIds = created.map((g) => g && g.id).filter(Boolean);
          }

          // Created ids let the order screen slot in just the new garments.
          // The duplicate/replicate endpoints don't return usable ids, so any
          // add through those tabs falls back to the full refetch (true).
          const usedOtherTabs =
            (vm.reorderGarments && vm.reorderGarments.length > 0) ||
            (vm.replicateGarments && vm.replicateGarments.length > 0);
          vm.$emit(
            'garments',
            !usedOtherTabs && createdIds && createdIds.length
              ? createdIds
              : true
          );
          vm.closeModal();
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.isLoading = false;
        }
      },
    },
    filters,
  };
</script>
<style scoped lang="scss">
  /* Card-on-background, the same language the order page and its drawers use:
     the list sits on the page background and each manufacturer reads as its own
     white card, rather than one white sheet divided by rules. */
  /* Set on the drawer itself: this content sits in the prepend slot, not in
     __content, so colouring that would miss the list entirely. */
  .v-navigation-drawer {
    background: var(--v-background-base) !important;
  }
  /* Tabs and the footer keep a white surface so they frame the list. */
  ::v-deep .v-tabs-bar,
  ::v-deep .v-navigation-drawer__append {
    background: #fff;
  }
  /* The tab shell and its card are scroll containers, not surfaces of their
     own - left transparent so the drawer background shows behind the list
     rather than a white sheet. */
  ::v-deep .v-tabs-items,
  ::v-deep .v-window,
  ::v-deep .v-window__container .v-card {
    background: transparent;
  }
  /* The tab shell lives in the drawer's prepend slot, which is sized to its
     content, so the leftover height landed in an empty __content below it as
     a dead band above the footer. Give prepend the leftover instead, and the
     panes can measure themselves off it rather than guessing at the viewport.
     Chain of heights: prepend -> tabs-items -> window container -> tab item. */
  ::v-deep .v-navigation-drawer__prepend {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  /* The global .v-card__actions rule is 8px top / 18px bottom, which reads as
     lopsided in a drawer footer. Same 16/24 the Edit Info drawer footer sets. */
  ::v-deep .v-navigation-drawer__append .v-card__actions {
    padding: 16px 24px !important;
  }
  /* Nothing renders in the default slot here - everything is in prepend and
     append - but Vuetify gives content height:100%, so it has to be collapsed
     explicitly or it claims the whole drawer. */
  ::v-deep .v-navigation-drawer__content {
    flex: 0 0 auto;
    height: auto;
  }
  ::v-deep .v-tabs {
    flex: 0 0 auto;
  }
  ::v-deep .v-tabs-items {
    flex: 1 1 auto;
    min-height: 0;
  }
  ::v-deep .v-window__container {
    height: 100%;
  }
  /* Only the New tab fills: the other two size to their own content and keep
     whatever scrolling they already had. */
  ::v-deep .tab-item-fill {
    height: 100%;
  }
  /* Fills the space between the tabs bar and the footer; the rail and the
     item pane scroll on their own inside it, so the search field and the
     footer never leave the screen. */
  .new-tab {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  /* No padding of its own: the solo field fills the row edge to edge so the
     whole band reads as the search field, with only the rule below it. */
  .search-block {
    flex: none;
    background: #fff;
    border-bottom: 1px solid rgba(0, 0, 0, 0.07);
    /* min-height replaces the padding the block used to carry. 15px left puts
       the magnifier on the same inset as the manufacturer names below it. */
    ::v-deep .v-input__slot {
      padding: 0 15px !important;
      min-height: 48px !important;
    }
  }
  .pane-grid {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 240px minmax(0, 1fr);
  }
  .mfr-rail {
    min-height: 0;
    overflow-y: auto;
    background: #fff;
    border-right: 1px solid rgba(0, 0, 0, 0.08);
    /* No top padding: the first row sits directly under the search field, and
       the item pane opposite does the same. */
    padding: 0 0 16px;
  }
  .rail-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px 10px 15px;
    cursor: pointer;
    /* Transparent until active, so rows don't shift when the rail lands. */
    border-left: 3px solid transparent;
    &:hover {
      background: rgba(0, 0, 0, 0.03);
    }
  }
  /* Same selected treatment as the settings vertical menu (.vertical-menu-tabs
     in style.scss): a 4% wash plus a 3px primary bar down the left edge. */
  .rail-row--active {
    background: rgba(0, 0, 0, 0.04);
    border-left-color: var(--v-primary-base);
    .rail-row__name {
      font-weight: 500;
      color: rgba(0, 0, 0, 0.88);
    }
  }
  .rail-row__name {
    flex: 1;
    min-width: 0;
    font-size: 0.8125rem;
    color: rgba(0, 0, 0, 0.66);
  }
  .rail-row__count {
    flex: none;
    font-size: 0.6875rem;
    color: rgba(0, 0, 0, 0.34);
    font-variant-numeric: tabular-nums;
  }
  .pane-items {
    min-height: 0;
    overflow-y: auto;
    /* 8px top matches the gap between the cards, so the first one is spaced
       like the rest. The rail opposite stays flush - its rows are contiguous. */
    padding: 8px 18px 20px;
  }
  .pane-row {
    display: flex;
    align-items: center;
    gap: 14px;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 8px;
    /* Right padding is on the row, not on Add itself, so Add and the stepper
       that replaces it keep the same right edge as rows alternate. */
    padding: 7px 16px 7px 15px;
    cursor: pointer;
    /* Holds one height across both states, so a list of rows doesn't jump as
       the taller stepper replaces the Add label. */
    min-height: 50px;
    & + & {
      margin-top: 8px;
    }
    &:hover {
      border-color: rgba(0, 0, 0, 0.2);
    }
  }
  .pane-row--picked {
    border-color: var(--v-primary-base);
    /* Only the stepper is live once picked, so the row shouldn't invite a
       click that no longer does anything. */
    cursor: default;
  }
  .pane-row__name {
    flex: 1;
    min-width: 0;
    /* Each row is a card, so it takes the app's card-text size rather than a
       hand-picked one. Was inheriting the 20px body size and read as a
       heading. */
    font-size: $card-text-font-size;
    letter-spacing: $card-text-letter-spacing;
  }
  .pane-row__add {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--v-primary-base);
    .v-icon {
      color: inherit;
    }
  }
  /* Only rendered once the row has a quantity, so there is no idle state to
     style separately. */
  .stepper {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: none;
    background: rgba(112, 109, 98, 0.1);
    border-radius: 7px;
    padding: 2px;
    .v-btn.v-btn--icon.v-size--small {
      width: 28px;
      height: 26px;
    }
  }
  .stepper__qty {
    min-width: 22px;
    text-align: center;
    /* Explicit, not inherited: without this it took the 20px body size and
       sat half again as large as the garment name beside it. */
    font-size: $card-text-font-size;
    font-weight: 600;
    color: var(--v-primary-base);
    font-variant-numeric: tabular-nums;
  }
  .no-results {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 64px 20px;
    text-align: center;
  }
  .no-results__title {
    font-size: 0.875rem;
    color: rgba(0, 0, 0, 0.6);
    margin-top: 6px;
  }
  .no-results__hint {
    color: rgba(0, 0, 0, 0.42);
  }
  .picks-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 20px 0;
  }
  /* Solid primary rather than a 9% tint: with the rail badge gone these are
     the only running tally of what is picked, so they carry that weight. */
  .pick-chip {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--v-primary-base);
    border-radius: 99px;
    padding: 4px 8px 4px 12px;
    font-size: 0.75rem;
    color: #fff;
    white-space: nowrap;
  }
  .pick-chip__qty {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .pick-chip__remove {
    cursor: pointer;
    /* Inherit the chip's white rather than the default icon grey, which is
       unreadable on the solid ground. */
    color: #fff !important;
    opacity: 0.75;
    &:hover {
      opacity: 1;
    }
  }
  .pick-summary {
    font-size: 0.8125rem;
    color: rgba(0, 0, 0, 0.52);
  }

  .v-chip.v-size--x-small.keyboard-hint::v-deep {
    color: white;

    &.hint-light {
      color: inherit;
      background-color: #f0f0f0 !important;
    }
  }

  .v-tabs::v-deep {
    .v-tab,
    .v-tabs-bar {
      height: 54px !important;
      /* 0, not 8: the gap showed drawer background between the tabs and the
         search field, which now sits directly against the bar. */
      margin-bottom: 0 !important;
    }

    .v-slide-group__content {
      margin-left: 0;
    }
    .v-tabs-bar {
      margin-bottom: 0;
    }
  }
  // keeps tab content from rolling up (shrinking) on transition
  ::v-deep .v-window__container {
    min-height: calc(100vh - 240px);
  }

  nav::v-deep {
    .v-navigation-drawer__append {
      z-index: 1 !important;
    }

    .v-navigation-drawer__content {
      overflow-y: scroll;
    }
  }

  .div-overflow {
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 134px;
    overflow-x: hidden;
  }

  @media only screen and (max-width: 600px) {
    .v-dialog__content::v-deep .v-dialog {
      min-height: 100vh !important;
      min-width: 100% !important;
    }
  }
  nav::v-deep .v-navigation-drawer__content {
    overflow-y: auto !important;
  }
</style>
