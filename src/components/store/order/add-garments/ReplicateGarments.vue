<template>
  <v-card
    flat
    style="max-height: calc(100vh - 118px)"
    class="scrollable custom-scroll"
  >
    <v-card-text class="px-8 pt-8">
      <!-- Premier Ad -->
      <div v-show="!isReplicateCustomerGarment">
        <v-card dark class="panel-shadow premier-banner-background px-1 pb-1">
          <v-card-title class="white--text">
            Garment Replication
            <v-icon size="20" color="white" class="ml-auto">
              mdi-lock-outline
            </v-icon>
          </v-card-title>
          <v-card-text class="white--text">
            <div style="color: rgba(255, 255, 255, 0.7)">
              Instantly replicate a garment and fabric from any customer's order
              history, using the current customer's measurements.
            </div>
            <help-link theme="ad" path="123" />

            <div class="mt-4">
              This feature is available on the
              <strong>Premier</strong>
              plan. Please upgrade your subscription to access Garment
              Replication and other advanced features.
            </div>
          </v-card-text>
          <v-card-actions class="pa-3">
            <v-btn
              large
              color="white"
              block
              class="primary--text text--darken-1 font-weight-bold"
              href="/account?tab=billing"
              target="_blank"
            >
              View Features & Pricing
              <v-icon right color="grey lighten-1" size="16">
                mdi-open-in-new
              </v-icon>
            </v-btn>
          </v-card-actions>
        </v-card>
      </div>
      <div v-show="isReplicateCustomerGarment">
        <!-- SECTION 1: SEARCH STATE -->
        <div v-if="!selectedCustomer" class="search-section">
          <div class="mb-4">
            Replicate a garment from any customer's order history, using the
            current customer's measurements.
          </div>

          <v-text-field
            v-model="searchQuery"
            placeholder="Search Customers"
            prepend-inner-icon="mdi-magnify"
            outlined
            class="mb-4"
            :loading="loadingCustomers"
            autofocus
            :hint="
              searchQuery.length && searchQuery.length < 3
                ? 'Type 3 characters to search'
                : ''
            "
            :hide-details="searchQuery.length >= 3"
          ></v-text-field>

          <!-- Placeholder if empty -->
          <!-- <div
          v-if="!searchQuery"
          class="placeholder-text text-center grey--text mt-4"
        >
          <span class="caption">Start typing to find a customer...</span>
        </div> -->

          <!-- Search Results List -->
          <v-card v-if="filteredCustomers.length > 0" flat>
            <v-list class="my-0">
              <template v-for="(customer, index) in filteredCustomers">
                <v-list-item
                  :key="customer.id"
                  @click="selectCustomer(customer)"
                  class="search-customer-item"
                >
                  <v-list-item-avatar class="my-1">
                    <div class="text-center">
                      <v-avatar
                        size="34"
                        style="filter: brightness(1.04) saturate(0.8)"
                        v-if="customer.profilePicUrl"
                        class="optimize-img"
                      >
                        <img :src="updateAvatarURL(customer.profilePicUrl)" />
                      </v-avatar>
                      <v-icon v-else size="42" color="grey lighten-3">
                        mdi-account-circle
                      </v-icon>
                    </div>
                  </v-list-item-avatar>

                  <v-list-item-content>
                    <v-list-item-title>
                      {{ customer.firstName }} {{ customer.lastName }}
                    </v-list-item-title>
                  </v-list-item-content>

                  <v-list-item-action>
                    <v-icon small>mdi-chevron-right</v-icon>
                  </v-list-item-action>
                </v-list-item>
              </template>
            </v-list>
          </v-card>

          <div
            v-else-if="
              searchQuery.length >= 3 &&
              !loadingCustomers &&
              filteredCustomers.length === 0
            "
            class="text-center mt-4"
          >
            <span class="grey--text">No customers found.</span>
          </div>
        </div>

        <div v-else class="details-section">
          <!-- Navigation & Header -->
          <div class="d-flex align-start mb-4">
            <a class="back-link" @click="clearSelection">
              <v-icon>mdi-chevron-left</v-icon>
              Back to Search
            </a>
          </div>

          <!-- Customer Profile Header -->
          <v-card outlined class="px-4 py-2 mb-6" style="border-radius: 6px">
            <div class="caption mb-1">Viewing garments for</div>
            <div class="d-flex align-center">
              <v-avatar
                size="34"
                style="filter: brightness(1.04) saturate(0.8)"
                v-if="selectedCustomer.profilePicUrl"
                class="optimize-img mr-3"
              >
                <img :src="updateAvatarURL(selectedCustomer.profilePicUrl)" />
              </v-avatar>
              <v-icon
                v-else
                size="38"
                color="grey lighten-3"
                class="mr-2 ml-n1"
              >
                mdi-account-circle
              </v-icon>
              <div class="font-weight-bold black--text">
                {{ selectedCustomer.firstName }} {{ selectedCustomer.lastName }}
              </div>
            </div>
          </v-card>

          <div v-if="loadingHistory" class="mt-2">
            <v-skeleton-loader type="list-item" height="40" />
            <v-skeleton-loader type="list-item" height="40" />
            <v-skeleton-loader type="list-item" height="40" />
          </div>

          <div v-else>
            <v-expansion-panels focusable multiple>
              <v-expansion-panel
                v-for="(item, index) in customerHistory"
                :key="index"
              >
                <v-expansion-panel-header>
                  <span class="font-weight-regular">
                    {{ item.garmentTypeName }}
                  </span>
                </v-expansion-panel-header>

                <v-expansion-panel-content class="dup-panel">
                  <v-card
                    flat
                    class="dup-row"
                    v-for="(manu, manuIndex) in item.manufacturer"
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
                        <div
                          align-center
                          d-flex
                          flex-col
                          class="d-flex justify-space-between dup-row-content"
                        >
                          <div class="d-flex align-center">
                            <div class="pl-3">
                              <div>
                                <date-span :date="manu.createdDate" />
                              </div>
                              <!-- prettier-ignore -->
                              <div class="d-flex align-center caption reorder-subtext">{{ manu.manufacturer }}<span class="text-sep">·</span>{{ manu.garmentNumber }}
                                    </div>
                              <div class="caption">
                                {{ manu.fabricSource }}
                                {{ manu.fabricNumber }}
                              </div>
                              <!-- <div>
                                      <v-checkbox
                                        label="Copy fabric"
                                        dense
                                      ></v-checkbox>
                                    </div> -->
                            </div>
                          </div>
                          <div class="ml-auto align-center d-flex flex-col">
                            <div class="d-flex align-center cart-qty">
                              <v-btn
                                @click="updateQuantity(manu, -1)"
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
                                class="ml-2"
                                :disabled="manu.isDisabled"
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

            <div
              v-if="Object.keys(customerHistory).length === 0"
              class="text-center grey--text mt-5"
            >
              No order history found for this customer.
            </div>
          </div>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
  import DateSpan from '@/components/utility/DateSpan.vue';
  import { mapGetters } from 'vuex';

  export default {
    name: 'ReplicateTab',
    props: {
      order: {
        type: Object,
        required: true,
      },
      isAddLimitReached: {
        type: Boolean,
        required: true,
      },
      isReplicateCustomerGarment: {
        type: Boolean,
        required: false,
      },
    },
    data() {
      return {
        searchQuery: '',
        allCustomers: [],
        customerHistory: [],
        loadingCustomers: false,
        selectedCustomer: null,
        loadingHistory: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      filteredCustomers() {
        // 1. Check if searchQuery exists and has at least 3 characters
        if (!this.searchQuery || this.searchQuery.length < 3) {
          return []; // Return an empty list if less than 3 chars
        }

        // 2. Otherwise, perform the filter on your main customer data
        const query = this.searchQuery.toLowerCase();
        return this.allCustomers.filter((customer) => {
          const fullName =
            `${customer.firstName} ${customer.lastName}`.toLowerCase();
          return fullName.includes(query);
        });
      },
    },
    async mounted() {
      await this.fetchCustomers();
    },
    components: {
      DateSpan,
    },
    methods: {
      async fetchCustomers() {
        this.loadingCustomers = true;
        try {
          const response = await this.$http.get(
            `/customers?storeId=${this.storeId}`
          );
          this.allCustomers = response.data || response;
        } catch (error) {
          console.error('Error fetching customers:', error);
        } finally {
          this.loadingCustomers = false;
        }
      },
      resetAllQuantities() {
        this.customerHistory.forEach((group) => {
          group.manufacturer.forEach((manu) => {
            manu.quantity = 0;
          });
        });

        // Clear selected garments in parent
        this.$emit('update-replicate-garments', []);
      },
      async selectCustomer(customer) {
        this.selectedCustomer = customer;
        this.searchQuery = '';
        this.resetSelection();
        await this.fetchCustomerHistory(customer.id);
      },

      clearSelection() {
        this.selectedCustomer = null;
        this.customerHistory = [];
        this.resetAllQuantities();
      },
      resetSelection() {
        this.$emit('update-replicate-garments', []);
        this.$emit('update-replicate-count', 0);
      },
      updateAvatarURL(url) {
        const dynamicWidth =
          'c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      async fetchCustomerHistory(customerId) {
        let vm = this;
        this.loadingHistory = true;
        try {
          const response = await this.$http.get(
            `/garment/replicate-list/${customerId}/${this.storeId}`
          );
          let data = [];
          response.data.forEach((ele) => {
            let obj = {};
            if (ele.form) {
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
              data.push(obj);
            }
          });
          let output = [];
          data.forEach(function (item) {
            let existing = output.filter(function (v, i) {
              return v.garmentTypeName == item.garmentTypeName;
            });
            if (existing.length) {
              let existingIndex = output.indexOf(existing[0]);
              output[existingIndex].manufacturer = output[
                existingIndex
              ].manufacturer.concat({
                id: item.id,
                garmentNumber: item.garmentNumber,
                garmentImage: item.garmentImage,
                createdDate: item.createdDate,
                manufacturer: item.manufacturer,
                isDisabled: item.isDisabled,
                fabricSource: item.fabricSource,
                fabricNumber: item.fabricNumber,
                quantity: 0,
              });
            } else {
              if (typeof item.manufacturer == 'string') {
                item.manufacturer = [
                  {
                    id: item.id,
                    garmentNumber: item.garmentNumber,
                    garmentImage: item.garmentImage,
                    createdDate: item.createdDate,
                    manufacturer: item.manufacturer,
                    isDisabled: item.isDisabled,
                    fabricSource: item.fabricSource,
                    fabricNumber: item.fabricNumber,
                    quantity: 0,
                  },
                ];
              }
              delete item.id;
              delete item.garmentNumber;
              delete item.garmentImage;
              delete item.createdDate;
              delete item.isDisabled;
              delete item.fabricSource;
              delete item.fabricNumber;
              output.push(item);
            }
          });
          output.forEach((el) => {
            el.manufacturer = el.manufacturer.sort((a, b) => {
              {
                if (a.createdDate < b.createdDate) {
                  return 1;
                }
                if (a.createdDate > b.createdDate) {
                  return -1;
                }
                if (a.manufacturer < b.manufacturer) {
                  return -1;
                }
                if (a.manufacturer > b.manufacturer) {
                  return 1;
                }
                return 0;
              }
            });
          });
          output.sort(function (a, b) {
            if (a.garmentTypeName < b.garmentTypeName) {
              return -1;
            }
            if (a.garmentTypeName > b.garmentTypeName) {
              return 1;
            }
            return 0;
          });
          vm.customerHistory = output;
        } catch (error) {
          console.error('Error fetching history:', error);
          this.customerHistory = [];
        } finally {
          this.loadingHistory = false;
        }
      },

      UpdateFabricURL(url) {
        const dynamicWidth = 'w_200,f_auto/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      updateQuantity(item, amount) {
        let newVal = (item.quantity || 0) + amount;
        if (newVal < 0) newVal = 0;
        item.quantity = newVal;

        let selectedList = [];

        this.customerHistory.forEach((group) => {
          group.manufacturer.forEach((g) => {
            if (g.quantity > 0) {
              selectedList.push({ garmentId: g.id, quantity: g.quantity });
            }
          });
        });

        this.$emit('update-replicate-garments', selectedList);
      },
    },
  };
</script>

<style scoped lang="scss">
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
  ::v-deep .reorder-subtext {
    margin-top: -2px;
  }

  .search-customer-item::v-deep {
    padding-left: 0 !important;
    padding-right: 0 !important;
    border-bottom: $table-row-bottom-border !important;
    &:hover {
      background-color: $hover-row-background-color;
    }
  }

  .cursor-pointer {
    cursor: pointer;
  }

  .border-panel {
    border: 1px solid #e0e0e0;
    border-radius: 4px !important;
    overflow: hidden;
  }

  ::v-deep .v-expansion-panel-header {
    font-size: 0.9rem;
    font-weight: 600;
    min-height: 48px;
    padding: 8px 16px;
  }

  .counter-btn {
    border: 1px solid #ddd;
  }

  .dup-panel::v-deep {
    .dup-row:not(:first-of-type) {
      border-top: 1px solid #eee;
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
  .div-overflow {
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 134px;
    overflow-x: hidden;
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

  .premier-banner-background {
    background: radial-gradient(
      circle at 20% 32%,
      #25586f,
      #174559,
      #1a3845,
      #0e2935,
      #0e1d24,
      #0c1315,
      #07090a,
      #000000
    );
    outline: 2px solid #8bb8ce;
  }
</style>
