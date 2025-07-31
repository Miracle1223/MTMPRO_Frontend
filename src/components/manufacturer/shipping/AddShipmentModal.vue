<template>
  <v-dialog
    v-model="isOpen"
    persistent
    fullscreen
    transition="dialog-bottom-transition"
  >
    <v-card>
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="isOpen = false"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
      <v-stepper v-model="formStep" style="box-shadow: none" alt-labels>
        <v-stepper-header class="px-7">
          <v-stepper-step :complete="formStep > 1" step="1">
            <span class="stepper-caption">Select Account</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 2" step="2">
            <span class="stepper-caption">Add Garments</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 3" step="3">
            <span class="stepper-caption">Review and Track</span>
          </v-stepper-step>
        </v-stepper-header>
        <!-- <v-divider></v-divider> -->
        <v-stepper-items>
          <!-- Step 1 -->

          <v-stepper-content
            step="1"
            class="step-content"
            style="height: calc(100vh - 94px)"
          >
            <v-card
              outlined
              max-width="600"
              class="mt-6"
              style="margin: 0 auto"
            >
              <v-card-text class="pt-6">
                <!-- v-list -->
                <v-text-field
                  v-model="searchAccounts"
                  placeholder="Search Account"
                  autofocus
                  prepend-inner-icon="mdi-magnify"
                  outlined
                  hide-details
                  class="mb-4"
                ></v-text-field>
                <div
                  style="max-height: calc(100vh - 310px)"
                  class="scrollable custom-scroll mr-n5 pr-1"
                >
                  <v-list>
                    <v-list-item-group v-if="filteredStores.length > 0">
                      <v-list-item
                        v-for="store in sortedStores"
                        :key="store.id"
                        @click="selectStore(store)"
                        style="border-radius: 6px; overflow: hidden"
                        :disabled="!store.numberOfGarments"
                      >
                        <!--  :disabled="!item.numberOfGarments" -->
                        <v-list-item-content>
                          <v-list-item-title class="notranslate">
                            {{ store.name }}
                          </v-list-item-title>
                          <v-list-item-subtitle v-if="store.numberOfGarments">
                            {{ store.numberOfGarments }} garments in production
                          </v-list-item-subtitle>
                          <v-list-item-subtitle v-else>
                            No garments in production
                          </v-list-item-subtitle>
                        </v-list-item-content>
                      </v-list-item>
                    </v-list-item-group>
                    <v-list-item v-else>
                      <v-list-item-content>
                        <v-list-item-title>No Accounts</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </div>
              </v-card-text>
            </v-card>
            <!-- <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed large @click="cancel()">Cancel</v-btn>
              <v-btn
                color="primary"
                elevation="0"
                @click="goToSecondStep()"
                :disabled="!storeId"
                large
              >
                Next
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div> -->
          </v-stepper-content>

          <!-- STEP 2 -->

          <v-stepper-content step="2" style="height: calc(100vh - 94px)">
            <v-container style="max-width: 1600px">
              <v-card-text class="px-10">
                <v-row style="gap: 36px">
                  <!-- COL LEFT -->
                  <v-col>
                    <v-card-title class="px-0 pb-6">
                      <!-- <v-icon size="22" class="mr-2">mdi-layers-triple</v-icon
                      > -->
                      Available Garments
                      <v-icon
                        size="17"
                        color="grey lighten-1"
                        class="ml-3"
                        style="margin-bottom: -3px"
                      >
                        mdi-information-outline
                      </v-icon>
                    </v-card-title>
                    <!-- Filters -->
                    <div class="mb-4 d-flex flex-row align-center">
                      <v-text-field
                        placeholder="Search Garments"
                        v-model="search"
                        hide-details
                        prepend-inner-icon="mdi-magnify"
                        :style="
                          $vuetify.breakpoint.smAndUp
                            ? 'max-width:200px'
                            : 'min-width: 100%'
                        "
                        class="mr-4"
                        :class="{ 'mt-5': $vuetify.breakpoint.xsOnly }"
                        autoCorrect="off"
                        autoComplete="off"
                        outlined
                        dense
                      ></v-text-field>
                      <template v-if="hasShipFilter">
                        <v-autocomplete
                          outlined
                          dense
                          v-model="storeLocationId"
                          :items="storeLocations"
                          item-text="location"
                          item-value="id"
                          placeholder="Filter Location"
                          hide-details
                          style="max-width: 200px"
                          prepend-inner-icon="mdi-map-marker-outline"
                          clearable
                        >
                          <template v-slot:item="{ item, on, attrs }">
                            <v-list-item
                              v-bind="attrs"
                              v-on="on"
                              class="flex-wrap"
                              style="display: block; padding: 0"
                              v-if="item.id === -1"
                            >
                              <v-list-item-title style="padding: 10px 16px">
                                {{ item.location }}
                              </v-list-item-title>
                              <v-divider class="mt-n1" />
                            </v-list-item>
                            <v-list-item
                              v-bind="attrs"
                              v-on="on"
                              class="flex-wrap"
                              v-else
                            >
                              <v-list-item-title>
                                {{ item.location }} ({{
                                  getCountForLocation(item)
                                }})
                              </v-list-item-title>
                            </v-list-item>
                          </template>
                        </v-autocomplete>
                      </template>
                    </div>
                    <!-- Available Garments Table -->
                    <v-card flat>
                      <v-data-table
                        fixed-header
                        :items="filteredGarments"
                        :items-per-page="-1"
                        mobile-breakpoint="200"
                        hide-default-footer
                        class="shipment-table custom-scroll"
                        disable-pagination
                        :headers="header"
                        :search="search"
                        :item-class="itemRowBackground"
                        flat
                        @click:row="(item) => handleClickAdd(item)"
                        sort-by="garmentNumber"
                      >
                        <template v-slot:[`item.action`]="{ item }">
                          <v-btn
                            x-small
                            icon
                            depressed
                            class="grey lighten-4"
                            @click="(e) => handleClickAdd1(e, item)"
                          >
                            <!-- :disabled="!isSelectable(item)" -->
                            <v-icon v-if="item.selected" size="16">
                              mdi-minus
                            </v-icon>
                            <v-icon v-else size="16">mdi-plus</v-icon>
                          </v-btn>
                        </template>
                        <template v-slot:[`item.created`]="{ item }">
                          <date-span :date="item.created" />
                        </template>
                        <template v-slot:[`item.store`]="{ item }">
                          {{ storeName(item) }}
                        </template>
                        <template v-slot:[`item.customer`]="{ item }">
                          {{ item.customer }}
                        </template>
                        <template v-slot:[`item.priority`]="{ item }">
                          <span class="text-capitalize">
                            {{ item.priority }}
                          </span>
                        </template>
                        <template v-slot:[`item.fabric`]="{ item }">
                          <div class="d-flex flex-column">
                            <!-- <div>{{ item.fabricName }}</div> -->
                            <div v-if="item.fabricNumber">
                              {{ item.fabricNumber }}
                            </div>
                            <!-- <div class="ml-auto">
                                <fabric-order-status
                                  isPOEnabled
                                  :fabricStatus="item.firstFabricStatus"
                                  :sendDate="item.firstFabricSendDate"
                                />
                              </div> -->
                            <!-- <div>{{ item.fabricName2 }}</div> -->
                            <div v-if="item.fabricNumber2">
                              {{ item.fabricNumber2 }}
                            </div>
                            <!-- <div class="ml-auto">
                                <fabric-order-status
                                  isPOEnabled
                                  :fabricStatus="item.secondFabricStatus"
                                  :sendDate="item.secondFabricSendDate"
                                />
                              </div> -->
                          </div>
                        </template>
                        <template v-slot:[`item.priorityCol`]="{ item }">
                          <v-icon v-if="item.priority === 'rush'" color="error">
                            mdi-timer
                          </v-icon>
                        </template>
                      </v-data-table>
                    </v-card>
                  </v-col>
                  <!-- COL RIGHT -->
                  <v-col>
                    <v-card min-height="400" elevation="6">
                      <!--                 style="margin-top: 56px" -->
                      <div class="d-flex flex-row secondary">
                        <v-card-title class="white--text">
                          <!-- <v-icon size="26" class="mr-3" color="white"
                            >mdi-package-variant</v-icon
                          > -->
                          Shipment
                        </v-card-title>
                      </div>
                      <!-- <v-card-subtitle
                        class="grey--text grey--lighten-3 pl-16 mt-n6"
                        >{{ addedGarments.length }} garments</v-card-subtitle
                      > -->
                      <template v-if="addedGarments.length">
                        <v-card-text class="pt-4" style="font-size: 1rem">
                          {{ addedGarments.length }} garments
                        </v-card-text>
                        <!-- Shipment Table -->
                        <v-data-table
                          :items="addedGarments"
                          :items-per-page="-1"
                          mobile-breakpoint="200"
                          fixed-header
                          hide-default-footer
                          class="shipment-table custom-scroll"
                          disable-pagination
                          :headers="header"
                          flat
                          @click:row="(item) => handleClickRemove(item)"
                          no-data-text="Add garments to create this shipment"
                        >
                          <template v-slot:[`item.action`]="{ item }">
                            <v-btn
                              x-small
                              icon
                              depressed
                              class="grey lighten-4 ml-2 mr-2"
                              @click="handleClickRemove(item)"
                            >
                              <v-icon size="16">mdi-minus</v-icon>
                            </v-btn>
                          </template>
                          <template v-slot:[`item.created`]="{ item }">
                            <date-span :date="item.created" />
                          </template>
                          <template v-slot:[`item.store`]="{ item }">
                            {{ storeName(item) }}
                          </template>
                          <template v-slot:[`item.customer`]="{ item }">
                            {{ item.customer }}
                          </template>
                          <template v-slot:[`item.priority`]="{ item }">
                            <span class="text-capitalize">
                              {{ item.priority }}
                            </span>
                          </template>
                          <template v-slot:[`item.fabric`]="{ item }">
                            <div class="d-flex flex-column">
                              <div class="d-flex align-center">
                                <div>{{ item.fabricName }}</div>
                                <div v-if="item.fabricNumber">
                                  &nbsp;{{ item.fabricNumber }}
                                </div>
                                <div class="ml-auto">
                                  <fabric-order-status
                                    isPOEnabled
                                    :fabricStatus="item.firstFabricStatus"
                                    :sendDate="item.firstFabricSendDate"
                                  />
                                </div>
                              </div>
                              <div class="d-flex align-center">
                                <div>{{ item.fabricName2 }}</div>
                                <div v-if="item.fabricNumber2">
                                  &nbsp;{{ item.fabricNumber2 }}
                                </div>
                                <div class="ml-auto">
                                  <fabric-order-status
                                    isPOEnabled
                                    :fabricStatus="item.secondFabricStatus"
                                    :sendDate="item.secondFabricSendDate"
                                  />
                                </div>
                              </div>
                            </div>
                          </template>
                          <template v-slot:[`item.priorityCol`]="{ item }">
                            <v-icon
                              v-if="item.priority === 'rush'"
                              color="error"
                            >
                              mdi-timer
                            </v-icon>
                          </template>
                        </v-data-table>
                      </template>
                      <template v-else>
                        <v-card-text class="pt-6">
                          Add garment to begin this shipment
                        </v-card-text>
                        <div class="table-placeholder"></div>
                      </template>
                    </v-card>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-container>
            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed @click="formStep = 1" large>
                <v-icon left>mdi-chevron-left</v-icon>
                Back
              </v-btn>
              <v-btn
                elevation="0"
                color="primary"
                :disabled="!addedGarments.length"
                @click="goToThirdStep()"
                large
              >
                Next
                <v-icon right>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-stepper-content>

          <!-- STEP 3 -->
          <v-stepper-content step="3" style="height: calc(100vh - 94px)">
            <v-card
              outlined
              max-width="600"
              class="mt-6"
              style="margin: 0 auto"
            >
              <v-card-text class="pt-8 pb-10 px-8">
                <div>
                  <v-scroll-y-reverse-transition mode="out-in">
                    <div
                      v-if="carrier"
                      class="mb-6"
                      :key="getCarrierAvatar(carrier)"
                    >
                      <v-avatar
                        tile
                        size="120"
                        style="border-radius: 8px !important; overflow: hidden"
                      >
                        <img :src="getCarrierAvatar(carrier)" />
                      </v-avatar>
                    </div>
                  </v-scroll-y-reverse-transition>
                  <v-autocomplete
                    v-model="carrier"
                    :items="carriers"
                    outlined
                    hide-details
                    label="Carrier"
                    return-object
                    :menu-props="{ closeOnContentClick: true }"
                  >
                    <template v-slot:item="{ item }">
                      <v-list-item
                        @click="selectCarrier(item)"
                        selectable
                        class="notranslate"
                      >
                        <v-list-item-icon class="my-1">
                          <v-avatar tile size="30">
                            <img :src="getCarrierAvatar(item)" />
                          </v-avatar>
                        </v-list-item-icon>
                        <v-list-item-content>
                          <v-list-item-title>{{ item }}</v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </template>
                    <!-- Customization for the selected item -->
                    <!-- <template v-slot:selection="{ item }">
                      <v-list-item>
                        <v-list-item-icon class="ml-n2 my-1 mr-3">
                          <v-avatar tile size="32" style="margin-top: 4px">
                            <img :src="getCarrierAvatar(item)" />
                          </v-avatar>
                        </v-list-item-icon>
                        <v-list-item-content>
                          <v-list-item-title>{{ item }}</v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </template> -->
                  </v-autocomplete>
                  <div
                    v-if="carrier && defaultCarrier == carrier"
                    class="mt-2 d-flex flex-row align-center"
                  >
                    <v-icon size="20" class="mr-1" color="success lighten-1">
                      mdi-check
                    </v-icon>
                    This is the default carrier for
                    <span class="notranslate">{{ currentStoreName }}</span>
                  </div>
                  <v-checkbox
                    v-else-if="carrier && defaultCarrier !== carrier"
                    v-model="isDefault"
                    color="primary"
                    :label="`Update the default carrier for ${currentStoreName}`"
                    hide-details
                    class="mt-3 pt-0"
                  ></v-checkbox>
                </div>
                <v-text-field
                  class="mt-10 pt-0"
                  v-model="trackingNumber"
                  outlined
                  label="Tracking Number"
                  hide-details
                  autofocus
                ></v-text-field>
              </v-card-text>
            </v-card>

            <div
              class="d-flex justify-space-between"
              style="position: absolute; bottom: 20px; left: 24px; right: 24px"
            >
              <v-btn depressed @click="formStep = 2" large>
                <v-icon left>mdi-chevron-left</v-icon>
                Back
              </v-btn>
              <v-btn
                elevation="0"
                color="primary"
                @click="createShipment"
                :disabled="!carrier"
                large
              >
                Create Shipment
              </v-btn>
            </div>
          </v-stepper-content>
        </v-stepper-items>
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { Carriers } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    garmentStatuses,
    importantStatuses,
    orderStatuses,
    invalidStatus,
  } from '@/utils/statusUtils';
  import FabricOrderStatus from '@/components/store/garments/FabricOrderStatus.vue';

  export default {
    components: {
      FabricOrderStatus,
    },
    data() {
      return {
        searchAccounts: '',
        orderStatuses,
        garmentStatuses,
        importantStatuses,
        isOpen: false,
        formStep: 1,
        stores: [],
        garments: [],
        garmentData: [],
        carriers: Carriers,
        isDefault: false,
        carrier: '',
        defaultCarrier: '',
        trackingNumber: '',
        search: '',
        storeId: null,
        storeLocationId: null,
        header: [
          { text: '', value: 'action', width: 40, sortable: false },
          // { text: "Submitted", value: "created", width: 60 },
          {
            text: 'Customer',
            value: 'customer',
            cellClass: 'customer-name notranslate',

            // width: "180px",
          },
          { text: 'Type', value: 'garmentType' },
          // { text: "Manf", value: "manf" },
          {
            text: 'Garment #',
            value: 'garmentNumber',
            cellClass: 'notranslate',
          },
          {
            text: 'Mfr Ref #',
            value: 'mfrRef',
            cellClass: 'notranslate',
          },
          {
            text: 'Fabric #',
            value: 'fabric',
            sortable: false,
            cellClass: 'notranslate',
          },
          { value: 'priorityCol', width: '1%', sortable: false },
        ],
        carrierAvatars: {
          UPS: '/carriers/ups.webp',
          FedEx: '/carriers/fedex.webp',
          DHL: '/carriers/dhl.webp',
          'SF Express': '/carriers/sf.webp',
        },
      };
    },
    filters,
    computed: {
      ...mapGetters(['portalId']),
      filteredStores() {
        return this.stores.filter(
          (store) =>
            !store.hidden &&
            store.name.toLowerCase().includes(this.searchAccounts.toLowerCase())
        );
      },
      sortedStores() {
        // Sort the filtered stores alphabetically by name
        return this.filteredStores
          .slice()
          .sort((a, b) => a.name.localeCompare(b.name));
      },
      hasShipFilter() {
        if (!this.storeId) {
          return false;
        }
        const store = this.stores.find((el) => el.id === this.storeId);
        if (!store || !store.isMultiStoreEnabled || !store.locations.length) {
          return false;
        }
        return true;
      },
      storeLocations() {
        if (!this.storeId) {
          return [];
        }
        const store = this.stores.find((el) => el.id === this.storeId);
        return store.locations;
      },
      storeGarments() {
        if (!this.storeId) {
          return [];
        }
        return this.garments.filter((el) => el.order.store.id === this.storeId);
      },
      filteredGarments() {
        let arr = [];
        if (!this.storeLocationId || this.storeLocationId == -1) {
          arr = [...this.garmentData];
        } else {
          arr = this.garmentData.filter((el) => {
            if (el.storeLocation) {
              return el.storeLocation.id === this.storeLocationId;
            } else {
              return false;
            }
          });
        }
        return arr;
      },

      addedGarments() {
        return this.garmentData.filter((el) => el.selected);
      },
      currentStoreName() {
        if (!this.storeId) {
          return '';
        }
        const store = this.stores.find((el) => el.id == this.storeId);
        if (!store) {
          return '';
        }
        return store.name;
      },
      curLocationId() {
        const garment = this.garmentData.find((el) => el.selected);
        if (garment) {
          return garment.storeLocation ? garment.storeLocation.id : null;
        }
        return null;
      },
    },
    methods: {
      selectCarrier(selectedItem) {
        // Set the selected item to the v-model
        this.carrier = selectedItem;
      },
      getCarrierAvatar(carrier) {
        return this.carrierAvatars[carrier] || ''; // Return the avatar URL for the selected carrier
      },
      extractGarmentNumber(fullGarmentNumber) {
        const arr = fullGarmentNumber.split('-');
        if (arr.length < 3) {
          return fullGarmentNumber;
        }
        return arr.slice(1).join('-');
      },
      selectStore(store) {
        this.storeId = store.id;
        this.goToSecondStep();
      },
      async open() {
        this.isOpen = true;
        this.init();
        await this.fetchAccounts();
        await this.fetchAccountsShippingInfo();
      },
      init() {
        this.formStep = 1;
        this.storeId = null;
        this.storeLocationId = -1;
        this.stores = [];
        this.garments = [];
        this.garmentData = [];
        this.carrier = '';
        this.trackingNumber = '';
      },
      initForSecondStep() {
        this.storeLocationId = -1;
        this.carrier = '';
        this.trackingNumber = '';
      },
      cancel() {
        this.isOpen = false;
      },
      async goToSecondStep() {
        if (!this.storeGarments.length) {
          return;
        }
        this.formStep = 2;

        this.fetchGarmentData();
      },
      storeName(garment) {
        return garment.order && garment.order.store && garment.order.store.name;
      },
      async fetchGarmentData() {
        const vm = this;

        try {
          const garmentIds = vm.storeGarments.map((el) => el.id);
          const resp = await vm.$http.get(
            `/m/portals/garment-data?garmentIds=${garmentIds.join(',')}`
          );
          vm.garmentData = vm.getModifiedItems(
            resp.data.map((garment) => {
              const obj = {};
              vm.updateGarment(obj, garment);
              return obj;
            })
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
        obj.isStockFabric = item.isStockFabric;
        obj.fabricName2 = item.fabric_source2;
        obj.fabricSourceId2 = item.fabric_source_id2;
        obj.fabricNumber2 = item.fabric_number2;
        obj.isStockFabric2 = item.isStockFabric2;
        obj.firstFabricStatus = item.firstFabricStatus;
        obj.firstFabricSendDate = item.firstFabricSendDate;
        obj.secondFabricStatus = item.secondFabricStatus;
        obj.secondFabricSendDate = item.secondFabricSendDate;
        obj.fabric = { fabricImage: item.garmentImage };
        obj.garmentNumber = item.garmentNumber ? item.garmentNumber : '';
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
        obj.customer = item.order.customer.lastName;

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
        obj.mfrRef = item.mfrRef;
        obj.storeLocation = item.order.storeLocation;
        obj.selected = false;
      },
      goToThirdStep() {
        this.formStep = 3;
        this.isDefault = false;
        this.fetchManufRep();
      },
      goToFourthStep() {
        this.formStep = 4;
        if (this.isDefault) {
          this.handleChangeRep();
        }
      },
      async createShipment() {
        const vm = this;
        try {
          const payload = {
            storeId: vm.storeId,
            portalId: vm.portalId,
            storeLocationId: vm.curLocationId,
            garmentIds: vm.addedGarments.map((el) => el.id).join(','),
            carrier: vm.carrier,
            trackingNumber: vm.trackingNumber,
            createdBy: vm.$auth.user.picture,
          };
          await vm.$http.post('/m/portals/shipment', payload);
          const obj = {
            message: 'Shipment created',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.cancel();
          vm.$emit('created');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchAccounts() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/m/portals/accounts/${vm.portalId}`);
          for (const store of resp.data) {
            store.numberOfGarments = 0;
          }
          vm.stores = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchAccountsShippingInfo() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/accounts/shipping-info/${vm.portalId}`
          );
          vm.garments = resp.data;
          for (const store of vm.stores) {
            store.numberOfGarments = vm.garments.reduce(
              (count, el) => count + (el.order.store.id === store.id),
              0
            );
          }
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
            `/m/portals/manuf-reps/${vm.portalId}/${vm.storeId}`
          );
          vm.defaultCarrier = resp.data.carrier;
          if (vm.defaultCarrier) {
            vm.carrier = vm.defaultCarrier;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleChangeRep() {
        const vm = this;
        try {
          await vm.$http.post(
            `/m/portals/manuf-reps/${vm.portalId}/${vm.storeId}`,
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
      handleClickAdd1(e, item) {
        e.stopPropagation();
        item.selected = !item.selected;
      },
      handleClickAdd(item) {
        item.selected = !item.selected;
      },
      handleClickRemove(item) {
        item.selected = false;
      },
      getCountForLocation(location) {
        return this.garmentData.reduce((count, el) => {
          return (
            count + (el.storeLocation && el.storeLocation.id === location.id)
          );
        }, 0);
      },
      itemRowBackground(item) {
        return item.selected ? 'grey--text text--lighten-1' : '';
      },
      isSelectable(item) {
        if (!this.curLocationId && !this.addedGarments.length) {
          return true;
        }
        const storeLocationId = item.storeLocation
          ? item.storeLocation.id
          : null;
        if (storeLocationId === this.curLocationId) {
          return true;
        }
        return false;
      },
      getModifiedItems(garments) {
        // Create a copy of the items array and modify the garmentNumber property
        return garments.map((item) => ({
          ...item,
          garmentNumber: this.extractGarmentNumber(item.garmentNumber),
        }));
      },
    },
    watch: {
      storeLocationId() {
        this.garmentData.forEach((el) => {
          el.selected = false;
        });
      },
    },
  };
</script>
<style lang="scss" scoped>
  .v-dialog__content::v-deep .scroll-bar {
    overflow-y: scroll !important;
  }

  $table-height: calc(100vh - 344px) !important;
  .shipment-table::v-deep {
    .v-data-table__wrapper {
      // min-height: 200px;
      height: $table-height;
      // max-height: calc(100vh - 336px) !important;
    }
    tr {
      cursor: pointer;
    }
  }
  .table-placeholder {
    height: $table-height;
  }

  .v-data-table::v-deep .v-data-table__empty-wrapper > td {
    padding-left: 26px !important;
  }

  // .v-input::v-deep {
  //   .v-input__prepend-inner {
  //     padding-right: 8px;
  //   }
  //   input {
  //     font-size: 1.2rem !important;
  //     padding: 8px 0 14px;
  //   }
  //   .v-icon {
  //     font-size: 23px;
  //     margin-bottom: 2px;
  //   }
  // }
  .v-stepper::v-deep {
    .v-stepper__label {
      margin-top: -4px;
    }
    .v-stepper__content {
      padding: 0;
      min-height: 600px;
    }
  }
  .v-stepper__header {
    box-shadow: none;
  }

  .stepper-caption {
    font-size: 0.9rem;
    text-align: center;
    display: block;
  }
  ::v-deep .v-stepper__content,
  .v-overlay {
    transition: none !important;
  }
</style>
