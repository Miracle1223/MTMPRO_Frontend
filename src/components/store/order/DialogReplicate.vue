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
            hide-details
            class="mb-4"
            :loading="loadingCustomers"
            autofocus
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
            <v-list>
              <template v-for="(customer, index) in filteredCustomers">
                <v-list-item
                  :key="customer.id"
                  @click="selectCustomer(customer)"
                  selectable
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
                    <v-list-item-title class="font-weight-medium">
                      {{ customer.firstName }} {{ customer.lastName }}
                    </v-list-item-title>
                  </v-list-item-content>

                  <v-list-item-action>
                    <v-icon small>mdi-chevron-right</v-icon>
                  </v-list-item-action>
                </v-list-item>
                <v-divider
                  v-if="index < filteredCustomers.length - 1"
                  :key="`div-${index}`"
                ></v-divider>
              </template>
            </v-list>
          </v-card>

          <!-- No Results State -->
          <div
            v-else-if="searchQuery && !loadingCustomers"
            class="text-center mt-4"
          >
            <span class="grey--text">No customers found.</span>
          </div>
        </div>

        <div v-else class="details-section">
          <!-- Navigation & Header -->
          <div class="d-flex align-start mb-4">
            <div class="primary--text cursor-pointer" @click="clearSelection">
              <a>
                <v-icon>mdi-chevron-left</v-icon>
                Back to customer search
              </a>
            </div>
          </div>

          <!-- Customer Profile Header -->
          <div class="d-flex align-center mb-6 pl-2">
            <v-avatar
              size="34"
              style="filter: brightness(1.04) saturate(0.8)"
              v-if="selectedCustomer.profilePicUrl"
              class="optimize-img mr-3"
            >
              <img :src="updateAvatarURL(selectedCustomer.profilePicUrl)" />
            </v-avatar>
            <v-icon v-else size="38" color="grey lighten-3" class="mr-2">
              mdi-account-circle
            </v-icon>
            <div class="d-flex flex-column">
              <span>
                {{ selectedCustomer.firstName }} {{ selectedCustomer.lastName }}
              </span>
            </div>
          </div>

          <div
            v-if="loadingHistory"
            class="d-flex flex-column align-center mt-8"
          >
            <v-progress-circular
              indeterminate
              width="2"
              color="grey lighten-1"
            ></v-progress-circular>
            <span class="mt-3 caption">Just a moment...</span>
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
                  <div
                    class="d-flex justify-space-between dup-row"
                    v-for="(manu, manuIndex) in item.manufacturer"
                    :key="manuIndex"
                  >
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
                            <v-card-text class="pa-0">
                              <div class="div-overflow">
                                {{ manu.manufacturer }}
                              </div>
                              <div class="div-overflow">
                                {{ manu.garmentNumber }}
                              </div>
                            </v-card-text>
                          </div>
                        </div>
                        <div class="d-flex align-center ml-auto pr-6">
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
                          <v-btn
                            small
                            @click="updateQuantity(manu, 1)"
                            icon
                            :disabled="manu.isDisabled || isAddLimitReached"
                            class="ml-2"
                          >
                            <v-icon size="20">mdi-plus</v-icon>
                          </v-btn>
                          <input
                            v-model="manu.quantity"
                            class="custom-text-field ml-3 text-center"
                            type="text"
                            :disabled="manu.isDisabled"
                          />
                        </div>
                      </div>
                      <span v-if="manu.isDisabled" class="pl-3 text--secondary">
                        This garment type has been disabled
                      </span>
                    </div>
                  </div>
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
        if (!this.searchQuery) return [];

        const query = this.searchQuery.toLowerCase();
        return this.allCustomers.filter((c) => {
          const full = `${c.firstName} ${c.lastName}`.toLowerCase();
          return (
            full.includes(query) ||
            (c.email && c.email.toLowerCase().includes(query)) ||
            (c.phone && c.phone.includes(query))
          );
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
                    quantity: 0,
                  },
                ];
              }
              delete item.id;
              delete item.garmentNumber;
              delete item.garmentImage;
              delete item.createdDate;
              delete item.isDisabled;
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
  .custom-text-field {
    width: 40px;
    min-height: 30px;
    background: #d3d3d33d;
    border-radius: 3px;
    border: 1px solid rgba(0, 0, 0, 0.05);

    &:focus {
      outline: none;
    }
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
