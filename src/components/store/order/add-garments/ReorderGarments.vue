<template>
  <v-card
    flat
    style="max-height: calc(100vh - 118px); overflow-y: auto"
    class="scrollable custom-scroll"
  >
    <v-card-text class="px-8 pt-8">
      <div v-if="isLoading">
        <v-skeleton-loader type="list-item" height="40" />
        <v-skeleton-loader type="list-item" height="40" />
        <v-skeleton-loader type="list-item" height="40" />
      </div>

      <template v-else>
        <template v-if="items.length">
          <v-expansion-panels focusable multiple v-model="expandedPanels">
            <v-expansion-panel v-for="(group, index) in items" :key="index">
              <v-expansion-panel-header v-slot="{ open }">
                <span :class="{ 'font-weight-bold': open }">
                  {{ group.garmentTypeName }}
                </span>
              </v-expansion-panel-header>
              <v-expansion-panel-content class="dup-panel">
                <v-card
                  flat
                  class="dup-row"
                  v-for="(manu, manuIndex) in group.manufacturer"
                  :key="manuIndex"
                >
                  <div class="d-flex">
                    <v-avatar
                      v-if="manu.garmentImage"
                      tile
                      size="74"
                      color="grey"
                      class="swatch"
                    >
                      <img
                        :src="UpdateFabricURL(manu.garmentImage)"
                        class="img-optimize"
                      />
                    </v-avatar>
                    <v-avatar
                      v-else
                      tile
                      size="75"
                      color="grey lighten-4"
                    ></v-avatar>
                    <div class="dup-row-right">
                      <div class="d-flex justify-space-between dup-row-content">
                        <div class="d-flex align-center">
                          <div class="pl-3">
                            <div>
                              <date-span :date="manu.createdDate" />
                            </div>
                            <div
                              class="d-flex align-center caption reorder-subtext"
                            >
                              {{ manu.manufacturer }}
                              <span class="text-sep">·</span>
                              {{ manu.garmentNumber }}
                            </div>
                            <div class="caption">
                              {{ manu.fabricSource }} {{ manu.fabricNumber }}
                            </div>
                          </div>
                        </div>
                        <div class="d-flex align-center ml-auto">
                          <div class="d-flex align-center cart-qty">
                            <v-btn
                              small
                              @click="updateQuantity(manu, -1)"
                              icon
                              :disabled="
                                manu.quantity === 0 ||
                                manu.quantity == null ||
                                manu.isDisabled
                              "
                            >
                              <v-icon size="20">mdi-minus</v-icon>
                            </v-btn>
                            <input
                              v-model="manu.quantity"
                              class="custom-text-field"
                              :class="{
                                'grey--text text--lighten-1': manu.isDisabled,
                              }"
                              flat
                              solo
                              hide-details
                              dense
                              readonly
                            />
                            <v-btn
                              small
                              @click="updateQuantity(manu, 1)"
                              icon
                              :disabled="manu.isDisabled || isAddLimitReached"
                              class="ml-2"
                            >
                              <v-icon size="20">mdi-plus</v-icon>
                            </v-btn>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    class="notice-info notice-info-text explainer px-2 py-2 disabled-notice"
                    v-if="manu.isDisabled"
                  >
                    This garment type has been disabled and can't be added to
                    orders.
                  </div>
                </v-card>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </template>
        <template v-else>
          <div class="mt-2">
            This customer has no previous orders. When previous orders are
            available, the garments will be displayed here, and can be copied
            directly onto this order.
          </div>
        </template>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import { getErrorMessage } from '@/utils/utils';
  import DateSpan from '@/components/utility/DateSpan.vue';

  export default {
    name: 'ReorderGarments',
    components: {
      DateSpan,
    },
    props: {
      order: {
        type: Object,
        required: true,
      },
      storeId: {
        type: [String, Number],
        required: true,
      },
      ongoingCustomer: {
        type: Object,
        required: true,
      },
      isAddLimitReached: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        items: [],
        isLoading: false,
        expandedPanels: [],
      };
    },
    mounted() {
      this.getDuplicateTabCards();
    },
    methods: {
      async getDuplicateTabCards() {
        const vm = this;
        vm.isLoading = true;
        try {
          const respo = await vm.$http.get(
            `/garment/old-list/${vm.ongoingCustomer.id}/${vm.storeId}/${vm.order.id}`
          );

          let rawData = [];
          respo.data.forEach((ele) => {
            if (ele.form) {
              let obj = {};
              obj['id'] = ele.id;
              obj['garmentTypeName'] = ele.form.garmentType
                ? ele.form.garmentType.name
                : ele.form.compositeGarmentType.name;
              obj['garmentNumber'] = ele.garmentNumber;
              obj['garmentImage'] = ele.garmentImage;
              obj['createdDate'] = ele.createdDate;
              obj['manufacturer'] = ele.form.manufacturer.name;
              obj['isDisabled'] = ele.form.isDisabled;
              obj['fabricSource'] = ele.fabricSource;
              obj['fabricNumber'] = ele.fabricNumber;
              // Initialize quantity
              obj['quantity'] = 0;
              rawData.push(obj);
            }
          });

          let output = [];

          // Grouping Logic
          rawData.forEach(function (item) {
            // Find if we already have a group for this Garment Type
            let existingGroup = output.find(
              (v) => v.garmentTypeName == item.garmentTypeName
            );

            // Create a clean copy of the item to avoid any reference issues
            const cleanItem = { ...item };

            if (existingGroup) {
              existingGroup.manufacturer.push(cleanItem);
            } else {
              // Create a NEW group object
              // This prevents the "circular structure" error by ensuring
              // the group object is distinct from the item object.
              const newGroup = {
                garmentTypeName: item.garmentTypeName,
                manufacturer: [cleanItem],
              };
              output.push(newGroup);
            }
          });

          // Sort manufacturers within groups (by Date, then Name)
          output.forEach((group) => {
            group.manufacturer.sort((a, b) => {
              if (a.createdDate < b.createdDate) return 1;
              if (a.createdDate > b.createdDate) return -1;
              return a.manufacturer.localeCompare(b.manufacturer);
            });
          });

          // Sort groups (Alphabetical)
          output.sort((a, b) =>
            a.garmentTypeName.localeCompare(b.garmentTypeName)
          );

          vm.items = output;
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${
              error.response ? getErrorMessage(error) : error.message
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.isLoading = false;
        }
      },
      updateQuantity(manu, amount) {
        if (amount > 0 && this.isAddLimitReached) return;

        const newQty = (manu.quantity || 0) + amount;
        if (newQty < 0) return;

        manu.quantity = newQty;
        this.emitChanges();
      },
      emitChanges() {
        // Collect all selected items
        let duplicateItems = [];
        this.items.forEach((group) => {
          group.manufacturer.forEach((element) => {
            if (element.quantity > 0) {
              duplicateItems.push({
                garmentId: element.id,
                quantity: element.quantity,
              });
            }
          });
        });

        this.$emit('update-reorder-garments', duplicateItems);
      },
      resetAllQuantities() {
        if (this.items && this.items.length) {
          this.items.forEach((group) => {
            group.manufacturer.forEach((manu) => {
              manu.quantity = 0;
            });
          });
        }
        this.emitChanges();
      },
      UpdateFabricURL(url) {
        if (!url) return '';
        const dynamicWidth = 'w_200,f_auto/';
        const position = url.indexOf('upload/') + 7;
        return [url.slice(0, position), dynamicWidth, url.slice(position)].join(
          ''
        );
      },
    },
  };
</script>

<style scoped lang="scss">
  ::v-deep .reorder-subtext {
    margin-top: -2px;
  }

  .dup-panel::v-deep {
    .dup-row:not(:first-of-type) {
      border-top: 1px solid #eee;
    }
    .dup-row:last-of-type {
      .v-avatar {
        border-bottom-left-radius: 6px !important;
      }
    }
    .dup-row-right {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      .dup-row-content {
        flex-grow: 1;
      }
    }
    .v-expansion-panel-content__wrap {
      padding: 0;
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
      width: 8px;
      min-height: 20px;
      margin-left: 8px;
    }
  }

  .disabled-notice {
    border-radius: 0 !important;
    width: 100%;
    &:last-of-type {
      border-bottom-left-radius: 6px !important;
      border-bottom-right-radius: 6px !important;
    }
  }
</style>
