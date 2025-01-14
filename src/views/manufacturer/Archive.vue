<template>
  <v-container
    v-if="$auth.isManufAdmin || $auth.isManufRep || $auth.isGlobalAdmin"
  >
    <v-card flat class="pt-2">
      <v-card-title class="headline">Archive</v-card-title>
      <v-card-text class="pt-4 mb-2">
        <div>
          <v-text-field
            placeholder="Search Archive"
            outlined
            style="max-width: 250px"
            dense
            prepend-inner-icon="mdi-magnify"
          ></v-text-field>
        </div>
        <v-tabs v-model="tab" ref="tabs" color="#444">
          <v-tab href="#completed">Completed</v-tab>
          <v-tab href="#cancelled">Cancelled</v-tab>
          <v-tabs-items :value="tab" class="pt-1">
            <v-tab-item value="completed" class="mb-10" :transition="false">
              <v-card-text class="pa-0">
                <v-data-table
                  ref="dataTable"
                  mobile-breakpoint="200"
                  fixed-header
                  hide-default-footer
                  class="status-check custom-scroll"
                  loading-text="Loading garments..."
                  disable-pagination
                  :headers="completedHeader"
                  :items="completedGarments"
                  :loading="isLoading"
                  flat
                  no-data-text="No Data"
                  :item-class="itemRowBackground"
                >
                  <template v-slot:[`item.created`]="{ item }">
                    <date-span :date="item.created" />
                  </template>
                  <template v-slot:[`item.store`]="{ item }">
                    {{ storeName(item) }}
                  </template>
                  <template v-slot:[`item.customer`]="{ item }">
                    {{ item.customer }}
                  </template>
                  <template v-slot:[`item.mfrRef`]="{ item }">
                    {{ item.mfrRef }}
                  </template>
                  <template v-slot:[`item.estShippingDate`]="{ item }">
                    {{ item.estShippingDate }}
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
                          v-on="on"
                        >
                          <v-icon size="19">mdi-history</v-icon>
                        </v-btn>
                      </template>
                      <span>Garment History</span>
                    </v-tooltip>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-tab-item>
            <v-tab-item value="cancelled" class="mb-10" :transition="false">
              <v-card-text class="pa-0">
                <v-data-table
                  ref="dataTable"
                  mobile-breakpoint="200"
                  fixed-header
                  hide-default-footer
                  class="status-check custom-scroll"
                  loading-text="Loading garments..."
                  disable-pagination
                  :headers="header"
                  :items="cancelledGarments"
                  :loading="isLoadingCancelled"
                  flat
                  no-data-text="No Data"
                  :item-class="itemRowBackground"
                >
                  <template v-slot:[`item.created`]="{ item }">
                    <date-span :date="item.created" />
                  </template>
                  <template v-slot:[`item.cancelledDate`]="{ item }">
                    <date-span :date="item.cancelledDate" />
                  </template>
                  <template v-slot:[`item.store`]="{ item }">
                    {{ storeName(item) }}
                  </template>
                  <template v-slot:[`item.customer`]="{ item }">
                    {{ item.customer }}
                  </template>
                  <template v-slot:[`item.mfrRef`]="{ item }">
                    {{ item.mfrRef }}
                  </template>
                  <template v-slot:[`item.estShippingDate`]="{ item }">
                    {{ item.estShippingDate }}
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
                          v-on="on"
                        >
                          <v-icon size="19">mdi-history</v-icon>
                        </v-btn>
                      </template>
                      <span>Garment History</span>
                    </v-tooltip>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
    <GarmentStatusTimelineForManufacturer ref="garmentStatusTimeline" />
    <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
    <review-and-lock
      :loading="loadingRLModal"
      :garment="garment"
      :fields="fields"
      :gtfsData="gtfsData"
      :order="order"
      :viewReport="viewReport"
      @done="handleReviewAndLock"
      @closeDownloadModal="closeDownloadModal"
      ref="reviewAndLock"
      @modalhide="$emit('softreset')"
      hide-download-button
    />
  </v-container>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import {
    garmentStatuses,
    importantStatuses,
    orderStatuses,
    invalidStatus,
    convertOrderStatus,
  } from '@/utils/statusUtils';
  import { filters } from '@/utils/filters';
  import AddShipmentModal from '@/components/manufacturer/shipping/AddShipmentModal.vue';
  import GarmentStatusTimelineForManufacturer from '@/components/manufacturer/status/GarmentStatusTimelineForManufacturer';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import FabricOrderStatus from '@/components/store/garments/FabricOrderStatus';
  import ReviewAndLock from '@/components/store/review-and-lock/ReviewAndLock';

  export default {
    name: 'Archive',
    components: {
      GarmentStatusTimelineForManufacturer,
      DownloadPdfSnack,
      FabricOrderStatus,
      ReviewAndLock,
    },
    filters,
    data() {
      return {
        loading: false,
        language: 'eng',
        tab: 'completed',
        isLoading: false,
        isLoadingCancelled: false,
        completedGarments: [],
        cancelledGarments: [],
        orderStatuses,
        ReviewLockParam: {
          openModal: true,
          action: '',
        },
        garment: {
          lockedData: {},
          order: {},
        },
        gtfsData: [],
        viewReport: [],
        order: {},
        fields: {},
        loadingRLModal: false,
        header: [
          { text: 'Rcvd', value: 'created', width: 60 },
          { text: 'Cancelled Date', value: 'cancelledDate' },
          // { text: "", value: "createdBy", width: 40, sortable: false },
          {
            text: 'Account',
            value: 'store',
            cellClass: 'store-name',
            // width: "180px",
          },
          {
            text: 'Customer',
            value: 'customer',
            cellClass: 'customer-name',
            // width: "180px",
          },
          { text: 'Type', value: 'garmentType' },
          { text: 'Manf', value: 'form.manufacturer.name' },
          { text: 'Garment #', value: 'garmentNumber', sortable: false },
          {
            text: 'Mfr Ref #',
            value: 'mfrRef',
            sortable: false,
            cellClass: 'editCell',
          },
          {
            text: 'Est. Ship',
            value: 'estShippingDate',
            cellClass: 'editDateCell',
          },
          { text: 'Need By', value: 'expectedBy' },
          { text: 'Rush', value: 'priorityCol', sortable: false, width: '1%' },
          { text: 'Fabric', value: 'fabric', sortable: false },
          {
            text: 'Status',
            value: 'status',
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
      };
    },
    computed: {
      ...mapGetters(['portalId', 'ongoingCustomer']),
      completedHeader() {
        return this.header.filter((el) => el.value !== 'cancelledDate');
      },
    },
    mounted() {
      this.getCompletedGarments();
      this.getCancelledGarments();
    },
    methods: {
      ...mapActions({
        setLoading: 'setLoading',
        fetchGarmentType: 'customer/fetchGarmentType',
        fetchCustomer: 'customer/fetchCustomer',
        fetchCustomerWithNoLoadingOnPortal:
          'customer/fetchCustomerWithNoLoadingOnPortal',
      }),
      diffDate(arg0) {
        if (!arg0) {
          return 0;
        }
        const firstDate = new Date(arg0);
        const secondDate = new Date();
        return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
      },
      storeName(garment) {
        return garment.order && garment.order.store && garment.order.store.name;
      },
      async getCompletedGarments() {
        const vm = this;
        try {
          vm.isLoading = true;
          const resp = await vm.$http.get(
            `/m/portals/completed/${vm.portalId}`
          );
          vm.completedGarments = resp.data.map((el) => {
            const obj = {};
            vm.updateGarment(obj, el);
            return obj;
          });
          vm.isLoading = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      async getCancelledGarments() {
        const vm = this;
        try {
          vm.isLoadingCancelled = true;
          const resp = await vm.$http.get(
            `/m/portals/cancelled/${vm.portalId}`
          );
          vm.cancelledGarments = resp.data.map((el) => {
            const obj = {};
            vm.updateGarment(obj, el);
            return obj;
          });
          vm.isLoadingCancelled = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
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
      updateGarment(obj, item) {
        obj.id = item.id;
        obj.order = item.order;
        obj.isExpired = item.isExpired;
        if (item.createdDate) {
          obj.created = new Date(item.createdDate);
        } else {
          obj.created = null;
        }
        if (item.cancelledDate) {
          obj.cancelledDate = new Date(item.cancelledDate);
        } else {
          obj.cancelledDate = null;
        }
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
      },
      itemRowBackground(item) {
        return item.isExpired ? 'red-bg' : '';
      },
      isShippedGarment(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        return garmentWorkflowStatusHistory.some(
          (el) =>
            el.statusWorkflow.toUpperCase() === 'Shipped from Mfr'.toUpperCase()
        );
      },
      handleMenuOpen(v, garmentId) {
        if (v) {
          this.$refs['garmentStatusList' + garmentId] &&
            this.$refs['garmentStatusList' + garmentId].reset();
        }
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
            { location: location }
          );
          const arr = new Uint8Array(resp.data.data);
          const blob = new Blob([arr], { type: 'application/pdf' });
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
      async handleReviewAndLock(payload) {
        const vm = this;
        vm.loadingRLModal = true;
        try {
          const resp = await vm.$http.post('garment/lock', payload);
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
          console.log(error);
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
      viewForm(param) {
        this.ReviewLockParam = {
          openModal: true,
          action: 'viewForm',
        };
        this.garment = param;
        this.openReviewLock(param);
      },
      async handleUpdateOngoingCustomer(customerId) {
        await this.fetchCustomerWithNoLoadingOnPortal({ customerId });
        await this.setAvailableMM();

        // await this.fetchGarmentType();
        // this.setGarForMeasurements(customerId);
      },
      async openReviewLock(item) {
        const vm = this;

        await this.handleUpdateOngoingCustomer(item.customer_id);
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

        vm.order = {
          storeUserFirstName: item.storeUserFirstName,
        };

        vm.$nextTick(async () => {
          if (vm.ReviewLockParam.openModal) {
            setTimeout(() => {
              vm.$refs.reviewAndLock.open();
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
    },
  };
</script>
<style scoped lang="scss">
  .v-tabs::v-deep .v-slide-group__content {
    margin-left: 0;
  }
</style>
