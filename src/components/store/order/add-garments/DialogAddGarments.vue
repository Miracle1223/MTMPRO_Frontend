<template>
  <v-navigation-drawer
    v-model="isOpen"
    :activator="activator"
    width="500"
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
        <v-tab-item value="new">
          <v-card
            flat
            style="max-height: calc(100vh - 142px)"
            class="scrollable custom-scroll"
          >
            <v-card-text class="px-8 pt-2">
              <template v-if="loadingForms">
                <div class="mt-2">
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
                <div class="d-flex justify-end mb-2">
                  <v-menu offset-y left>
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn text small v-bind="attrs" v-on="on">
                        <v-icon size="17" left>mdi-sort-reverse-variant</v-icon>
                        Sort
                      </v-btn>
                    </template>
                    <v-list class="padded">
                      <v-list-item
                        v-for="(item, index) in sortOptions"
                        :key="index"
                        class="mx-0 pl-2"
                        @click="updateSortByOption(item.value)"
                      >
                        <v-list-item-icon
                          v-if="sortBy === item.value"
                          class="my-0 align-self-center"
                        >
                          <v-icon v-text="'mdi-check'"></v-icon>
                        </v-list-item-icon>
                        <div
                          v-else
                          style="margin-right: 14px; width: 19px"
                        ></div>
                        <v-list-item-content>
                          <v-list-item-title>
                            By {{ item.label }}
                          </v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </v-list>
                  </v-menu>
                </div>
                <v-expansion-panels v-model="expandedPanels" multiple>
                  <template v-if="sortBy === 'garment-type'">
                    <v-expansion-panel
                      v-for="(item, index) in itemsByGarmentType"
                      :key="index"
                    >
                      <v-expansion-panel-header>
                        <span
                          :class="{ 'font-weight-bold': isExpanded(index) }"
                        >
                          {{ item.garmentType }}
                        </span>
                      </v-expansion-panel-header>
                      <v-expansion-panel-content class="mx-0 manf-panel">
                        <div
                          v-for="(manu, manuIndex) in item.manufacturer"
                          :key="manuIndex"
                          class="d-flex align-center manf-row"
                        >
                          <!-- <template v-if="isGarmentShortcutEnabled">
                            <v-btn
                              small
                              icon
                              :loading="manu.isPinLoading"
                              :disabled="manu.isPinLoading"
                              @click="handleChangePinStatus(manu, index)"
                              class="mr-3"
                            >
                              <v-icon size="17">
                                {{
                                  manu.isPinned ? 'mdi-pin' : 'mdi-pin-outline'
                                }}
                              </v-icon>
                            </v-btn>
                          </template> -->
                          <div class="d-flex align-center">
                            {{ manu.manufacturer }}
                          </div>
                          <div class="ml-auto">
                            <div class="d-flex align-center cart-qty">
                              <v-btn
                                @click="
                                  manu.quantity > 0 ? manu.quantity-- : null
                                "
                                :disabled="
                                  manu.quantity === 0 || manu.quantity == null
                                "
                                small
                                icon
                              >
                                <v-icon size="20">mdi-minus</v-icon>
                              </v-btn>
                              <input
                                v-model="manu.quantity"
                                class="custom-text-field"
                                flat
                                solo
                                hide-details
                                dense
                                readonly
                              />
                              <v-btn
                                small
                                @click="manu.quantity++"
                                icon
                                class="ml-2"
                              >
                                <v-icon size="20">mdi-plus</v-icon>
                              </v-btn>
                            </div>
                          </div>
                        </div>
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </template>
                  <template v-else>
                    <v-expansion-panel
                      v-for="(item, index) in itemsByManufacturer"
                      :key="index"
                    >
                      <v-expansion-panel-header>
                        <span
                          :class="{ 'font-weight-bold': isExpanded(index) }"
                        >
                          {{ item.manufacturer }}
                        </span>
                      </v-expansion-panel-header>
                      <v-expansion-panel-content class="mx-0 manf-panel">
                        <div
                          v-for="(manu, manuIndex) in item.items"
                          :key="manuIndex"
                          class="d-flex align-center manf-row"
                        >
                          <!-- <template v-if="isGarmentShortcutEnabled">
                            <v-btn
                              small
                              icon
                              :loading="manu.isPinLoading"
                              :disabled="manu.isPinLoading"
                              @click="handleChangePinStatus(manu, index)"
                              class="mr-3"
                            >
                              <v-icon size="17">
                                {{
                                  manu.isPinned ? 'mdi-pin' : 'mdi-pin-outline'
                                }}
                              </v-icon>
                            </v-btn>
                          </template> -->
                          <div class="d-flex align-center">
                            {{ manu.garmentType }}
                          </div>
                          <div class="ml-auto">
                            <div class="d-flex align-center cart-qty">
                              <v-btn
                                @click="
                                  manu.quantity > 0 ? manu.quantity-- : null
                                "
                                :disabled="
                                  manu.quantity === 0 || manu.quantity == null
                                "
                                small
                                icon
                              >
                                <v-icon size="20">mdi-minus</v-icon>
                              </v-btn>
                              <input
                                v-model="manu.quantity"
                                class="custom-text-field"
                                flat
                                solo
                                hide-details
                                dense
                                readonly
                              />
                              <v-btn
                                small
                                @click="manu.quantity++"
                                icon
                                class="ml-2"
                              >
                                <v-icon size="20">mdi-plus</v-icon>
                              </v-btn>
                            </div>
                          </div>
                        </div>
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </template>
                </v-expansion-panels>
              </template>
            </v-card-text>
          </v-card>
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
      <v-sheet class="w-100 py-2" :class="$vuetify.breakpoint.xs ? 'px-6' : ''">
        <v-card-actions
          :class="$vuetify.breakpoint.xs ? 'd-flex' : 'd-flex justify-end pr-4'"
        >
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            @click="addToOrder"
            :loading="isLoading"
            :disabled="disableAddButton"
            :class="$vuetify.breakpoint.xs ? 'px-4 d-flex' : 'px-4'"
            elevation="0"
            id="add-to-order"
          >
            Add to Order
            <span class="item-count">{{ selectedItems }}</span>
          </v-btn>
          <v-btn
            text
            @click="closeModal()"
            :class="$vuetify.breakpoint.xs ? 'px-4 mr-2 d-flex' : 'mr-1'"
          >
            Cancel
          </v-btn>
        </v-card-actions>
      </v-sheet>
    </template>
  </v-navigation-drawer>
</template>

<script lang="ts">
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
        panel: [],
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
        expandedPanels: [],
        sortOptions: [
          { label: 'Garment Type', value: 'garment-type' },
          { label: 'Make', value: 'manufacturer' },
        ],
        sortBy: 'garment-type',
        // Flags to control lazy loading of heavy components
        lazyLoadTabs: {
          duplicate: false,
          replicate: false,
        },
      };
    },
    mounted() {
      this.getSortByOption();
      this.getGarments();
      document.addEventListener('keydown', this.addToOrderKey);
      document.addEventListener('keydown', this.toggleExpandWithNumber);
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.addToOrderKey);
      document.addEventListener('keydown', this.toggleExpandWithNumber);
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
        return this.selectedItems === 0;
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
      itemsByGarmentType() {
        const retItems = [];
        this.items.forEach((item) => {
          const existingItem = retItems.find(
            (r) => r.garmentType === item.garmentType
          );
          if (existingItem) {
            existingItem.manufacturer.push(item);
          } else {
            retItems.push({
              garmentType: item.garmentType,
              manufacturer: [item],
            });
          }
        });
        retItems.forEach((item) => {
          item.manufacturer.sort((a, b) =>
            a.manufacturer.localeCompare(b.manufacturer)
          );
        });
        retItems.sort((a, b) => a.garmentType?.localeCompare(b.garmentType));
        return retItems;
      },
      itemsByManufacturer() {
        const retItems = [];
        this.items.sort((a, b) => a.garmentType?.localeCompare(b.garmentType));
        this.items.forEach((item) => {
          const existingItem = retItems.find(
            (r) => r.manufacturer === item.manufacturer
          );
          if (existingItem) {
            existingItem.items.push(item);
          } else {
            retItems.push({
              manufacturer: item.manufacturer,
              items: [item],
            });
          }
        });
        retItems.sort((a, b) => a.manufacturer.localeCompare(b.manufacturer));
        return retItems;
      },
    },
    methods: {
      isExpanded(index) {
        return this.expandedPanels.includes(index);
      },
      togglePanel(index) {
        const currentIndex = this.expandedPanels.indexOf(index);
        if (currentIndex !== -1) {
          this.expandedPanels.splice(currentIndex, 1);
        } else {
          this.expandedPanels.push(index);
        }
      },
      toggleExpandWithNumber(event) {
        const keyNumber = Number(event.key);
        const currentGroups =
          this.sortBy === 'garment-type'
            ? this.itemsByGarmentType
            : this.itemsByManufacturer;

        if (
          !isNaN(keyNumber) &&
          keyNumber >= 1 &&
          keyNumber <= currentGroups.length
        ) {
          this.togglePanel(keyNumber - 1);
        }
      },
      addToOrderKey(e) {
        if (e.key === 'Enter' && this.selectedItems !== 0) {
          e.preventDefault();
          this.addToOrder();
        }
      },
      resetDrawerState() {
        this.tab = 'new';
        this.expandedPanels = [];
        this.panel = [];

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
              error.response.data?.message || error.response.statusText
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        item.isPinLoading = false;
        vm.items.splice(index, 1, vm.items[index]);
      },
      async getSortByOption() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/garment-sort-by/${vm.$auth.user.sub}`
          );
          if (resp.data.garmentSortBy) {
            vm.sortBy = resp.data.garmentSortBy;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateSortByOption(sortBy) {
        const vm = this;
        try {
          vm.sortBy = sortBy;
          vm.expandedPanels = [];
          await vm.$http.post(`/stores/garment-sort-by/${vm.$auth.user.sub}`, {
            garmentSortBy: sortBy,
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
          if (
            formItems.length &&
            formItems[0].quantity &&
            formItems[0].quantity.length
          ) {
            await vm.$http.post('/garment', formItems[0]);
          }

          vm.$emit('garments', true);
          vm.closeModal();
        } catch (error) {
          const obj = {
            message: `${
              error.response ? error.response.statusText : error.message
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.isLoading = false;
        }
      },
    },
    filters,
  };
</script>
<style scoped lang="scss">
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
      margin-bottom: 8px !important;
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
    min-height: calc(100vh - 200px);
  }

  .manf-panel::v-deep {
    > .v-expansion-panel-content__wrap {
      padding: 4px 0 !important;
    }

    .manf-row {
      padding: 6px 0 6px 16px;
      &:hover {
        background: $hover-row-background-color;
      }

      &:not(:last-of-type) {
        border-bottom: 1px solid #eee;
      }
    }
  }

  nav::v-deep {
    .v-navigation-drawer__append {
      z-index: 1 !important;
    }

    .v-navigation-drawer__content {
      overflow-y: scroll;
    }
  }

  .v-expansion-panels:not(.v-expansion-panels--accordion):not(
      .v-expansion-panels--tile
    )
    > .v-expansion-panel--active {
    -webkit-box-shadow:
      0px 3px 1px -2px rgb(0 0 0 / 20%),
      0px 2px 2px 0px rgb(0 0 0 / 14%),
      0px 1px 5px 0px rgb(0 0 0 / 12%);
    box-shadow:
      0px 3px 1px -2px rgb(0 0 0 / 20%),
      0px 2px 2px 0px rgb(0 0 0 / 14%),
      0px 1px 5px 0px rgb(0 0 0 / 12%);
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
  .cart-qty {
    border: 1px solid rgba(0, 0, 0, 0.05);
    background: #f9f9f9;
    border-radius: 6px;
    padding: 2px 6px;
    margin-right: 16px;
    .v-btn--disabled {
      opacity: 0.5;
    }
    .custom-text-field {
      //input field
      width: 8px;
      min-height: 20px;
      margin-left: 8px;
    }
  }
  nav::v-deep .v-navigation-drawer__content {
    overflow-y: auto !important;
  }
</style>
