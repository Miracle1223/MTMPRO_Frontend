<template>
  <div>
    <v-container fluid class="pt-0">
      <v-row style="height: calc(100vh - 46px)">
        <v-col
          class="col-md-4 text-right px-7 pt-10 background justify-end d-flex h-100"
        >
          <v-card
            outlined
            max-width="400"
            style="height: fit-content"
            class="mr-3 mt-5 pb-1"
          >
            <v-date-picker
              header-color="secondary"
              color="primary"
              full-width
              v-model="date"
              min="2022-05-11"
              @change="onChangeDate"
              :picker-date.sync="pickerDate"
              :allowed-dates="allowedDates"
            ></v-date-picker>
            <v-card
              v-if="loading"
              flat
              class="d-flex align-center justify-center"
              style="
                position: absolute;
                top: 128px;
                width: 100%;
                left: 0;
                height: 242px;
                background: rgba(255, 255, 255, 0.6);
              "
            >
              <v-progress-circular
                indeterminate
                size="60"
                width="2"
                color="grey lighten-1"
              ></v-progress-circular>
            </v-card>
          </v-card>
        </v-col>
        <v-divider vertical></v-divider>
        <v-col class="col-md-8">
          <v-card flat max-width="820" class="pt-7">
            <v-card-text class="pt-7">
              <div>
                <div class="mb-2" v-if="expectedByGarments.length" key="tr1">
                  <v-chip label dark color="grey darken-3">
                    <v-icon
                      size="15"
                      color="white"
                      style="opacity: 0.6"
                      left
                      class="mr-3"
                    >
                      mdi-calendar-account
                    </v-icon>
                    Customer Need-By
                  </v-chip>
                  <v-chip label color="grey lighten-3" class="ml-2">
                    <v-icon left size="16" color="grey darken-2">
                      mdi-calendar-today
                    </v-icon>
                    Due on this day
                  </v-chip>
                </div>
                <div
                  class="mt-3 mb-8"
                  v-if="expectedByGarments.length"
                  key="tr2"
                >
                  <calendar-garment-table
                    :shippingGarments="expectedByGarments"
                    :headers="headers"
                    :tags="tags"
                  ></calendar-garment-table>
                </div>
              </div>
              <div>
                <div class="mb-2" v-if="retNeedByGarments.length" key="tr3">
                  <v-chip label dark color="grey darken-3">
                    <v-icon
                      size="15"
                      color="white"
                      style="opacity: 0.6"
                      left
                      class="mr-3"
                    >
                      mdi-calendar-alert
                    </v-icon>
                    Retailer Need-By
                  </v-chip>
                  <v-chip label color="grey lighten-3" class="ml-2">
                    <v-icon left size="16" color="grey darken-2">
                      mdi-calendar-today
                    </v-icon>
                    Due on this day
                  </v-chip>
                </div>
                <div class="mb-8" v-if="retNeedByGarments.length" key="tr4">
                  <calendar-garment-table
                    :shippingGarments="retNeedByGarments"
                    :headers="headers"
                    :tags="tags"
                  ></calendar-garment-table>
                </div>
              </div>
              <div>
                <div class="mb-2" v-if="shippingGarments.length" key="tr3">
                  <v-chip label dark color="grey darken-3">
                    <v-icon
                      size="15"
                      color="white"
                      style="opacity: 0.6"
                      left
                      class="mr-3"
                    >
                      mdi-airplane-clock
                    </v-icon>
                    Est Shipping Date
                  </v-chip>
                  <v-chip label color="grey lighten-3" class="ml-2">
                    <v-icon left size="16" color="grey darken-2">
                      mdi-calendar-today
                    </v-icon>
                    Due Today
                  </v-chip>
                </div>
                <div class="mb-8" v-if="shippingGarments.length" key="tr4">
                  <calendar-garment-table
                    :shippingGarments="shippingGarments"
                    :headers="headers"
                    :tags="tags"
                  ></calendar-garment-table>
                </div>
              </div>
              <div>
                <template v-for="(status, i) in statuses">
                  <div
                    :key="'status' + i"
                    v-if="
                      (status.isTimer ||
                        status.name == 'Alterations' ||
                        (status.name == 'Production' && status.isVisible)) &&
                      getTableGarments(status.name).length
                    "
                  >
                    <div>
                      <v-chip label dark :color="status.color">
                        <v-icon
                          size="15"
                          color="white"
                          style="opacity: 0.6"
                          class="mr-2"
                        >
                          {{ status.icon }}
                        </v-icon>
                        {{ status.name }}
                      </v-chip>
                      <v-chip label color="grey lighten-3" class="ml-2">
                        <template v-if="status.name == 'Alterations'">
                          <v-icon left size="16" color="grey darken-2">
                            mdi-calendar-today
                          </v-icon>
                          Due Today
                        </template>
                        <template v-else>
                          <v-icon left size="16" color="grey darken-2">
                            mdi-timer-outline
                          </v-icon>
                          {{ status.timer }} days
                        </template>
                      </v-chip>
                    </div>
                    <div class="mt-4 mb-8">
                      <calendar-garment-table
                        :shippingGarments="getTableGarments(status.name)"
                        :headers="headers"
                        :tags="tags"
                      ></calendar-garment-table>
                    </div>
                  </div>
                </template>
                <!-- </v-fade-transition> -->
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
  import { filters } from '@/utils/filters';
  import {
    garmentStatuses,
    importantStatuses,
    invalidStatus,
    orderStatuses,
    convertSpecialStatus,
  } from '@/utils/statusUtils';
  import { mapGetters } from 'vuex';
  import moment from 'moment';
  import CalendarGarmentTable from '@/components/store/calendar/CalendarGarmentTable';

  export default {
    components: {
      CalendarGarmentTable,
    },
    created() {
      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status == 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status == 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });
      this.garmentStatuses.forEach((garmentStatus) => {
        let obj = { ...garmentStatus };
        obj.isVisible = true;
        obj.isTimer = false;
        // obj.isHighlight = false;
        obj.isDueDate = false;
        obj.timer = 0;

        if (
          this.importantStatuses.find(
            (status) => status.toUpperCase() == obj.name.toUpperCase()
          )
        ) {
          obj.isVisible = 2;
        }

        this.statuses.push(obj);
      });

      this.fetchStatuses();
      // this.fetchGarmentsForCalendar();
      this.fetchStoreTags();
    },
    data() {
      return {
        date: moment().format('YYYY-MM-DD'),
        headers: [
          { text: 'Customer name', value: 'customer' },
          { text: 'Garment Type', value: 'garmentType' },
          { text: 'Garment Number', value: 'garmentNumber' },
          { text: 'Fabric', value: 'fabric', sortable: false },
          { text: false, value: 'action', sortable: false, width: 24 },
        ],
        statuses: [],
        shippingGarments: [],
        retNeedByGarments: [],
        expectedByGarments: [],
        tags: [],
        garmentStatuses,
        importantStatuses,
        timerStatuses: [],
        pickerDate: '',
        dateForMonth: {},
        availableDates: [],
        loading: false,
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isAltsEnabled', 'isPOEnabled']),
    },
    watch: {
      pickerDate() {
        this.fetchGarmentsForMonth();
      },
    },
    methods: {
      async fetchStatuses() {
        try {
          const resp = await this.$http.get('/stores/statuses/' + this.storeId);

          resp.data.forEach((item) => {
            let index = this.statuses.findIndex(
              (status) => status.name.toUpperCase() == item.name.toUpperCase()
            );
            if (index != -1) {
              if (this.statuses[index].isVisible != 2) {
                this.statuses[index].isVisible = item.isVisible;
              }
              this.statuses[index].isTimer = item.isTimer;
              // this.statuses[index].isHighlight = item.isHighlight;
              this.statuses[index].timer = item.timer || 0;
              this.statuses[index].isDueDate = item.isDueDate;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchStoreTags() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
          vm.tags = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchGarmentsForMonth() {
        const vm = this;

        vm.availableDates = [];
        vm.loading = true;
        try {
          const resp = await vm.$http.get(
            `/garment/calendar-range/${vm.storeId}/${vm.pickerDate}`
          );

          for (const date in resp.data) {
            const data = resp.data[date];
            const {
              expectedByGarments,
              shippingGarments,
              retNeedByGarments,
              timerStatuses,
            } = resp.data[date];
            data.expectedByGarments = expectedByGarments.map((garment) => {
              const obj = {};
              vm.updateGarment(obj, garment);
              return obj;
            });
            data.shippingGarments = shippingGarments.map((garment) => {
              const obj = {};
              vm.updateGarment(obj, garment);
              return obj;
            });
            data.retNeedByGarments = retNeedByGarments.map((garment) => {
              const obj = {};
              vm.updateGarment(obj, garment);
              return obj;
            });
            timerStatuses.forEach((status) => {
              status.garments = status.garments || [];
              status.garments = status.garments.map((garment) => {
                const obj = {};
                vm.updateGarment(obj, garment);
                return obj;
              });
            });

            if (
              data.expectedByGarments.length ||
              data.shippingGarments.length ||
              data.retNeedByGarments.length ||
              timerStatuses.some((status) => status.garments.length > 0)
            ) {
              vm.availableDates.push(date);
            }
          }

          vm.dateForMonth = resp.data;
          vm.updateData();
          vm.loading = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      updateData() {
        const data = this.dateForMonth[this.date];

        if (!data) {
          this.expectedByGarments = [];
          this.shippingGarments = [];
          this.retNeedByGarments = [];
          this.timerStatuses = [];
          return;
        }

        const {
          expectedByGarments,
          shippingGarments,
          retNeedByGarments,
          timerStatuses,
        } = data;
        this.expectedByGarments = expectedByGarments;
        this.shippingGarments = shippingGarments;
        this.retNeedByGarments = retNeedByGarments;
        this.timerStatuses = timerStatuses;
      },
      onChangeDate() {
        // this.fetchGarmentsForCalendar();
        this.updateData();
      },
      updateGarment(obj, item) {
        obj.id = item.id;
        obj.order = item.order;
        obj.showCustomerPreviewCard = false;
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
        obj.statuses = this.getStatus(item.statusWorkflow);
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
      getTableGarments(statusName) {
        const status = this.timerStatuses.find(
          (status) => status.name.toUpperCase() == statusName.toUpperCase()
        );
        if (!status) {
          return [];
        }
        return status.garments;
      },
      allowedDates(val) {
        return this.availableDates.includes(val);
      },
      getStatus(workflowStatus) {
        let status = garmentStatuses.find(
          (status) => status.name.toUpperCase() == workflowStatus.toUpperCase()
        );
        if (!status) {
          const orderStatus = orderStatuses.find(
            (o) => o.name.toUpperCase() === workflowStatus.toUpperCase()
          );
          if (orderStatus) {
            status = { ...orderStatus };
            status.name = convertSpecialStatus(status.name);
          } else {
            return { ...invalidStatus };
          }
        }
        return status;
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-picker--date::v-deep {
    .v-date-picker-header {
      margin-bottom: 14px;
    }

    .v-date-picker-title__date {
      // font-family: "Montserrat";
      // font-weight: 300;
      font-size: 1.6rem !important;
      font-weight: 300;
      // text-transform: uppercase;
      font-family: 'Montserrat' !important;
      letter-spacing: 0.1rem !important;
    }
    // .v-picker__actions.v-card__actions {
    //   display: none;
    // }
  }
  tbody tr {
    .hover-icon {
      opacity: 0;
      margin-top: 4px;
    }
    &:hover .hover-icon {
      opacity: 1;
    }
  }
</style>
