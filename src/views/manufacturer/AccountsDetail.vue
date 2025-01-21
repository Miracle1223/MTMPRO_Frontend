<template>
  <v-container>
    <v-card flat>
      <div class="relative mb-4 px-6">
        <router-link to="/m/accounts" class="back-link mb-3">
          <v-icon>mdi-chevron-left</v-icon>
          <span>Accounts</span>
        </router-link>
      </div>

      <!-- Avatar and Header -->
      <v-card-title class="headline">
        {{ storeName }}
      </v-card-title>
      <v-card-text>
        <v-row>
          <v-col class="col-12 col-xs-12 col-sm-5 col-md-5">
            <v-list dense class="list-table">
              <v-list-item>
                <v-list-item-content class="font-weight-bold">
                  <div class="d-flex flex-row align-center">
                    Garment # Prefix
                    <v-tooltip bottom max-width="200">
                      <template v-slot:activator="{ on, attrs }">
                        <v-icon
                          class="ml-2"
                          size="15"
                          color="grey lighten-1"
                          v-on="on"
                          v-bind="attrs"
                        >
                          mdi-information-outline
                        </v-icon>
                      </template>
                      For internal reference only. This is the store location
                      where the order was created.
                    </v-tooltip>
                  </div>
                </v-list-item-content>
                <v-list-item-content>
                  <!-- hover-div cursor-pointer -->

                  <div
                    v-if="!editPrefix"
                    class="d-flex flex-row align-center pointer"
                    @click="editPrefix = !editPrefix"
                  >
                    <div>{{ prefix }}</div>
                    <v-btn
                      icon
                      x-small
                      class="ml-auto"
                      @click="editPrefix = !editPrefix"
                    >
                      <v-icon size="16">mdi-pencil</v-icon>
                    </v-btn>
                  </div>
                  <div v-else class="d-flex flex-row align center">
                    <v-text-field
                      v-model="prefix"
                      hide-details
                      placeholder="ABC"
                      dense
                      solo
                      flat
                      autofocus
                      style="margin: -3px 0 0 -9px"
                    ></v-text-field>
                    <!-- Hide save button if mfr has portal -->
                    <v-btn
                      color="primary"
                      elevation="0"
                      dark
                      class="ml-auto"
                      @click="updatePrefix"
                      small
                      style="margin-top: 2px"
                    >
                      Save
                    </v-btn>
                  </div>
                </v-list-item-content>
              </v-list-item>
              <v-list-item>
                <v-list-item-content class="font-weight-bold">
                  <div class="d-flex flex-row align-center">
                    Assigned Service Rep
                    <v-tooltip bottom max-width="200">
                      <template v-slot:activator="{ on, attrs }">
                        <v-icon
                          class="ml-2"
                          size="15"
                          color="grey lighten-1"
                          v-on="on"
                          v-bind="attrs"
                        >
                          mdi-information-outline
                        </v-icon>
                      </template>
                      For internal reference only. This is the store location
                      where the order was created.
                    </v-tooltip>
                  </div>
                </v-list-item-content>
                <v-list-item-content>
                  <v-select
                    clearable
                    dense
                    @change="handleChangeRep"
                    v-model="selectedAssignee"
                    :label="assignLabel"
                    :items="reps"
                    item-value="user_id"
                    item-text="name"
                    solo
                    flat
                    color="grey darken-4"
                    :menu-props="{
                      offsetY: true,
                      transition: 'slide-y-transition',
                      nudgeBottom: 2,
                    }"
                    class="inline-select"
                    :append-icon="
                      $vuetify.breakpoint.xsAndDown ? '' : 'mdi-menu-down'
                    "
                    hide-details
                  ></v-select>
                </v-list-item-content>
              </v-list-item>
              <!-- Location -->
              <v-list-item>
                <v-list-item-content class="font-weight-bold">
                  <div class="d-flex flex-row align-center">
                    Default Shipping Carrier
                    <v-tooltip bottom max-width="200">
                      <template v-slot:activator="{ on, attrs }">
                        <v-icon
                          class="ml-2"
                          size="15"
                          color="grey lighten-1"
                          v-on="on"
                          v-bind="attrs"
                        >
                          mdi-information-outline
                        </v-icon>
                      </template>
                      For internal reference only. This is the store location
                      where the order was created.
                    </v-tooltip>
                  </div>
                </v-list-item-content>
                <v-list-item-content>
                  <v-select
                    v-model="carrier"
                    :items="carriers"
                    dense
                    solo
                    flat
                    color="grey darken-4"
                    :menu-props="{
                      offsetY: true,
                      transition: 'slide-y-transition',
                      nudgeBottom: 2,
                    }"
                    class="inline-select"
                    hide-details
                    placeholder="Please Select"
                  ></v-select>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <div>
      <v-tabs ref="tabs" v-model="tab" class="horizontal mt-4">
        <v-tab href="#garments" :ripple="false">Garments</v-tab>
        <v-tab href="#other" :ripple="false">Other</v-tab>
        <v-tabs-items :value="tab">
          <v-tab-item value="garments" :transition="false">
            <v-card flat>
              <v-card-text>
                <v-data-table
                  ref="dataTable"
                  class="action-icon"
                  :headers="headers"
                  :items="garments"
                  :items-per-page="20"
                  :loading="isLoading"
                  :options.sync="options"
                  :server-items-length="total"
                  loading-text="Loading garments..."
                  disable-pagination
                  no-data-text="There are currently no ordered garments."
                >
                  <template v-slot:[`item.created`]="{ item }">
                    <date-span :date="item.created" />
                  </template>
                  <template v-slot:[`item.action`]="{ item }">
                    <v-btn small elevation="1" class="float-right">
                      Manage Account
                    </v-btn>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-tab-item>
          <v-tab-item value="other" :transition="false">
            <v-card flat>Other</v-card>
          </v-tab-item>
        </v-tabs-items>
      </v-tabs>
    </div>
    <add-account-modal ref="addAcctModal" />
  </v-container>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';
  import {
    garmentStatuses,
    importantStatuses,
    orderStatuses,
    invalidStatus,
  } from '@/utils/statusUtils';
  import { updateDisplayName, Carriers } from '@/utils/utils';
  import _ from 'lodash';
  import AddAccountModal from '@/components/manufacturer/accounts/AddAccountModal.vue';

  export default {
    components: {
      AddAccountModal,
    },
    props: {
      id: {
        type: String,
      },
    },
    filters,
    async mounted() {
      await this.fetchManufReps();
      await this.fetchManufRep();
      await this.fetchStore();
      await this.fetchAllOrders();
      await this.getManufacturerPrefix();
    },
    data() {
      return {
        editPrefix: false,
        customers: [],
        customer: {},
        selectedTags: [],
        tags: [],
        search: '',
        selectedAssignee: null,
        assignLabel: '',
        carriers: Carriers,
        carrier: '',
        headers: [
          { text: 'Submitted', value: 'created' },
          { text: 'Garment #', value: 'garmentNumber', sortable: false },
          {
            text: 'Customer',
            value: 'customer',
            cellClass: 'customer-name',
            // width: "180px",
          },
          // { text: "Notes", value: "notes" },
          // { value: "action", sortable: false, width: "1%" },
        ],
        tab: 'garments',
        store: null,
        isLoading: false,
        orders: [],
        garments: [],
        reps: [],
        options: {
          groupBy: [],
          groupDesc: [],
          itemsPerPage: 120,
          multiSort: false,
          mustSort: false,
          page: 1,
          sortBy: [],
          sortDesc: [],
        },
        extraOptions: {
          // statuses: [],
          // manuId: null,
          // garmentType: null,
          // fabricSourceId: null,
          // userId: null,
          // tagId: null,
          // dates: [],
          // dates1: [],
          search: '',
          selected: [],
          // orderId: null,
          offset: 1,
          storeIds: [this.id],
        },
        orderStatuses,
        total: 0,
        editMfrRefActive: false,
        prefix: '',
      };
    },
    computed: {
      ...mapGetters(['portalId', 'portal']),
      storeName() {
        if (!this.store) {
          return '';
        }
        return this.store.name;
      },
      storeLogo() {
        if (!this.store) {
          return '';
        }
        return this.store.logo;
      },
    },
    methods: {
      ...mapActions({}),
      async fetchStore() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/accounts/${vm.portalId}/${vm.id}`
          );
          vm.store = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.loading = false;
        }
      },
      async fetchManufReps() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/manuf-reps/${vm.portalId}`
          );
          resp.data.forEach((el) => {
            el.name = `${el.user_metadata.firstName} ${el.user_metadata.lastName}`;
          });
          vm.reps = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchManufRep() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/manuf-reps/${vm.portalId}/${vm.id}`
          );
          vm.selectedAssignee = resp.data.userId;
          vm.carrier = resp.data.carrier;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      UpdateAvatarURL(url) {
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
      async fetchAllOrders(bAppend = false) {
        const vm = this;
        // if (vm.bAppend && bAppend) {
        //   return;
        // }
        // vm.bAppend = bAppend;
        if (!bAppend) {
          vm.extraOptions.offset = 1;
          const wrapper = this.$refs.dataTable.$el.children[0];
          if (wrapper) {
            wrapper.scrollTop = 0;
          }
        } else {
          vm.extraOptions.offset++;
        }
        try {
          vm.isLoading = true;
          const resp = await vm.$http.post(
            '/garment/portal/' + parseInt(vm.portalId),
            {
              options: vm.options,
              extra: vm.extraOptions,
            }
          );

          const { total, garments, statuses, options, extra } = resp.data;
          vm.isLoading = false;
          vm.bAppend = false;

          if (
            !_.isEqual(options, vm.options) ||
            !_.isEqual(extra, vm.extraOptions)
          ) {
            return;
          }

          garments.forEach((item) => {
            item.showCustomerPreviewCard = false;
          });

          if (bAppend) {
            vm.orders.push(...garments);
            vm.garments.push(
              ...garments.map((garment) => {
                let obj = {};
                vm.updateGarment(obj, garment);
                return obj;
              })
            );
          } else {
            vm.orders = garments;
            vm.garments = garments.map((garment) => {
              let obj = {};
              vm.updateGarment(obj, garment);
              return obj;
            });
          }

          vm.total = total;
          vm.updateManufactureShowName();
          // vm.getCountsPerStatus(statuses);
        } catch (error) {
          console.log(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.bAppend = false;
      },
      updateGarment(obj, item) {
        obj.id = item.id;
        obj.order = item.order;
        obj.isExpired = item.isExpired;
        if (item.createdDate) {
          obj.created = new Date(item.createdDate);
        } else {
          obj.created = null;
        }
        obj.created_org = item.createdDate;
        obj.garmentId = item.id;
        obj.submittedUser = item.submittedUser;
        obj.status = item.statusWorkflow;
        let statusWorkflow = item.statusWorkflow.toUpperCase();
        if (statusWorkflow == 'SUBMITTED') {
          obj.statuses = this.orderStatuses[0];
        } else {
          obj.statuses = this.orderStatuses.find(
            (o) => o.name.toUpperCase() === item.statusWorkflow.toUpperCase()
          );
        }
        if (!obj.statuses) {
          obj.statuses = { ...invalidStatus };
        }
        obj.fabricName = item.fabric_source;
        obj.fabricSourceId = item.fabric_source_id;
        obj.fabricNumber = item.fabric_number;
        obj.fabricName2 = item.fabric_source2;
        obj.fabricSourceId2 = item.fabric_source_id2;
        obj.fabricNumber2 = item.fabric_number2;
        obj.firstFabricStatus = item.firstFabricStatus;
        obj.firstFabricSendDate = item.firstFabricSendDate;
        obj.secondFabricStatus = item.secondFabricStatus;
        obj.secondFabricSendDate = item.secondFabricSendDate;
        obj.fabric = { fabricImage: item.garmentImage };
        obj.garmentNumber = item.garmentNumber ? item.garmentNumber : '';
        obj.mfrRefNumber = item.mfrRefNumber;
        obj.customer_id = item.order.customer.id;
        if (item.expected_by) {
          obj.expectedBy = new Date(item.expected_by);
        } else {
          obj.expectedBy = null;
        }
        obj.estShippingDate = filters.normalDate1(item.estShippingDate);
        obj.shipToClient = item.shipToClient;
        obj.garmentType = item.form
          ? item.form.garmentType
            ? item.form.garmentType.name
            : item.form.compositeGarmentType.name
          : item.garmentTypeName;
        obj.customer =
          item.order.customer.firstName + ' ' + item.order.customer.lastName;

        obj.customerObj = item.order.customer;
        obj.storeUserId = item.order ? item.order.storeUserId : '';
        obj.createdBy = item.storeUserPicture;
        obj.createdByName =
          item.storeUserFirstName + ' ' + item.storeUserLastName;
        obj.garmentStatus = item.garmentStatus;
        obj.priority = item.priority;
        obj.productionStatus = item.productionStatus;
        obj.form = item.form;
        obj.status_date = item.status_date;
        obj.showName = item.showName;
        obj.storeUserFirstName = item.storeUserFirstName;
      },
      updateManufactureShowName() {
        this.orders.forEach((el) => {
          updateDisplayName(el, this.storeId);
        });
      },
      async handleChangeRep() {
        const vm = this;
        try {
          const resp = await vm.$http.post(
            `/m/portals/manuf-reps/${vm.portalId}/${vm.id}`,
            {
              userId: vm.selectedAssignee,
            }
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleChangeCarrier() {
        const vm = this;
        try {
          const resp = await vm.$http.post(
            `/m/portals/manuf-reps/${vm.portalId}/${vm.id}`,
            {
              carrier: vm.carrier,
            }
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturerPrefix() {
        const vm = this;
        try {
          const resp = await vm.$http.post(`/manufacturers/prefix/${vm.id}`, {
            manuIds: vm.portal.manufacturers.map((el) => el.id),
          });
          if (resp.data.length) {
            vm.prefix = resp.data[0].prefix;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        return null;
      },
      async updatePrefix() {
        const vm = this;
        try {
          const resp = await vm.$http.post(
            `/manufacturers/portal/prefix/${vm.portalId}/${vm.id}`,
            {
              prefix: vm.prefix,
            }
          );
          const obj = {
            message: 'Prefix is updated successfully',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        this.editPrefix = false;
      },
    },
  };
</script>

<style scoped lang="scss">
  .tags-input-root::v-deep {
    .tags-input-wrapper-default {
      background: none;
      padding: 0;
      border: none;
      border-radius: inherit;
      box-shadow: none;
    }
    .typeahead-badges {
      margin-bottom: 0;
      position: absolute;
      width: max-content;
      max-width: 500px;
      overflow: hidden;
      white-space: nowrap;
      margin-top: 0;
    }
    .tags-input-badge {
      position: relative;
      display: inline-block;
      padding: 4px 8px 5px;
      font-size: 0.82rem;
      font-weight: 400;
      border-radius: 5px;
      background: #ede7f0;
      color: #000;
      margin-bottom: 4px;
    }
    .tags-input-badge-selected-default {
      padding: 4px 20px 5px 8px;
    }
    .tags-input-badge-selected-default,
    .tags-input-typeahead-item-highlighted-default {
      background: #504156 !important; //purple 504156
      color: #fff;
      a {
        border-bottom: none;
      }
    }
    .tags-input-remove:before,
    .tags-input-remove:after {
      width: 10px;
      background: rgba(255, 255, 255, 0.6);
      margin-top: 0;
      height: 1px !important;
    }
    input[type='text'] {
      font-size: 0.875rem;
      padding-left: 6px;
      &::placeholder {
        color: rgb(179, 179, 179);
        transition: color 0.3s ease;
      }
      // &:hover:not(:focus) {
      //   &::placeholder {
      //     color: black;
      //   }
      // }
    }
  }
  .v-tabs::v-deep {
    .v-slide-group__wrapper {
      width: 100%;
      margin-right: auto;
      margin-left: auto;
    }
    .v-slide-group__content {
      margin-left: 36px !important;
    }
  }
  @media (min-width: 1904px) {
    .v-tabs::v-deep {
      .v-slide-group__wrapper {
        max-width: 1260px !important;
      }
    }
  }
  @media (min-width: 960px) {
    .v-tabs::v-deep .v-slide-group__wrapper {
      max-width: 1260px;
    }
  }
  .v-chip::v-deep.v-size--default {
    height: 30px;
  }
  .top-sep {
    border-color: rgba(0, 0, 0, 0.06);
  }
  .v-tabs-items {
    min-height: 580px;
  }
  .contact-card-height {
    min-height: 300px;
  }
  .hover-row:hover {
    background: {
      color: $hover-row-background-color;
    }
  }
  .hover-row i {
    display: none;
    top: -1px;
  }
  .hover-row a:hover i {
    display: inline;
  }
  .carrier-input {
    max-width: 300px;
  }
  .v-list.list-table::v-deep {
    .v-list-item {
      border-bottom: 1px solid rgba(0, 0, 0, 0.1);
      padding-left: 0;
      padding-right: 0;
      min-height: 44px;
    }
  }
</style>
