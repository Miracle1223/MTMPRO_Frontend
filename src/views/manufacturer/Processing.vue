<template>
  <div>
    <v-container class="px-0 pb-0" style="max-width: 1600px">
      <v-card flat>
        <v-card-text class="pt-0 pb-3">
          <div
            class="pt-2 d-flex align-center"
            style="z-index: 3; position: relative"
          >
            <!-- Search -->
            <div class="d-flex">
              <v-text-field
                class="mr-10"
                outlined
                placeholder="Search"
                prepend-inner-icon="mdi-magnify"
                v-model="search"
                hide-details
                dense
                clearable
                style="max-width: 250px"
              ></v-text-field>
            </div>

            <!-- Show # of garments selected -->
            <div class="d-flex mr-3 grey--text">
              {{ selectedGarments.length }} garments selected
            </div>
            <div>
              <v-menu offset-y open-on-hover transition="slide-y-transition">
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn
                    v-on="onMenu"
                    depressed
                    color="primary"
                    :disabled="!selectedGarments.length"
                  >
                    <v-icon size="16" class="ml-n1 pr-1">mdi-menu-down</v-icon>
                    Update
                  </v-btn>
                  <v-btn
                    v-show="selectedGarments.length"
                    depressed
                    class="ml-3 primary--text"
                    :disabled="!selectedGarments.length"
                    @click="selectedGarments = []"
                  >
                    <v-icon size="16" class="ml-n1 pr-1">mdi-close</v-icon>
                    Clear Selection
                  </v-btn>
                </template>
                <v-card>
                  <v-list dense class="py-0">
                    <v-list-item
                      @click="updateStatus()"
                      :disabled="selectedTab === 'Shipped'"
                    >
                      <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1">
                          mdi-progress-clock
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Status</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Need-by date -->
                    <!-- <v-list-item @click="openDatePickerModal1()">
                      <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1"
                          >mdi-calendar-alert</v-icon
                        >
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title> Need-By Date </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item> -->
                    <!-- Garment Number -->
                    <v-list-item @click="openEditMfrRefNumber()">
                      <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1">
                          mdi-pound
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Mfr Reference #</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Est shipping date -->
                    <v-list-item @click="openUpdateEstShipDateModal()">
                      <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1">
                          mdi-airplane-clock
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Est. Ship Date</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Ship to Client -->
                    <!-- <v-list-item @click="openShipToClientModal()">
                      <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1"
                          >mdi-truck</v-icon
                        >
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title> Ship to Client </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item> -->
                    <!-- <v-list-item @click="openRushStatusModal()">
                      <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1"
                          >mdi-timer-alert</v-icon
                        >
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title> Rush Status </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <v-list-item @click="openLockModal()">
                      <v-list-item-icon class="mr-2">
                        <v-icon size="16" color="grey darken-1"
                          >mdi-lock</v-icon
                        >
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title> Lock Selected </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item> -->
                  </v-list>
                </v-card>
              </v-menu>
            </div>
            <div>
              <v-autocomplete
                label="Retailer"
                :items="retailers"
                item-text="name"
                item-value="id"
                v-model="retailer"
                style="width: 250px"
                class="ml-10"
                outlined
                dense
                clearable
                hide-details
                prepend-inner-icon="mdi-store"
                @click:clear="handleClearRetailer"
                ref="retailerAutocomplete"
              >
                <template v-slot:item="data">
                  <v-list-item v-bind="data.attrs" v-on="data.on">
                    <v-list-item-content>
                      <v-list-item-title class="notranslate">
                        {{ data.item.name }}
                      </v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>
                </template>
                <template v-slot:no-data>
                  <v-list-item>
                    <v-list-item-title>No Manufacturers</v-list-item-title>
                  </v-list-item>
                </template>
              </v-autocomplete>
            </div>
            <div class="d-flex ml-auto flex-row">
              <v-btn
                @click="$refs.addShipmentModal.open()"
                elevation="1"
                class="mr-2"
              >
                <v-icon size="17" left>mdi-package-variant-closed-plus</v-icon>
                Create Shipment
              </v-btn>
              <v-menu
                offset-y
                left
                transition="slide-y-transition"
                :close-on-content-click="false"
                eager
              >
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn elevation="1" v-on="onMenu">
                    <v-icon size="17" left>mdi-menu-down</v-icon>
                    Options
                  </v-btn>
                </template>
                <v-card flat class="pl-4 pr-6">
                  <div class="d-flex flex-column">
                    <v-switch
                      v-model="isOnlyViewMyOrders"
                      label="View only my accounts"
                      inset
                      dense
                      color="primary darken-1"
                      hide-details
                      class="mb-2"
                    ></v-switch>
                    <v-switch
                      v-model="isDownloadOnReceived"
                      @change="updateDownloadInReceivedOption"
                      label="Download on received"
                      inset
                      dense
                      color="primary darken-1"
                      class="mt-0"
                    ></v-switch>
                  </div>
                </v-card>
              </v-menu>
            </div>
          </div>
        </v-card-text>
        <!-- Div for horizontal status chips -->
        <div class="d-flex">
          <v-tabs>
            <!-- <v-tab @click="selectedTab = ''">
                All {{ selectedTab ? total : "" }}
              </v-tab> -->
            <v-tab
              v-for="(status, i) in filteredTabs"
              :key="i"
              @click="handleClickStatus(status)"
              :class="{ active: selected.includes(status) }"
              :disabled="getNumberOfGarments(status) === 0"
            >
              <!-- :ripple="{ style: 'red--text' }" -->

              <div
                class="garment-count"
                :style="
                  'background:' +
                  (getNumberOfGarments(status) === 0 ? '#f2f2f2' : status.color)
                "
              >
                <v-scroll-y-transition mode="out-in">
                  <div :key="getNumberOfGarments(status)">
                    {{ getNumberOfGarments(status) }}
                  </div>
                </v-scroll-y-transition>
              </div>

              {{ status.name }}
              <div
                v-if="selectedTab == status.name"
                :style="'background-color:' + status.color"
                class="tab-bg-color"
              ></div>
            </v-tab>
          </v-tabs>
        </div>
        <v-card-text class="pa-0">
          <v-data-table
            ref="dataTable"
            mobile-breakpoint="200"
            fixed-header
            hide-default-footer
            :height="tableResponsiveHeight"
            v-model="selectedGarments"
            class="status-check custom-scroll"
            loading-text="Loading garments..."
            disable-pagination
            show-select
            :headers="filteredHeaders"
            :items="filteredGarments"
            :search="search"
            :options.sync="options"
            :server-items-length="total"
            :loading="isLoading"
            flat
            no-data-text="No Data"
            :item-class="itemRowBackground"
          >
            <!-- :custom-sort="customSort"            
                 :items-per-page="25"
                 :footer-props="{
                    'items-per-page-text': 'Garments per page',
                    'items-per-page-options': [25, 50, 100, -1],
                  }" -->
            <template v-slot:expanded-item="{ headers, item }">
              <td :colspan="headers.length">More info about {{ item.name }}</td>
            </template>

            <!-- table select checkbox -->
            <template
              v-slot:item.data-table-select="{
                on,
                props,
                select,
                isSelected,
                item,
              }"
            >
              <v-simple-checkbox
                v-ripple
                v-bind="props"
                v-on="on"
                v-model="isSelected"
                @click="
                  select(isSelected);
                  orderGarmentsSelected = false;
                "
                @mousedown="press(item, isSelected)"
                @mouseup="release()"
                @mouseout="blur"
                @touchstart="press(item, isSelected)"
                @touchend="release(true)"
                @contextmenu.prevent=""
                :class="
                  longPressed &&
                  curGarment &&
                  curGarment.order.id == item.order.id
                    ? 'indet-checkbox'
                    : ''
                "
                :indeterminate="
                  longPressed &&
                  curGarment &&
                  curGarment.order.id == item.order.id
                "
                indeterminate-icon="mdi-checkbox-marked"
                color="primary"
              ></v-simple-checkbox>
            </template>
            <template v-slot:[`item.created`]="{ item }">
              <date-span :date="item.created" class="date-span" />
            </template>
            <template v-slot:[`item.store`]="{ item }">
              {{ storeName(item) }}
            </template>
            <template v-slot:[`item.customer`]="{ item }">
              {{ item.customer }}
            </template>
            <template v-slot:[`item.mfrRef`]="{ item }">
              <EditTableCellText
                :item="item"
                @updated="updateGarmentMfrRef"
                keyName="mfrRef"
                activeKeyName="editMfrRefActive"
              />
            </template>
            <template v-slot:[`item.estShippingDate`]="{ item }">
              <EditTableCellDate
                :item="item"
                @updated="updateGarmentEstShippingDate"
                keyName="estShippingDate"
                activeKeyName="editEstShippingDateRefActive"
              />
            </template>
            <template v-slot:[`item.priority`]="{ item }">
              <span class="text-capitalize">{{ item.priority }}</span>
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
            <template v-slot:[`item.status`]="{ item }">
              <!-- Current Status Chip -->
              <div class="d-flex align-center">
                <v-chip
                  class="px-2"
                  dark
                  small
                  label
                  :color="item.statuses.color"
                >
                  {{ item.statuses.name }}
                </v-chip>
              </div>
            </template>
            <template v-slot:[`item.moveStatus`]="{ item }">
              <!-- Move to Next Status Button -->
              <NextStatusButton
                :item="item"
                @update-status="updateGarmentStatus"
              />
            </template>
            <template v-slot:[`item.priorityCol`]="{ item }">
              <v-icon v-if="item.priority === 'rush'" color="error">
                mdi-timer
              </v-icon>
            </template>

            <template v-slot:[`item.expectedBy`]="{ item }">
              <date-span :date="item.expectedBy" />
            </template>
            <template v-slot:[`item.statusDate`]="{ item }">
              <div v-if="item.isExpired" class="expired-day">
                {{ diffDate(item.status_date) }}
              </div>
              <div v-else>{{ diffDate(item.status_date) }}</div>
            </template>
            <!-- Actions -->
            <template v-slot:[`item.action`]="{ item }">
              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-btn icon @click="downloadPdf(item, false)" v-on="on">
                    <v-icon size="19">mdi-tray-arrow-down</v-icon>
                  </v-btn>
                </template>
                <span>Download</span>
              </v-tooltip>
              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-btn icon @click="downloadExcel(item, false)" v-on="on">
                    <v-icon size="19">mdi-file-excel-outline</v-icon>
                  </v-btn>
                </template>
                <span>Download Excel</span>
              </v-tooltip>
              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-btn icon @click="viewForm(item)" v-on="on">
                    <v-icon size="19">mdi-file-eye-outline</v-icon>
                  </v-btn>
                </template>
                <span>Preview</span>
              </v-tooltip>
              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-btn
                    icon
                    @click="downloadPdf(item, true)"
                    v-on="on"
                    :disabled="!item.hasMeasurementImage"
                  >
                    <v-icon size="19">mdi-camera-outline</v-icon>
                  </v-btn>
                </template>
                <span>Download Photos</span>
              </v-tooltip>

              <!-- Udpate Status  -->

              <v-menu
                offset-y
                eager
                transition="slide-y-transition"
                @input="(v) => handleMenuOpen(v, item.id)"
              >
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn icon v-on="onMenu" :disabled="isShippedGarment(item)">
                    <v-icon size="19">mdi-progress-clock</v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <GarmentStatusList
                    :ref="'garmentStatusList' + item.id"
                    :garmentId="item.garmentId"
                    :curGarmentStatus="item.status"
                    :statuses="orderStatuses"
                    :manuPortal="true"
                    isManufacturer
                    @fetch-data="fetchGarment(item.garmentId)"
                    @prompt-cancelled="handleCancelGarment(item)"
                    @prompt="
                      garment = item;
                      curGarmentStatusList =
                        $refs['garmentStatusList' + item.id];
                      curGarmentStatusList.selectUpdateStatus();
                    "
                  />
                </v-card>
              </v-menu>
              <!-- ... menu -->
              <v-menu
                offset-x
                left
                transition="slide-x-reverse-transition"
                nudge-top="4"
              >
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn icon v-on="onMenu">
                    <v-icon size="20">mdi-dots-vertical</v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-list dense class="py-0">
                    <v-list-item
                      @click="
                        $refs.garmentStatusTimeline.open(
                          item.garmentId,
                          item.submittedUser,
                          item.createdBy,
                          item.garmentType,
                          item.fabric.fabricImage,
                          item.garmentNumber,
                          item.form &&
                            item.form.manufacturer &&
                            item.form.manufacturer.showName,
                          item.garmentStatus
                        )
                      "
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-history</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Garment History</v-list-item-title>
                    </v-list-item>
                    <v-list-item @click="downloadPdf(item, true)">
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-tray-arrow-down</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>
                        Download PDF (only customers)
                      </v-list-item-title>
                    </v-list-item>
                  </v-list>
                </v-card>
              </v-menu>
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>
      <DialogUpdateStatus
        ref="dialogUpdateStatus"
        :selectedGarments="selectedGarments"
        @update-garments="updateSelected($event)"
      />
      <DialogUpdateMfrRef
        ref="dialogUpdateMfrRef"
        :selectedGarments="selectedGarments"
        @update-garments="updateSelected"
      />
      <DialogUpdateEstShipDate
        ref="dialogUpdateEstShipDate"
        :selectedGarments="selectedGarments"
        @update-garments="updateSelected"
      />
      <DialogLookup
        ref="dialogLookup"
        @lookup="lookup"
        :selectedCount="selectedCount"
        :totalCount="totalCount"
      />
      <GarmentStatusTimelineForManufacturer
        ref="garmentStatusTimeline"
        @fetch-data="fetchGarment"
      />
      <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
      <!-- full screen dialog for Review And Lock -->
      <review-and-lock
        :loading="loadingRLModal"
        :garment="garment"
        :fields="fields"
        :gtfsData="gtfsData"
        :order="order"
        :viewReport="viewReport"
        :fabric="fabric"
        :fabric2="fabric2"
        :fabric3="fabric3"
        :fabricSources="fabricSourcesForGarment"
        @done="handleReviewAndLock"
        @closeDownloadModal="closeDownloadModal"
        ref="reviewAndLock"
        @modalhide="$emit('softreset')"
        hide-download-button
      />
      <dialog-alert-confirm-cancelled
        ref="cancelModal"
        @continue="cancelGarment"
      />
    </v-container>
    <AddShipmentModal ref="addShipmentModal" @created="fetchAllOrders" />
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import _ from 'lodash';
  import { updateDisplayName, LONG_TAP_TIMEOUT } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import {
    orderStatuses,
    invalidStatus,
    convertOrderStatus,
  } from '@/utils/statusUtils';
  import GarmentStatusTimelineForManufacturer from '@/components/manufacturer/status/GarmentStatusTimelineForManufacturer';
  import DialogAlertConfirmCancelled from '@/components/manufacturer/status/DialogAlertConfirmCancelled';
  import GarmentStatusList from '@/components/store/status/GarmentStatusList';
  import DialogUpdateStatus from '@/components/manufacturer/processing/UpdateStatusModal';
  import DialogUpdateMfrRef from '@/components/manufacturer/processing/UpdateMfrRefModal';
  import DialogUpdateEstShipDate from '@/components/manufacturer/processing/UpdateEstShipDateModal';
  import ReviewAndLock from '@/components/store/review-and-lock/ReviewAndLock';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import DialogLookup from '@/components/store/garments/DialogLookup';
  import FabricOrderStatus from '@/components/store/garments/FabricOrderStatus';
  import mixin from '@/utils/mixin';
  import checkApp from '@/utils/checkApp';
  import EditTableCellText from '@/components/editable/EditTableCellText.vue';
  import EditTableCellDate from '@/components/editable/EditTableCellDate.vue';
  import NextStatusButton from '@/components/manufacturer/processing/NextStatusButton.vue';
  import AddShipmentModal from '@/components/manufacturer/shipping/AddShipmentModal.vue';
  import { ExcelGenerator } from '@/plugins/excel';

  export default {
    mixins: [mixin, checkApp],
    name: 'Processing',
    components: {
      GarmentStatusTimelineForManufacturer,
      GarmentStatusList,
      DialogUpdateStatus,
      DialogAlertConfirmCancelled,
      ReviewAndLock,
      DownloadPdfSnack,
      DialogLookup,
      DialogUpdateMfrRef,
      DialogUpdateEstShipDate,
      FabricOrderStatus,
      EditTableCellText,
      NextStatusButton,
      AddShipmentModal,
      EditTableCellDate,
    },
    filters,
    async mounted() {
      this.initOptionsByStatus();
      const wrapper = this.$refs.dataTable.$el.children[0];
      wrapper.addEventListener('scroll', this.onScroll);
      await this.fetchRepStores();
      await this.getUserOption();
      await this.fetchAccounts();
    },
    data() {
      return {
        selectGarments: false,
        panel: 0,
        modelPlaceholder: null,
        header: [
          { text: 'Rcvd', value: 'created', width: 60 },
          // { text: "", value: "createdBy", width: 40, sortable: false },
          {
            text: 'Account',
            value: 'store',
            cellClass: 'store-name notranslate',
            // width: "180px",
          },
          {
            text: 'Customer',
            value: 'customer',
            cellClass: 'customer-name notranslate',
            // width: "180px",
          },
          { text: 'Type', value: 'garmentType', cellClass: 'notranslate' },
          {
            text: 'Manf',
            value: 'form.manufacturer.name',
            cellClass: 'notranslate',
          },
          {
            text: 'Garment #',
            value: 'garmentNumber',
            sortable: false,
            cellClass: 'notranslate',
          },
          {
            text: 'Mfr Ref #',
            value: 'mfrRef',
            sortable: false,
            cellClass: 'editCell notranslate',
          },
          {
            text: 'Est. Ship',
            value: 'estShippingDate',
            cellClass: 'editDateCell notranslate',
          },
          { text: 'Need By', value: 'expectedBy', cellClass: 'notranslate' },
          {
            text: 'Rush',
            value: 'priorityCol',
            sortable: false,
            width: '1%',
            cellClass: 'notranslate',
          },
          {
            text: 'Fabric',
            value: 'fabric',
            sortable: false,
            cellClass: 'notranslate',
          },
          {
            text: 'Status',
            value: 'status',
            sortable: false,
            cellClass: 'minCell',
          },
          {
            text: 'Move Status',
            value: 'moveStatus',
            sortable: false,
            cellClass: 'minCell',
          },
          {
            text: 'Days',
            value: 'statusDate',
            align: 'center',
            width: 20,
            sortable: false,
          },
          {
            text: 'Actions',
            value: 'action',
            sortable: false,
            cellClass: 'actions',
          },
        ],
        orders: [],
        garments: [],
        optionsByStatus: {},
        search: '',
        debounceTimer: null,
        estShippingDateMenu: false,
        UserFilter: true,
        selected: [],
        orderStatuses,
        ReviewLockParam: {
          openModal: true,
          action: '',
        },
        garment: {
          lockedData: {},
          order: {},
        },
        order: {},
        fields: {},
        loadingRLModal: false,
        gtfsData: [],
        viewReport: [],
        selectedGarments: [],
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
          search: '',
          selected: [],
          storeIds: [],
          // orderId: null,
          offset: 1,
        },
        total: 0,
        curGarment: null,
        longPressed: false,
        orderGarmentsSelected: false,
        longPressedTimer: null,
        lookupMode: false,
        previousOptions: null,
        selectedCount: 0,
        totalCount: 0,
        isLoading: false,
        initingOptions: false,
        curGarmentStatusList: null,
        selectedTab: 'New',
        isOnlyViewMyOrders: this.$auth.isManufRep,
        storeIds: [],
        fabricSourcesForGarment: [],
        manufacturerFabricSources: [],
        isDownloadOnReceived: false,
        fabric: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric2: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric3: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        retailers: [],
        retailer: null,
      };
    },
    watch: {
      options(v) {
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      isOnlyViewMyOrders() {
        if (this.isOnlyViewMyOrders) {
          this.extraOptions.storeIds = this.storeIds;
        } else {
          this.extraOptions.storeIds = [];
        }
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      storeIds() {
        if (this.isOnlyViewMyOrders) {
          this.extraOptions.storeIds = this.storeIds;
        } else {
          this.extraOptions.storeIds = [];
        }
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      search() {
        this.extraOptions.search = this.search;
        if (this.initingOptions) {
          return;
        }

        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          this.fetchAllOrders();
        }, 600);
      },
      retailer() {
        if (this.initingOptions) {
          return;
        }
        this.fetchAllOrders();
      },
      selectedStatus() {
        if (this.initingOptions) {
          return;
        }

        if (
          this.optionsByStatus[this.selectedStatus]?.total &&
          !this.filteredGarments.length
        ) {
          this.fetchAllOrders(false);
        }
      },
    },
    computed: {
      ...mapGetters(['portalId', 'ongoingCustomer']),
      tableResponsiveHeight() {
        return this.$vuetify.breakpoint.mdAndUp && !this.lookupMode
          ? 'calc(100vh - 170px)'
          : '100%';
      },
      filteredGarments() {
        let status = this.selectedTab;
        if (!status) {
          return this.garments;
        }
        const filtered = this.garments.filter((el) => {
          return el.statuses.name.toLowerCase() === status.toLowerCase();
        });
        return filtered;
      },
      filteredHeaders() {
        let header = [...this.header];
        if (
          !this.selectedTab ||
          this.selectedTab === 'Production' ||
          this.selectedTab === 'Rush Production'
        ) {
          header = header.filter((el) => el.value !== 'moveStatus');
        }

        if (this.selectedTab) {
          header = header.filter((el) => el.value !== 'status');
        }
        return header;
      },
      filteredTabs() {
        return this.orderStatuses.filter((el) => el.name !== 'Cancelled');
      },
      selectedStatus() {
        return convertOrderStatus(this.selectedTab);
      },
    },
    methods: {
      initOptionsByStatus() {
        const vm = this;
        const statuses = vm.filteredTabs.map((itm) => itm.name);
        statuses.forEach((_status) => {
          const status = convertOrderStatus(_status);
          vm.optionsByStatus[status] = {
            offset: 1,
            total: vm.optionsByStatus[status]?.total || 0,
          };
          vm.orders = [];
        });
      },
      updateTotalCountsByStatus(totalByStatus) {
        if (!totalByStatus) return;
        const vm = this;
        const statuses = vm.filteredTabs.map((itm) => itm.name);
        statuses.forEach((_status) => {
          const status = convertOrderStatus(_status);
          vm.optionsByStatus[status].total = totalByStatus[status] || 0;
        });
      },
      async fetchFabricSourceInfo(garmentId) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/fabric-source/${garmentId}`
          );

          const { first, second, third } = resp.data;

          if (first) {
            if (first.isStockFabric) {
              this.fabric.fabric_source = first.id + '#stock';
            } else {
              this.fabric.fabric_source = first.id;
            }
            this.fabric.fabric_unit = first.fabric_unit;
            this.fabric.fabric_target_unit = first.fabric_target_unit;
            this.fabric.isStockFabric = first.isStockFabric;
          } else {
            this.fabric.fabric_source = 0;
            this.fabric.fabric_unit = 0;
            this.fabric.fabric_target_unit = 0;
            this.fabric.fabric_image = '';
            this.fabric.fabric_collection = '';
            this.fabric.fabric_number = '';
            this.fabric.fabric_description = '';
            this.fabric.fabric_composition = '';
            this.fabric.fabric_length = '';
            this.fabric.isStockFabric = false;
          }

          if (second) {
            if (second.isStockFabric) {
              this.fabric2.fabric_source = second.id + '#stock';
            } else {
              this.fabric2.fabric_source = second.id;
            }
            this.fabric2.fabric_unit = second.fabric_unit;
            this.fabric2.fabric_image = second.fabric_image;
            this.fabric2.fabric_collection = second.fabric_collection;
            this.fabric2.fabric_number = second.fabric_number;
            this.fabric2.fabric_description = second.fabric_description;
            this.fabric2.fabric_composition = second.fabric_composition;
            this.fabric2.fabric_length = second.fabric_length;
            this.fabric2.fabric_target_unit = second.fabric_target_unit;
            this.fabric2.isStockFabric = second.isStockFabric;
          } else {
            this.fabric2.fabric_source = 0;
            this.fabric2.fabric_unit = 0;
            this.fabric2.fabric_target_unit = 0;
            this.fabric2.fabric_image = '';
            this.fabric2.fabric_collection = '';
            this.fabric2.fabric_number = '';
            this.fabric2.fabric_description = '';
            this.fabric2.fabric_composition = '';
            this.fabric2.fabric_length = '';
            this.fabric2.isStockFabric = false;
          }

          if (third) {
            if (third.isStockFabric) {
              vm.fabric3.fabric_source = third.id + '#stock';
            } else {
              vm.fabric3.fabric_source = third.id;
            }
            vm.fabric3.fabric_unit = third.fabric_unit;
            vm.fabric3.fabric_image = third.fabric_image;
            vm.fabric3.fabric_collection = third.fabric_collection;
            vm.fabric3.fabric_number = third.fabric_number;
            vm.fabric3.fabric_description = third.fabric_description;
            vm.fabric3.fabric_composition = third.fabric_composition;
            vm.fabric3.fabric_length = third.fabric_length;
            vm.fabric3.fabric_target_unit = third.fabric_target_unit;
            vm.fabric3.isStockFabric = third.isStockFabric;
          } else {
            vm.fabric3.fabric_source = 0;
            vm.fabric3.fabric_unit = 0;
            vm.fabric3.fabric_target_unit = 0;
            vm.fabric3.fabric_image = '';
            vm.fabric3.fabric_collection = '';
            vm.fabric3.fabric_number = '';
            vm.fabric3.fabric_description = '';
            vm.fabric3.fabric_composition = '';
            vm.fabric3.fabric_length = '';
            vm.fabric3.isStockFabric = false;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getUserOption() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/auto-link/${vm.$auth.user.sub}`
          );
          vm.isDownloadOnReceived = resp.data.isDownloadOnReceived;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateDownloadInReceivedOption() {
        const vm = this;
        try {
          await vm.$http.post(
            `/stores/download-in-received/${vm.$auth.user.sub}`,
            {
              isDownloadOnReceived: vm.isDownloadOnReceived,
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
      storeName(garment) {
        return garment.order && garment.order.store && garment.order.store.name;
      },
      updateStatus() {
        this.$refs.dialogUpdateStatus.open();
      },
      openDatePickerModal1() {
        this.$refs.dialogDatePicker1.open();
      },
      openUpdateEstShipDateModal() {
        this.$refs.dialogUpdateEstShipDate.open();
      },
      openEditMfrRefNumber() {
        this.$refs.dialogUpdateMfrRef.open();
      },
      openShipToClientModal() {
        this.$refs.dialogRadio1.open();
      },
      openRushStatusModal() {
        this.$refs.dialogRadio2.open();
      },
      openLockModal() {
        this.$refs.lockPromptModal.open();
      },
      ...mapActions({
        setLoading: 'setLoading',
        fetchGarmentType: 'customer/fetchGarmentType',
        fetchCustomer: 'customer/fetchCustomer',
        fetchCustomerWithNoLoadingOnPortal:
          'customer/fetchCustomerWithNoLoadingOnPortal',
      }),
      initOptions() {
        this.options = {
          groupBy: [],
          groupDesc: [],
          itemsPerPage: 25,
          multiSort: false,
          mustSort: false,
          page: 1,
          sortBy: [],
          sortDesc: [],
        };
        this.extraOptions = {
          statuses: [],
          manuId: null,
          garmentType: null,
          fabricSourceId: null,
          userId: null,
          tagId: null,
          selected: [],
          search: '',
          orderId: null,
        };

        this.selected = [];
        this.search = '';
        this.selectedGarments = [];
      },
      saveOptions() {
        this.previousOptions = {
          extraOptions: _.cloneDeep(this.extraOptions),
          options: _.cloneDeep(this.options),
          selected: _.cloneDeep(this.selected),
          search: _.cloneDeep(this.search),
          selectedGarments: _.cloneDeep(this.selectedGarments),
        };
      },
      restoreOptions() {
        if (this.previousOptions) {
          this.options = this.previousOptions.options;
          this.extraOptions = this.previousOptions.extraOptions;
          this.selected = this.previousOptions.selected;
          this.search = this.previousOptions.search;
          this.selectedGarments = this.previousOptions.selectedGarments;
        }
      },
      async fetchAllOrders(refresh = true) {
        const vm = this;
        const selectedStatus = vm.selectedStatus;
        if (refresh) {
          this.initOptionsByStatus();
          const wrapper = this.$refs.dataTable.$el.children[0];
          if (wrapper) {
            wrapper.scrollTop = 0;
          }
          this.garments = [];
          this.orders = [];
        }
        vm.extraOptions.offset = vm.optionsByStatus[selectedStatus].offset;
        vm.extraOptions.status = selectedStatus;
        vm.extraOptions.storeIds = vm.retailer ? [vm.retailer] : vm.storeIds;

        try {
          vm.isLoading = true;
          const resp = await vm.$http.post(
            '/garment/portal/' + parseInt(vm.portalId),
            {
              options: vm.options,
              extra: vm.extraOptions,
            }
          );

          const { total, garments, totalByStatus, options, extra } = resp.data;
          vm.isLoading = false;

          if (
            !_.isEqual(options, vm.options) ||
            !_.isEqual(extra, vm.extraOptions)
          ) {
            return;
          }

          vm.optionsByStatus[selectedStatus].offset = extra.offset + 1;

          garments.forEach((item) => {
            item.showCustomerPreviewCard = false;

            const orderIdx = vm.orders.findIndex((o) => o.id === item.id);
            if (orderIdx !== -1) {
              vm.orders[orderIdx] = item;
            } else {
              vm.orders.push(item);
            }

            const garmentIdx = vm.garments.findIndex((g) => g.id === item.id);
            let obj = {};
            vm.updateGarment(obj, item);
            if (garmentIdx !== -1) {
              vm.garments[garmentIdx] = obj;
            } else {
              vm.garments.push(obj);
            }
          });

          vm.total = total;
          vm.updateManufactureShowName();
          vm.updateTotalCountsByStatus(totalByStatus);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.bAppend = false;
      },
      async fetchGarment(garmentId) {
        const vm = this;
        // vm.setLoading(true);
        try {
          const resp = await vm.$http.get(`/garment/portal/${garmentId}`);
          vm.replaceGarment(resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          // vm.setLoading(false);
        }
      },
      async fetchRepStores() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/manuf-reps/stores/${vm.portalId}/${vm.$auth.user.sub}`
          );
          vm.storeIds = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      diffDate(arg0) {
        if (!arg0) {
          return 0;
        }
        const firstDate = new Date(arg0);
        const secondDate = new Date();
        return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
      },
      replaceGarment(garment) {
        let oldGarment = this.orders.find((g) => g.id == garment.id);
        let replacedGarment = this.garments.find((g) => g.id == garment.id);
        if (!oldGarment) {
          return false;
        }
        let obj = {};
        let skippedAttrs = [
          'storeUserEmail',
          'storeUserFirstName',
          'storeUserLastName',
          'storeUserName',
          'storeUserNickName',
          'storeUserPicture',
        ];
        for (const attr of skippedAttrs) {
          garment[attr] = oldGarment[attr];
        }
        this.updateGarment(obj, garment);
        Object.keys(replacedGarment).forEach((key) => {
          if (skippedAttrs.indexOf(key) == -1) {
            replacedGarment[key] = obj[key];
          }
        });

        if (oldGarment.statusWorkflow !== garment.statusWorkflow) {
          this.optionsByStatus[oldGarment.statusWorkflow].total--;
          this.optionsByStatus[garment.statusWorkflow].total++;
        }
      },
      updateGarment(obj, item) {
        obj.id = item.id;
        obj.order = item.order;
        obj.isExpired = item.isExpired;
        if (item.submittedDate) {
          obj.created = new Date(item.submittedDate);
        } else {
          obj.created = null;
        }
        obj.createdDate = item.createdDate;
        obj.created_org = item.createdDate;
        obj.garmentId = item.id;
        obj.submittedUser = item.submittedUser;
        obj.status = item.statusWorkflow;
        obj.garmentWorkflowStatusHistory = item.garmentWorkflowStatusHistory;
        let statusWorkflow = item.statusWorkflow.toUpperCase();
        this.getLastGarmentOrderStatus(obj);
        // if (statusWorkflow == "SUBMITTED") {
        //   obj.statuses = this.orderStatuses[0];
        // } else {
        //   obj.statuses = this.orderStatuses.find(
        //     (o) => o.name.toUpperCase() === item.statusWorkflow.toUpperCase()
        //   );
        // }
        if (!obj.statuses) {
          obj.statuses = { ...invalidStatus };
        }

        obj.showHeight = item.showHeight;
        obj.showWeight = item.showWeight;
        obj.isAllowFabric = item.isAllowFabric;
        obj.hasManufacturerFabrics = item.hasManufacturerFabrics;
        obj.hasCMTFabrics = item.hasCMTFabrics;
        obj.hasManufacturerOrderedFabrics = item.hasManufacturerOrderedFabrics;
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
        obj.estShippingDate = item.estShippingDate;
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
        obj.editMfrRefActive = false;
        obj.editEstShippingDateRefActive = false;
        obj.mfrRef = item.mfrRef;
        obj.hasMeasurementImage = item.hasMeasurementImage;

        obj.fabric_source = item.fabric_source;
        obj.fabric_source_id = item.fabric_source_id;
        obj.fabric_number = item.fabric_number;
        obj.fabric_length = item.fabric_length;
        obj.fabric_source2 = item.fabric_source2;
        obj.fabric_source_id2 = item.fabric_source_id2;
        obj.fabric_number2 = item.fabric_number2;
        obj.fabric_length2 = item.fabric_length2;
        obj.fabric_image2 = item.fabric_image2;
        obj.hasCMTFabrics = item.hasCMTFabrics;
        obj.hasManufacturerFabrics = item.hasManufacturerFabrics;
        obj.hasManufacturerOrderedFabrics = item.hasManufacturerOrderedFabrics;
        obj.isUseFitProfiles = item.isUseFitProfiles;
      },
      viewForm(param) {
        this.ReviewLockParam = {
          openModal: true,
          action: 'viewForm',
        };
        this.garment = param;
        this.openReviewLock(param);
      },
      async downloadPdf(item, isMeasurement = false) {
        const vm = this;

        try {
          vm.$refs.downloadPdfSnack.open();
          const garment = item;
          const garmentId = item.id;
          const location = window.location.origin;
          const resp = await vm.$http.post(
            `/garment/portal/download-garment-pdf/${garmentId}?isMeasurement=${isMeasurement}`,
            { location: location },
            { responseType: 'blob' }
          );
          // const arr = new Uint8Array(resp.data.data);
          const blob = new Blob([resp.data], { type: 'application/pdf' });
          const a = document.createElement('a');
          a.style.display = 'none';
          const url = window.URL.createObjectURL(blob);
          const customer = item.order.customer;

          a.href = url;
          const lastname = customer.lastName;
          const firstname = customer.firstName;
          let garmentType = null;
          if (garment.form && garment.form.garmentType) {
            garmentType = garment.form.garmentType.name;
          } else if (garment.form && garment.form.compositeGarmentType) {
            garmentType = garment.form.compositeGarmentType.name;
          } else {
            garmentType = garment.garmentTypeName;
          }
          const garmentNumber = garment.garmentNumber;
          const manufacturer = garment.form
            ? garment.form.manufacturer.showName
            : garment.lockedData.manufacturerDisplayName
            ? garment.lockedData.manufacturerDisplayName
            : garment.lockedData.manufacturerName;
          let date = new Date().toISOString().substr(0, 10);
          const mmddyyyy = this.formatDate(date);
          // this.pdfloader = false;
          // const payload = {
          //   lastname: lastname,
          //   firstname: firstname,
          //   garment: garment,
          //   garmentNumber: garmentNumber,
          //   manufacturer: manufacturer,
          //   mmddyyyy: mmddyyyy
          // }
          a.download = `${lastname}_${firstname}_${garmentType}_${garmentNumber}_${manufacturer}_${mmddyyyy}.pdf`;
          a.click();
          window.URL.revokeObjectURL(url);
          vm.$refs.downloadPdfSnack.close();
        } catch (error) {
          console.log(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async downloadExcel(item, isMeasurement = false) {
        const vm = this;
        try {
          vm.$refs.downloadPdfSnack.open();
          const garment = item;
          const garmentId = item.id;
          const location = window.location.origin;
          const storeId = item.order.store.id;
          let excelExport = new ExcelGenerator(
            storeId,
            location,
            garmentId,
            this.$auth.accessToken
          );
          excelExport.process();
          vm.$refs.downloadPdfSnack.close();
        } catch (error) {
          console.log(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      lockGarmentForTimeline(garmentId) {
        this.garment = this.garments.find((g) => g.id == garmentId);
        this.lockGarment();
      },
      async submitGarment() {
        await this.curGarmentStatusList.selectUpdateStatus();
        this.lockGarment();
      },
      async fetchSelectedFabricSources(item) {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/select/${item.order.store.id}`
          );
          this.fabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchManufacturerFabricSources(item) {
        try {
          const resp = await this.$http.get(
            `/manufacturers/fabrics/${item.order.store.id}`
          );

          resp.data.sort((a, b) => {
            if (a.fabricSource.name > b.fabricSource.name) {
              return 1;
            } else if (a.fabricSource.name < b.fabricSource.name) {
              return -1;
            }
            return 0;
          });

          resp.data.forEach((el) => {
            el.fabricSource.id += '#stock';
          });
          this.manufacturerFabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      updateInStockFabricName(item) {
        const inStockFabric = this.fabricSourcesForGarment[0];
        if (inStockFabric && item.form && item.form.manufacturer) {
          inStockFabric.name = this.garment.form.manufacturer.showName;
        }
      },
      setFabricSourceForGarment(item) {
        this.fabricSourcesForGarment = _.cloneDeep(this.fabricSources);
        if (!item.hasManufacturerFabrics) {
          this.fabricSourcesForGarment = this.fabricSourcesForGarment.filter(
            (el) => !el.isStockFabric
          );
        } else {
          this.updateInStockFabricName(item);
        }
        if (!item.hasCMTFabrics) {
          this.fabricSourcesForGarment = this.fabricSourcesForGarment.filter(
            (el) => el.isStockFabric
          );
        }
        if (item.hasManufacturerOrderedFabrics) {
          let stockFabricSources = this.fabricSourcesForGarment.filter(
            (el) => el.isStockFabric
          );
          let nonStockFabricSources = this.fabricSourcesForGarment.filter(
            (el) => !el.isStockFabric
          );
          let manuFabricSources = _.cloneDeep(this.manufacturerFabricSources);
          manuFabricSources = manuFabricSources.filter(
            (el) => el.manu.id == item.form.manufacturer.id
          );
          manuFabricSources = manuFabricSources.map((el) => el.fabricSource);
          for (let mfs of manuFabricSources) {
            mfs.isStockFabric = 2;
          }
          this.fabricSourcesForGarment = [
            ...stockFabricSources,
            ...manuFabricSources,
            ...nonStockFabricSources,
          ];
        }
      },
      lockGarment() {
        this.ReviewLockParam = {
          openModal: false,
          action: 'lock',
        };
        this.openReviewLock(this.garment);
      },
      async openReviewLock(item) {
        const vm = this;

        await vm.handleUpdateOngoingCustomer(item.customer_id);
        await vm.fetchSelectedFabricSources(item);
        await vm.fetchManufacturerFabricSources(item);

        await vm.fetchFabricSourceInfo(item.id);
        if (vm.garment.garmentStatus === 'locked') {
          const manufacturerID = {
            id: '',
          };
          if (item.form && item.form.manufacturer) {
            manufacturerID.id = item.form.manufacturer.id;
          } else {
            manufacturerID.id = item.manufacturerId;
          }
          const data = await vm.getFieldsData(manufacturerID);
          vm.viewReport = data;
          vm.fields = {};
          vm.gtfsData = [];
        } else {
          const data = await vm.getFieldsData(item.form.manufacturer);
          vm.fields = data;
          const gtfs = await vm.getGTFS();
          vm.gtfsData = gtfs;
          vm.viewReport = [];
        }

        vm.setFabricSourceForGarment(item);

        vm.order = {
          storeUserFirstName: item.storeUserFirstName,
        };

        vm.$nextTick(async () => {
          if (vm.ReviewLockParam.openModal) {
            setTimeout(() => {
              vm.$refs.reviewAndLock.open(false);
            }, 0);
          } else {
            if (vm.ReviewLockParam.action === 'download') {
              vm.$refs.downloadPdfSnack.open();
              vm.$refs.reviewAndLock.print('orderCard'); //HERE
            } else if (vm.ReviewLockParam.action === 'lock') {
              await vm.$refs.reviewAndLock.setBackBookendDesign();
              await vm.$refs.reviewAndLock.setItemGI();
              await vm.$refs.reviewAndLock.setFabricAndButton();
              await vm.$refs.reviewAndLock.setItemMeasurementBasicInfo();
              await vm.$refs.reviewAndLock.setUserGeneratedFormFields();
              await vm.$refs.reviewAndLock.setBackBookendMeasurements();
              setTimeout(() => {
                vm.$refs.reviewAndLock.lockGarment('orderCard');
              }, 0);
            }
          }
        });
      },
      async getFieldsData(param) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/garment/form/${vm.garment.id}/${param.id}`
          );
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async getGTFS() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async handleReviewAndLock(payload) {
        const vm = this;
        vm.loadingRLModal = true;
        try {
          const resp = await vm.$http.post('garment/lock-multiple', payload);
          const obj = {
            message: 'Garment locked',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.reviewAndLock.close();
          vm.$emit('reviewed');
          vm.$set(vm.garment, ['garmentStatus'], 'locked');
          vm.loadingRLModal = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.loadingRLModal = false;
        }
      },
      closeDownloadModal() {
        this.$refs.downloadPdfSnack.close();
      },
      async handleUpdateOngoingCustomer(customerId) {
        await this.fetchCustomerWithNoLoadingOnPortal({ customerId });
        await this.setAvailableMM();

        // await this.fetchGarmentType();
        // this.setGarForMeasurements(customerId);
      },
      updateManufactureShowName() {
        this.orders.forEach((el) => {
          updateDisplayName(el, this.storeId);
        });
      },
      async setAvailableMM() {
        const vm = this;
        vm.hardreload = false;
        let availableMMBookend = [];
        try {
          const resp = await vm.$http.get(
            `/m/portals/measurement/master/${this.ongoingCustomer.id}`
          );
          if (vm.garment) {
            const setData = (gCardEl) => {
              if (
                gCardEl.garmentStatus !== 'locked' &&
                gCardEl.form.garmentType
              ) {
                resp.data.forEach((ogCustEl) => {
                  if (
                    ogCustEl.parentGarmentType !== null &&
                    ogCustEl.manufacturer !== null &&
                    ogCustEl.parentGarmentType.name.toLowerCase() ===
                      gCardEl.form.garmentType.name.toLowerCase() &&
                    ogCustEl.manufacturer.name ===
                      gCardEl.form.manufacturer.name
                  ) {
                    gCardEl['availableMM'] = ogCustEl;
                  } else if (
                    !ogCustEl.parentGarmentType &&
                    !ogCustEl.manufacturer
                  ) {
                    availableMMBookend.push(ogCustEl);
                    const uniqueData = availableMMBookend.filter(
                      (elem, index, self) =>
                        self.findIndex((t) => t.id == elem.id) === index
                    );
                    gCardEl['availableMMBookend'] = uniqueData;
                  }
                });
              }
              // composite garment
              if (
                gCardEl.garmentStatus !== 'locked' &&
                gCardEl.form.compositeGarmentType
              ) {
                gCardEl.form.compositeGarmentType.garmentTypeData.forEach(
                  (iterator) => {
                    resp.data.forEach((ogCustEl) => {
                      if (
                        ogCustEl.parentGarmentType &&
                        ogCustEl.manufacturer &&
                        ogCustEl.parentGarmentType.name.toLowerCase() ===
                          iterator.name.toLowerCase() &&
                        ogCustEl.manufacturer.name ===
                          gCardEl.form.manufacturer.name
                      ) {
                        iterator['availableMM'] = ogCustEl;
                      } else if (
                        !ogCustEl.parentGarmentType &&
                        !ogCustEl.manufacturer
                      ) {
                        availableMMBookend.push(ogCustEl);
                        const uniqueData = availableMMBookend.filter(
                          (elem, index, self) =>
                            self.findIndex((t) => t.id == elem.id) === index
                        );
                        iterator['availableMMBookend'] = uniqueData;
                      }
                    });
                  }
                );
              }
            };

            setData(vm.garment);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        setTimeout(() => {
          vm.hardreload = true;
        }, 100);
      },
      async setGarForMeasurements() {
        if (this.garmentCards && this.garmentCards.length) {
          const res = this.garmentCards
            .filter((el) => el.garmentStatus === 'unlocked')
            .reduce((a, c, i, array) => {
              if (c.form && c.form.garmentType) {
                let te = a.findIndex(
                  (el) =>
                    el.form.manufacturer.name === c.form.manufacturer.name &&
                    el.form.garmentType.name === c.form.garmentType.name
                );
                if (te >= 0) {
                  return a;
                } else {
                  let obj = {};
                  const { name } = c.form.manufacturer || {};
                  obj.value = [name];
                  array[i].value = [name];
                  (obj.id = c.form.garmentType.id), (obj['action'] = false);
                  obj.name = c.form.garmentType.name;
                  obj.form = {};
                  obj['form']['garmentType'] = { ...c.form.garmentType };
                  obj['form']['manufacturer'] = { ...c.form.manufacturer };
                  obj['form']['id'] = c.form.id;
                  (obj.manufacturer = { ...c.form.manufacturer }),
                    (obj.garmentId = c.id),
                    (obj.garmentType = { ...c.form.garmentType });
                  a.push(obj);
                  return a;
                }
              } else {
                c.form.compositeGarmentType.garmentTypeData.forEach(
                  (element) => {
                    let obj = {};
                    const { name } = c.form.manufacturer || {};
                    (obj.id = element.garmentType
                      ? element.garmentType.id
                      : element.id),
                      (obj['action'] = false);
                    obj.value = [name];
                    obj.name = element.name;
                    element.value = [name];
                    obj.form = {};
                    obj['form']['garmentType'] = { ...element };
                    obj['form']['manufacturer'] = { ...c.form.manufacturer };
                    obj['form']['id'] = c.form.id;
                    (obj.manufacturer = { ...c.form.manufacturer }),
                      (obj.garmentId = c.id),
                      (obj.garmentType = { ...element });
                    a.push(obj);
                    return a;
                  }
                );
                return a;
              }
            }, []);
          const finalres = res.reduce((a, c) => {
            let te = a.findIndex(
              (el) =>
                el.form.manufacturer.name === c.form.manufacturer.name &&
                el.form.garmentType.name === c.form.garmentType.name
            );
            if (te >= 0) {
              return a;
            } else {
              a.push(c);
              return a;
            }
          }, []);
          return (this.garForMeasurement = finalres);
        } else {
          return (this.garForMeasurement = []);
        }
      },
      press(item, curState) {
        if (curState || this.lookupMode) {
          return;
        }
        this.curGarment = item;
        this.longPressed = false;
        this.orderGarmentsSelected = false;

        this.longPressedTimer = setTimeout(() => {
          this.longPressed = true;
        }, LONG_TAP_TIMEOUT);
      },
      release(isMobile = false) {
        if (!this.curGarment) {
          return;
        }
        if (this.longPressed) {
          this.orderGarmentsSelected = true;
          this.selectedGarments = this.garments.filter((garment) => {
            return (
              (isMobile || garment !== this.curGarment) &&
              garment.order.id == this.curGarment.order.id
            );
          });
          this.checkLookup(this.curGarment);
        }
        this.curGarment = null;
        this.longPressed = false;
        clearTimeout(this.longPressedTimer);
      },
      blur() {
        this.curGarment = null;
        this.longPressed = false;
        this.orderGarmentsSelected = false;
        clearTimeout(this.longPressedTimer);
      },
      async lookup(item) {
        if (this.lookupMode) {
          return;
        }
        const wrapper = this.$refs.dataTable.$el.children[0];
        if (wrapper) {
          wrapper.scrollTop = 0;
        }
        this.initingOptions = true;

        this.saveOptions();
        this.initOptions();
        this.lookupMode = true;
        this.extraOptions.orderId = item.order.id;
        this.$nextTick(() => {
          this.initingOptions = false;
          this.fetchAllOrders();
        });
      },
      cancelLookupMode() {
        if (!this.lookupMode) {
          return;
        }
        this.lookupMode = false;
        this.initingOptions = true;
        this.restoreOptions();
        this.$nextTick(() => {
          this.initingOptions = false;
          this.fetchAllOrders();
        });
      },
      async checkLookup(item) {
        const vm = this;
        try {
          const resp = await vm.$http.post('/garment/checkLookup/', {
            orderId: vm.curGarment.order.id,
          });
          if (resp.data != vm.selectedGarments.length) {
            vm.selectedCount = vm.selectedGarments.length;
            vm.totalCount = resp.data;
            vm.$refs.dialogLookup.open(item);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },

      onScroll({ target: { scrollTop, clientHeight, scrollHeight } }) {
        if (scrollTop + clientHeight >= scrollHeight) {
          if (
            scrollTop &&
            this.optionsByStatus[this.selectedStatus]?.total >
              this.filteredGarments.length
          ) {
            this.fetchAllOrders(false);
          }
        }
      },
      async updateSelected(fromStatusUpdate = false) {
        const vm = this;
        try {
          const ids = vm.selectedGarments.map((item) => item.id);
          if (fromStatusUpdate === true) {
            vm.selectedGarments = [];
          }
          if (!ids.length) {
            return;
          }
          const resp = await vm.$http.post('/garment/get-selected', { ids });
          resp.data.forEach((garment) => {
            vm.replaceGarment(garment);
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      itemRowBackground(item) {
        return item.isExpired ? 'red-bg' : '';
      },
      handleClickStatus(status) {
        if (this.selectedTab !== status.name) {
          this.selectedGarments = [];
        }
        this.selectedTab = status.name;
      },
      getNumberOfGarments(status) {
        return (
          this.optionsByStatus[convertOrderStatus(status.name)]?.total || 0
        );
      },
      handleMenuOpen(v, garmentId) {
        if (v) {
          this.$refs['garmentStatusList' + garmentId] &&
            this.$refs['garmentStatusList' + garmentId].reset();
        }
      },
      async updateGarmentStatus(item, status) {
        this.garment = item;
        this.curGarmentStatusList = this.$refs['garmentStatusList' + item.id];
        this.curGarmentStatusList.selectUpdateStatus({
          name: status,
          isDownloadOnReceived: this.isDownloadOnReceived,
        });
        if (status.toLowerCase() === 'received' && this.isDownloadOnReceived) {
          setTimeout(() => {
            this.downloadPdf(item, false);
          }, 500);
        }
      },
      async updateGarmentMfrRef(item, mfrRef) {
        try {
          const { garmentId } = item;
          const response = await this.$http.put(
            `garment/portal/mfr/${garmentId}`,
            { mfrRef }
          );

          const successObj = {
            message: 'Mfr Ref # updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      async updateGarmentEstShippingDate(item, estShippingDate) {
        try {
          const { garmentId } = item;
          const response = await this.$http.post(
            `garment/update-est-shipping-date`,
            {
              ids: [garmentId],
              date: estShippingDate,
            }
          );

          const successObj = {
            message: 'Est. Shipping Date updated',
            color: 'info',
          };
          this.$root.openSnackbar(successObj);

          this.fetchGarment(garmentId);
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          this.$root.openSnackbar(errorObj);
        }
      },
      getLastGarmentOrderStatus(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        let status = null;
        garmentWorkflowStatusHistory.sort((a, b) => b.id - a.id);
        const lastStatus = garmentWorkflowStatusHistory.find((el) => {
          return this.orderStatuses.some((item) => {
            if (
              convertOrderStatus(item.name).toUpperCase() ===
              el.statusWorkflow.toUpperCase()
            ) {
              status = item;
              return true;
            }
            return false;
          });
        });
        if (status) {
          garment.statuses = status;
        } else {
          garment.statuses = { ...invalidStatus };
        }
      },
      isShippedGarment(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        return garmentWorkflowStatusHistory.some(
          (el) =>
            el.statusWorkflow.toUpperCase() === 'Shipped from Mfr'.toUpperCase()
        );
      },
      handleCancelGarment(item) {
        this.garment = item;
        this.$refs.cancelModal.open();
      },
      async cancelGarment() {
        const vm = this;
        try {
          const garmentId = vm.garment.id;
          const response = await vm.$http.put(
            `/garment/cancel-garment/${garmentId}`,
            {
              createdBy: this.$auth.user.picture,
              submittedUser: this.$auth.user.sub,
            }
          );

          const successObj = {
            message: 'Cancelled the garment successfully',
            color: 'info',
          };
          vm.$root.openSnackbar(successObj);

          await vm.fetchAllOrders();
        } catch (error) {
          const errorObj = {
            message: error.message,
            color: 'error',
          };
          vm.$root.openSnackbar(errorObj);
        }
      },
      async fetchAccounts() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/m/portals/accounts/${vm.portalId}`);

          vm.retailers = resp.data.filter((store) => !store.hidden);
          vm.retailers.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleClearRetailer() {
        this.retailer = null; // Clear the retailer value
        this.$nextTick(() => {
          this.$refs.retailerAutocomplete.blur(); // Call blur() on the field
        });
      },
    },
  };
</script>

<style scoped lang="scss">
  .date-span {
    display: flex;
    max-width: fit-content;
    white-space: nowrap;
  }
  .v-tabs::v-deep {
    .tab-bg-color {
      border-top-left-radius: 5px;
      border-top-right-radius: 5px;
      position: absolute;
      opacity: 0.08;
      inset: 0;
    }

    .v-tab.v-tab--active:before {
      opacity: 0 !important;
    }

    .v-item-group {
      margin-bottom: 0;
    }
  }

  .status-check::v-deep {
    .v-input--selection-controls__ripple:before {
      content: none !important;
    }

    i.mdi-checkbox-blank-outline {
      opacity: 0.3;
    }
  }

  .customer-name {
    width: max-content;
    max-width: 240px;
  }

  .v-input.v-text-field {
    background: white;
  }

  .v-input--checkbox::v-deep {
    margin-top: 8px;
  }

  .v-picker::v-deep {
    .v-date-picker-table {
      height: auto;

      .v-btn.v-btn--active:not(:first-of-type) {
        color: inherit;
        background-color: grey !important;
        border-color: var(--v-accent-base) !important;
      }
    }
  }

  .v-data-table::v-deep {
    //prevent sort icon from wrapping
    > .v-data-table__wrapper > table > thead > tr > th {
      white-space: nowrap;
    }

    //remove left margin on sort icon
    .v-data-table-header th.sortable .v-data-table-header__icon {
      margin-left: 0;
    }

    // sticky loader
    thead:nth-of-type(2) {
      position: sticky;
      top: 36px;
      left: 0px;
      right: 20px;
      height: 1px;
      z-index: 7;
    }

    tr {
      td:not(:last-child) {
        border-right: thin solid rgba(0, 0, 0, 0.058);
      }

      td:first-child,
      th:first-child {
        max-width: 30px;

        .v-input--selection-controls__ripple {
          height: 24px;
          width: 24px;
          left: -7px;
          top: -7px;
        }
      }

      &.red-bg {
        background-color: #fff7f7;

        &:hover {
          background-color: #fff0f0 !important;
        }
      }

      td.actions {
        // min-width: 196px;
        width: 1%;
        white-space: nowrap;
      }

      td.minCell {
        width: 1%;
      }
    }

    .expired-day {
      padding: 2px 6px;
      border-radius: 4px;
      background: var(--v-error-base);
      color: white;
      width: fit-content;
      margin: 0px auto;
    }

    .v-data-table__wrapper {
      padding-bottom: 50px;
    }
  }

  .indet-checkbox.v-simple-checkbox::v-deep {
    i {
      color: #b1b1b1;
    }
  }

  .garment-count {
    font-size: 0.825rem;
    padding: 4px 8px;
    // background: rgba(0, 0, 0, 0.04);
    margin-right: 6px;
    border-radius: 4px;
    color: white;
  }
</style>
