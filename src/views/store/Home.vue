<template>
  <v-container>
    <v-sheet class="px-6">
      <!-- template if iOS and no mobile app v-if="showInstallMessage"-->
      <template v-if="isIos && !isStandAlone">
        <v-row>
          <v-col>
            <v-card outlined flat class="notice">
              <v-card-text>
                For the best experience, install the MTMPRO mobile app on this
                iPhone or iPad. To install the app:
                <ol>
                  <li>
                    Tap
                    <v-icon
                      color="blue"
                      size="20"
                      class="mt-n1"
                      style="margin-left: 3px; margin-right: 3px"
                    >
                      mdi-export-variant
                    </v-icon>
                    on the address bar at the top right (iPad) or on the bottom
                    center of the screen (iPhone)
                  </li>
                  <li>
                    Tap
                    <v-icon
                      color="blue"
                      size="20"
                      class="mt-n1"
                      style="margin-left: 3px; margin-right: 3px"
                    >
                      mdi-plus-box-outline
                    </v-icon>
                    'Add to Home Screen'
                  </li>
                </ol>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </template>
      <div class="d-flex flex-row align-center">
        <v-card-title class="headline px-0 pb-2">
          Good {{ timeOfDay }},
          {{ this.$auth.user['https://api.mtmpro.com/firstName'] }}
        </v-card-title>
      </div>

      <v-row class="mt-3">
        <v-col v-if="!$auth.isStoreUser" cols="12" md="12">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title class="pb-0">
                  Volume by User
                  <v-chip
                    small
                    color="grey lighten-4 ml-2"
                    label
                    style="font-family: Roboto"
                  >
                    Admin
                  </v-chip>
                </v-card-title>
              </v-col>
              <v-col md="4" sm="4">
                <v-select
                  solo
                  flat
                  dense
                  v-model="userChartRange"
                  item-text="text"
                  item-value="value"
                  :items="userChartRanges"
                  hide-details
                  class="pad-selector pr-3 pl-6"
                ></v-select>
              </v-col>
            </v-row>
            <v-card-text class="pa-0">
              <apexchart
                type="bar"
                :options="userChartOptions"
                :series="userChartSeries"
                :height="350"
              ></apexchart>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col v-if="!$auth.isStoreUser" cols="12" md="6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title class="pb-0">
                  Volume by Manufacturer
                  <v-chip
                    small
                    color="grey lighten-4 ml-2"
                    label
                    style="font-family: Roboto"
                  >
                    Admin
                  </v-chip>
                </v-card-title>
              </v-col>
              <v-col md="4" sm="4">
                <v-select
                  solo
                  flat
                  dense
                  v-model="manuChartRange"
                  item-text="text"
                  item-value="value"
                  :items="userChartRanges"
                  hide-details
                  class="pad-selector pr-3 pl-6"
                ></v-select>
              </v-col>
            </v-row>
            <v-card-text class="pa-0">
              <apexchart
                type="bar"
                :options="manuChartOptions"
                :series="manuChartSeries"
                :height="350"
              ></apexchart>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-card-title>
              Recent Orders
              <!-- <v-icon size="17" color="grey" class="ml-2" style="margin-top:3px">mdi-information-outline-outline</v-icon> -->
            </v-card-title>
            <v-card-text>
              <v-data-table
                :headers="headersrecentOrders"
                sort-by="created"
                :sort-desc="true"
                :items="recentOrders"
                :items-per-page="5"
                no-data-text="No recent orders"
                :mobile-breakpoint="200"
              >
                <template v-slot:[`item.created`]="{ item }">
                  <date-span :date="item.created" />
                </template>
                <template v-slot:[`item.createdBy`]="{ item }">
                  <v-tooltip bottom>
                    <template v-slot:activator="{ on }">
                      <v-avatar size="24" v-on="on">
                        <img
                          alt="Avatar"
                          :src="item.createdByImg"
                          class="img-optimize user"
                        />
                      </v-avatar>
                    </template>
                    <span>{{ item.createdByName }}</span>
                  </v-tooltip>
                </template>

                <template v-slot:[`item.action`]="{ item }">
                  <v-btn @click="routeToOrderPage(item)" icon small>
                    <v-icon size="20">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
        <!-- Issues -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title>
                  Issues
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                      >
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>Garments with an issue status</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
            </v-row>
            <v-card-text
              class="pt-0 scrollable custom-scroll"
              style="height: 302px"
            >
              <v-data-table
                :headers="headersissues"
                :items="issuedGarments"
                disable-pagination
                no-data-text="No issues"
                :mobile-breakpoint="200"
                sort-by="expected_by"
                :sort-desc="false"
                hide-default-footer
              >
                <template v-slot:[`item.expected_by`]="{ item }">
                  <date-span :date="item.expected_by" />
                </template>
                <template v-slot:[`item.action`]="{ item }">
                  <v-btn @click="routeToOrderPageForIssued(item)" icon small>
                    <v-icon size="22">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
                <template v-slot:[`item.status_date`]="{ item }">
                  <span>{{ diffDate(item.status_date) }}</span>
                </template>
                <template v-slot:[`item.note`]="{ item }">
                  <div
                    style=""
                    v-html="item.note"
                    class="flex justify-center note-text"
                  ></div>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
        <!-- In Draft Garments -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="12" sm="12">
                <v-card-title>
                  Garments in Draft
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        v-on="on"
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                      >
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>Garments in Draft within the last 30 days.</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
            </v-row>
            <v-card-text class="pt-0">
              <v-data-table
                :items="unSubmittedData"
                :headers="headersUnsubmitted"
                :options.sync="unSubmittedOptions"
                :server-items-length="unSubmittedTotal"
                :items-per-page="5"
                no-data-text="No garments in Draft"
                :mobile-breakpoint="200"
                sort-by="created"
                :sort-desc="true"
              >
                <template v-slot:[`item.created`]="{ item }">
                  <date-span :date="item.created" />
                </template>
                <template v-slot:[`item.createdBy`]="{ item }">
                  <v-tooltip bottom>
                    <template v-slot:activator="{ on }">
                      <v-avatar size="24" v-on="on">
                        <img
                          alt="Avatar"
                          :src="item.createdByImg"
                          class="img-optimize user"
                        />
                      </v-avatar>
                    </template>
                    <span>{{ item.createdByName }}</span>
                  </v-tooltip>
                </template>

                <template v-slot:[`item.action`]="{ item }">
                  <v-btn @click="routeToOrderPage(item)" icon small>
                    <v-icon size="20">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
        <!-- Ready for Review -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-card-title>
              Ready for Review
              <!-- <v-icon size="17" color="grey" class="ml-2" style="margin-top:3px">mdi-information-outline-outline</v-icon> -->
            </v-card-title>
            <v-card-text>
              <v-data-table
                :headers="headersReadyForReviewOrders"
                sort-by="created"
                :sort-desc="true"
                :items="readyForReviewOrders"
                :items-per-page="5"
                no-data-text="No orders"
                :mobile-breakpoint="200"
              >
                <template v-slot:[`item.created`]="{ item }">
                  <date-span :date="item.created" />
                </template>
                <template v-slot:[`item.readyGarments`]="{ item }">
                  <span>{{ item.readyGarments }}/{{ item.garments }}</span>
                </template>
                <template v-slot:[`item.createdBy`]="{ item }">
                  <v-tooltip bottom>
                    <template v-slot:activator="{ on }">
                      <v-avatar size="24" v-on="on">
                        <img
                          alt="Avatar"
                          :src="item.createdByImg"
                          class="img-optimize user"
                        />
                      </v-avatar>
                    </template>
                    <span>{{ item.createdByName }}</span>
                  </v-tooltip>
                </template>

                <template v-slot:[`item.action`]="{ item }">
                  <v-btn @click="routeToOrderPage(item)" icon small>
                    <v-icon size="20">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
        <!-- Rush Orders -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title>
                  Rush Garments
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                      >
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>
                      Garments with a 'Rush' priority that also have an upcoming
                      'Need by' date
                    </span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
              <v-col md="4" sm="4">
                <v-select
                  solo
                  flat
                  dense
                  v-model="rushArrivalsDays"
                  item-text="text"
                  item-value="value"
                  :items="defaultdays"
                  class="pad-selector pr-3 pl-6"
                  hide-details
                ></v-select>
              </v-col>
            </v-row>
            <v-card-text class="pt-0">
              <v-data-table
                :headers="headersrushArrivals"
                :items="rushArrivals"
                sort-by="expected_by"
                :sort-desc="false"
                :items-per-page="5"
                no-data-text="No upcoming rush orders"
                :mobile-breakpoint="200"
                :item-class="itemRowHighlight"
              >
                <template v-slot:[`item.expected_by`]="{ item }">
                  <date-span :date="item.expected_by" />
                </template>

                <template v-slot:[`item.action`]="{ item }">
                  <v-btn @click="routeToOrderPage(item)" icon small>
                    <v-icon size="20">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
        <!-- Expected Arrivals -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title>
                  Upcoming Customer Need-by Date
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                      >
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>Garments with an upcoming 'Need by' date</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
              <v-col md="4" sm="4">
                <v-select
                  hide-details
                  solo
                  flat
                  dense
                  v-model="expectedArrivalsDays"
                  item-text="text"
                  item-value="value"
                  :items="defaultdays"
                  class="pad-selector pr-3 pl-6"
                ></v-select>
              </v-col>
            </v-row>
            <v-card-text class="pt-0">
              <v-data-table
                :headers="headersexpectedArrivals"
                :items="expectedArrivals"
                :items-per-page="5"
                no-data-text="No expected arrivals"
                :mobile-breakpoint="200"
                sort-by="expected_by"
                :sort-desc="false"
              >
                <template v-slot:[`item.expected_by`]="{ item }">
                  <date-span :date="item.expected_by" />
                </template>
                <template v-slot:[`item.action`]="{ item }">
                  <v-btn @click="routeToOrderPage(item)" icon>
                    <v-icon size="22">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
        <!-- Status Average Time -->
        <v-col
          class="col-sm-12 col-md-6"
          v-if="$auth.isGlobalAdmin || $auth.isStoreAdmin || $auth.isStoreOwner"
        >
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="6" sm="6">
                <v-card-title>
                  Average Status Time
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                      >
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>Average Status Time</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
              <v-col md="3" sm="3">
                <v-autocomplete
                  label="User"
                  :items="storeUsers"
                  item-text="name"
                  item-value="user_id"
                  v-model="curUserId"
                  hide-details
                  clearable
                  tabindex="1"
                  class="pt-3 mr-1"
                  outlined
                >
                  <template v-slot:no-data>
                    <v-list-item>
                      <v-list-item-title>No Users</v-list-item-title>
                    </v-list-item>
                  </template>
                </v-autocomplete>
              </v-col>
              <v-col md="3" sm="3">
                <v-select
                  hide-details
                  solo
                  flat
                  dense
                  v-model="statusAverageDays"
                  item-text="text"
                  item-value="value"
                  :items="lastdays"
                  class="pad-selector pr-3"
                ></v-select>
              </v-col>
            </v-row>
            <v-card-text class="pt-0">
              <v-data-table
                :headers="headersStatusAvgTimes"
                :items="statusAvgTimes"
                :items-per-page="5"
                no-data-text="No status average times"
                :mobile-breakpoint="200"
                sort-by="expected_by"
                :sort-desc="false"
              >
                <template v-slot:[`item.expected_by`]="{ item }">
                  <date-span :date="item.expected_by" />
                </template>
                <template v-slot:[`item.action`]="{ item }">
                  <v-btn @click="routeToOrderPage(item)" icon>
                    <v-icon size="22">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
      <!-- <DialogWelcome ref="welcome" /> -->
      <DialogCustomerInfo
        ref="DialogCustomerInfo"
        @customerCreated="addNewCustomer"
      />
      <DialogAddOrder ref="DialogAddOrder" />
    </v-sheet>
  </v-container>
</template>

<script>
  import DialogCustomerInfo from '@/components/store/DialogCustomerInfo';
  // import DialogWelcome from "@/components/store/DialogWelcome";
  import DialogAddOrder from '@/components/store/DialogAddOrder';
  import { filters } from '@/utils/filters';
  import { garmentStatuses } from '@/utils/statusUtils';
  import checkApp from '@/utils/checkApp';
  import { mapGetters, mapActions } from 'vuex';
  import moment from 'moment';

  export default {
    components: {
      DialogCustomerInfo,
      DialogAddOrder,
      // DialogWelcome,
    },
    mixins: [checkApp],
    async created() {
      this.setLoading(true);
      try {
        const reqStore = this.$http.get(`/garment/rush/${this.storeId}`);
        const reqOrders = this.$http.get(
          '/orders/store/' + parseInt(this.storeId) + '?limit=14'
        );
        const reqReadyForReviewOrders = this.$http.get(
          '/orders/store/' + parseInt(this.storeId) + '/ready-for-review'
        );
        const [respStore, respOrders, respReadyForReviewOrders] =
          await Promise.all([reqStore, reqOrders, reqReadyForReviewOrders]);

        this.orders = respOrders.data;
        this.fetchedReadyForReviewOrders = respReadyForReviewOrders.data;
        this.expectedData = respStore.data;
        if (respStore.data.storeData) {
          const data = localStorage.getItem('storeName');
          if (!data) {
            localStorage.setItem('storeName', respStore.data.storeData.name);
            window.dispatchEvent(
              new CustomEvent('storeName-ls', {
                detail: {
                  storage: localStorage.getItem('storeName'),
                },
              })
            );
          }

          // this.expectedData.issuedGarments.forEach((garment) => {
          //   garment.customer =
          //     garment.order.customer.firstName +
          //     " " +
          //     garment.order.customer.lastName;
          //   garment.garmentTypeName = garment.form
          //     ? garment.form.garmentType
          //       ? garment.form.garmentType.name
          //       : garment.form.compositeGarmentType.name
          //     : garment.garmentTypeName;
          // });
          // this.expectedData.issuedGarments.sort((g1, g2) => {
          //   return new Date(g2.status_date) - new Date(g1.status_date);
          // });
        }
        this.setLoading(false);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: 'error',
        };
        this.$root.openSnackbar(obj);
      }
    },
    data() {
      return {
        // showWelcome: false,
        garmentStatuses,
        timeOfDay: null,
        expectedData: null,
        unSubmittedData: [],
        orders: null,
        storeUsers: [],
        statusAvgTimesData: null,
        fetchedReadyForReviewOrders: null,
        defaultdays: [
          { text: 'Next 30 days', value: 'next' },
          { text: 'Last 30 days', value: 'last' },
        ],
        lastdays: [{ text: 'Last 30 days', value: 'last' }],
        headersStatuses: [{ text: 'Status', value: 'garmentStatus.name' }],
        headersrecentOrders: [
          { text: 'Date', value: 'created' },
          { text: 'Sales Rep', value: 'createdBy' },
          { text: 'Customer', value: 'user' },
          { text: 'Garments', value: 'garments' },

          {
            text: '',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '40px',
          },
        ],
        headersUnsubmitted: [
          { text: 'Date', value: 'created' },
          { text: 'Sales Rep', value: 'createdBy' },
          { text: 'Customer', value: 'Customer' },
          { text: 'Type', value: 'garmentTypeName' },
          { text: 'Garment #', value: 'garmentNumber', sortable: false },
          {
            text: '',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '40px',
          },
        ],
        headersReadyForReviewOrders: [
          { text: 'Date', value: 'created' },
          { text: 'Sales Rep', value: 'createdBy' },
          { text: 'Customer', value: 'user' },
          { text: 'Garments for Review', value: 'readyGarments' },
          {
            text: '',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '40px',
          },
        ],
        headersrushArrivals: [
          // { text: "Date", value: "created" },
          { text: 'Need By', value: 'expected_by' },
          { text: 'Customer', value: 'Customer' },
          { text: 'Type', value: 'garmentTypeName' },
          { text: 'Garment #', value: 'garmentNumber' },
          {
            text: '',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '40px',
          },
        ],
        headersexpectedArrivals: [
          { text: 'Need By', value: 'expected_by' },
          { text: 'Customer', value: 'Customer' },
          { text: 'Type', value: 'garmentTypeName' },
          { text: 'Garment #', value: 'garmentNumber' },
          {
            text: '',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '40px',
          },
        ],
        headersStatusAvgTimes: [
          { text: 'Status', value: 'status' },
          { text: 'Average Time', value: 'avgDayPassed' },
        ],
        headersissues: [
          { text: 'Age', value: 'status_date' },
          { text: 'Customer', value: 'customer' },
          { text: 'Type', value: 'garmentTypeName' },
          { text: 'Note', value: 'note', width: '230px' },
          {
            text: '',
            value: 'action',
            align: 'right',
            sortable: false,
            width: '40px',
          },
        ],
        rushArrivalsDays: 'next',
        expectedArrivalsDays: 'next',
        birthdaysCustDays: 'next',
        statusAverageDays: 'last',
        unSubmittedOptions: {
          groupBy: [],
          groupDesc: [],
          itemsPerPage: 5,
          multiSort: false,
          mustSort: false,
          page: 1,
          sortBy: [],
          sortDesc: [],
        },
        unSubmittedTotal: 0,
        issuedGarments: [],
        // rushArrivals: [],

        commonOptions: {
          chart: {
            type: 'bar',
            height: 290,
            toolbar: {
              show: true,
            },
            zoom: {
              enabled: true,
            },
          },
          responsive: [
            {
              breakpoint: 480,
              options: {
                legend: {
                  position: 'bottom',
                  offsetX: -10,
                  offsetY: 0,
                },
              },
            },
          ],
          plotOptions: {
            bar: {
              horizontal: false,
              columnWidth: '85%',
              endingShape: 'rounded',
            },
          },
          stroke: {
            show: true,
            width: 2,
            colors: ['transparent'],
          },
          xaxis: {
            categories: [],
          },
          yaxis: {
            labels: {
              formatter: function (value) {
                if (Math.ceil(value) === Number(value)) return Math.ceil(value);
                return '';
              },
            },
          },
          legend: {
            position: 'right',
            offsetY: 40,
            showForSingleSeries: true,
          },
          fill: {
            opacity: 1,
          },
        },
        commonBarOptions: {
          chart: {
            type: 'bar',
            height: 290,
            stacked: true,
            toolbar: {
              show: true,
            },
            zoom: {
              enabled: true,
            },
          },
          responsive: [
            {
              breakpoint: 480,
              options: {
                legend: {
                  position: 'bottom',
                  offsetX: -10,
                  offsetY: 0,
                },
              },
            },
          ],
          plotOptions: {
            bar: {
              horizontal: false,
              borderRadiusApplication: 'end',
              borderRadiusWhenStacked: 'last',
              dataLabels: {
                total: {
                  enabled: true,
                  style: {
                    fontSize: '13px',
                    fontWeight: 900,
                  },
                },
              },
            },
          },
          xaxis: {
            categories: [],
          },
          yaxis: {
            labels: {
              formatter: function (value) {
                if (Math.ceil(value) === Number(value)) return Math.ceil(value);
                return '';
              },
            },
          },
          legend: {
            position: 'right',
            offsetY: 40,
            showForSingleSeries: true,
          },
          fill: {
            opacity: 1,
          },
        },

        userChartRange: 'last-6',
        userChartRanges: [
          { text: 'Last 6 Months', value: 'last-6' },
          { text: 'Current Year', value: 'this-year' },
          { text: 'Last Year', value: 'last-year' },
        ],
        manuChartRange: 'last-6',
        curUserId: null,
        data: [],
        userChartSeries: [],
        userChartOptions: {},
        manuChartSeries: [],
        manuChartOptions: {},
      };
    },
    watch: {
      unSubmittedOptions() {
        this.getUnSubmittedGarments();
      },
      userChartRange() {
        this.initializeUserChart();
      },
      manuChartRange() {
        this.initializeManuChart();
      },
      curUserId() {
        if (!this.$auth.isStoreUser) this.getStatusAvgTimes();
      },
    },
    async mounted() {
      // if (this.$route.params.path == "welcome") {
      //   console.log("hi!");
      //   this.$refs.welcome.open();
      // }
      this.calcTimeOfDay();
      this.getIssuedGarments();
      this.fetchOrdersForChart();
      if (!this.$auth.isStoreUser) this.fetchStoreUsers();
      // this.displayAppNotice();
      // await this.getUnSubmittedGarments();
    },
    computed: {
      ...mapGetters(['storeId', 'ongoingCustomer']),
      recentOrders() {
        let items = [];
        if (this.orders && this.orders.length) {
          this.orders.forEach((item) => {
            let obj = {};
            obj.orderId = item.id;
            obj.created = item.createdDate;
            obj.garments = item.garments ? item.garments.length : 0;
            obj.user = filters.name(item.customer);
            obj.customerId = item.customer.id;
            obj.createdByImg = item.storeUserPicture;
            obj.createdByName =
              item.storeUserFirstName + ' ' + item.storeUserLastName;
            obj.aliasId = item.aliasId;
            items.push(obj);
          });
        }
        return items;
      },
      readyForReviewOrders() {
        let items = [];
        if (this.fetchedReadyForReviewOrders?.length) {
          this.fetchedReadyForReviewOrders.forEach((item) => {
            let obj = {};
            obj.orderId = item.id;
            obj.created = item.createdDate;
            obj.readyGarments =
              item.garments?.filter(
                (g) => g.statusWorkflow === 'Ready for Review'
              )?.length || 0;
            obj.garments = item.garments ? item.garments.length : 0;
            obj.user = filters.name(item.customer);
            obj.customerId = item.customer.id;
            obj.createdByImg = item.storeUserPicture;
            obj.createdByName =
              item.storeUserFirstName + ' ' + item.storeUserLastName;
            obj.aliasId = item.aliasId;
            items.push(obj);
          });
        }
        return items;
      },
      rushArrivals() {
        let items = [];
        if (this.rushArrivalsDays === 'next') {
          items = this.expectedData ? this.expectedData.rushArrivalsNext : [];
        } else {
          items = this.expectedData ? this.expectedData.rushArrivalsLast : [];
        }
        return items;
      },
      expectedArrivals() {
        let items = [];
        if (this.expectedArrivalsDays === 'next') {
          items = this.expectedData
            ? this.expectedData.expectedArrivalsNext
            : [];
        } else {
          items = this.expectedData
            ? this.expectedData.expectedArrivalsLast
            : [];
        }
        return items;
      },
      statusAvgTimes() {
        if (this.statusAvgTimesData) {
          let result = [];
          for (const status in this.statusAvgTimesData) {
            result.push({
              status,
              avgDayPassed: this.statusAvgTimesData[status],
            });
          }
          return result;
        }
        return [];
      },
    },
    methods: {
      ...mapActions({
        setLoading: 'setLoading',
        fetchCustomer: 'customer/fetchCustomerWithNoLoading', // will setOngoingCustomer
      }),
      diffDate(arg0) {
        if (!arg0) {
          return 0;
        }
        const firstDate = new Date(arg0);
        const secondDate = new Date();
        return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
      },
      // get last 30 days unsumbitted garments
      async getUnSubmittedGarments() {
        try {
          const resp = await this.$http.post(
            `garment/last30days/${this.storeId}`,
            {
              searchOption: this.unSubmittedOptions,
            }
          );
          const { total, garments } = resp.data;
          this.unSubmittedData = garments.map((el) => ({
            created: el.createdDate,
            createdByImg: el.storeUserPicture,
            createdByName: el.storeUserFirstName + ' ' + el.storeUserLastName,
            Customer: `${el.order.customer.firstName} ${el.order.customer.lastName}`,
            garmentTypeName: el.form.compositeGarmentType
              ? el.form.compositeGarmentType.name
              : (el.form.garmentType && el.form.garmentType).name
              ? el.form.garmentType.name
              : '',
            garmentNumber: el.garmentNumber || '',
            orderId: el.order.id,
            aliasId: el.order.aliasId,
            customerId: el.order.customer.id,
          }));
          this.unSubmittedTotal = total;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },

      calcTimeOfDay() {
        const time = new Date().getHours();
        if (time < 12) {
          this.timeOfDay = 'morning';
        } else if (time >= 12 && time < 16) {
          this.timeOfDay = 'afternoon';
        } else {
          this.timeOfDay = 'evening';
        }
      },
      async routeToOrderPage(param) {
        await this.fetchCustomer({ customerId: param.customerId });
        this.$router.push(`/orders/${this.storeId}/${param.aliasId}`);
      },
      async routeToOrderPageForIssued(param) {
        await this.fetchCustomer({ customerId: param.order.customer.id });
        this.$router.push(`/orders/${this.storeId}/${param.order.aliasId}`);
      },
      routeToCustomerPage(cust) {
        this.$router.push('/customers/' + cust.id + '?tab=details');
      },
      itemRowHighlight(item) {
        const date = this.normalDate(item.expected_by);
        const comparingDate = new Date(date);
        const lasttendays = new Date(Date.now() + 864e6); //14days 12096e5
        return comparingDate < lasttendays && this.rushArrivalsDays === 'next'
          ? 'highlightRow'
          : null;
      },
      normalDate(date) {
        if (!date) return null;
        const [month, day, year] = date.split('/');
        return `${year}-${month}-${day}`;
      },
      addNewCustomer(cust) {
        if (!cust.isUserDeActive) {
          this.$router.push('/customers/' + cust.id + '?tab=orders');
        } else {
          const obj = {
            message:
              'Please contact your company administrator to see your customers',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getIssuedGarments() {
        try {
          const resp = await this.$http.get(`garment/issued/${this.storeId}`);
          const issuedGarments = resp.data;
          issuedGarments.forEach((garment) => {
            garment.customer =
              garment.order.customer.firstName +
              ' ' +
              garment.order.customer.lastName;
            garment.garmentTypeName = garment.form
              ? garment.form.garmentType
                ? garment.form.garmentType.name
                : garment.form.compositeGarmentType.name
              : garment.garmentTypeName;
          });
          issuedGarments.sort((g1, g2) => {
            return new Date(g2.status_date) - new Date(g1.status_date);
          });
          this.issuedGarments = issuedGarments;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      getMonths(range) {
        let months = [];
        switch (range) {
          case 'last-6':
            for (let i = 5; i >= 0; i--) {
              const month = moment().subtract(i, 'months');
              months.push({
                label: `${month.format('MMM')}`,
                value: month,
              });
            }
            break;
          case 'this-year':
            for (let i = 0; i <= moment().month(); i++) {
              const month = moment().month(i);
              months.push({
                label: `${month.format('MMM')}`,
                value: month,
              });
            }
            break;
          case 'last-year':
            for (let i = 0; i < 12; i++) {
              const month = moment().subtract(1, 'years').month(i);
              months.push({
                label: `${month.format('MMM')}`,
                value: month,
              });
            }
            break;
        }

        return months;
      },
      initializeUserChart() {
        const vm = this;
        const data = vm.data;

        const months = this.getMonths(this.userChartRange);
        const monthStart = moment(months[0].value).startOf('month');
        const monthEnd = moment(months[months.length - 1].value).endOf('month');

        const filteredData = data.filter((item) => {
          if (!item.storeUserName) return false;
          const createdDate = moment(item.createdDate);
          return createdDate.isBetween(monthStart, monthEnd);
        });
        const filteredUsers = filteredData.map((item) => item.storeUserName);
        const users = [...new Set(filteredUsers)];

        vm.userChartOptions = {
          ...vm.commonOptions,
          xaxis: {
            ...vm.commonOptions.xaxis,
            categories: months.map((itm) => itm.label),
          },
        };
        vm.userChartSeries = users.map((user) => {
          const seriesData = months.map((month) => {
            const monthStart = moment(month.value).startOf('month');
            const monthEnd = moment(month.value).endOf('month');

            const usersInMonth = data.filter((item) => {
              const statusTime = moment(item.createdDate);
              return (
                statusTime.isBetween(monthStart, monthEnd) &&
                item.storeUserName === user
              );
            });

            return usersInMonth.length;
          });
          return {
            name: user,
            data: seriesData,
          };
        });
      },
      initializeManuChart() {
        const vm = this;
        const data = vm.data;

        const months = this.getMonths(this.manuChartRange);
        const monthStart = moment(months[0].value).startOf('month');
        const monthEnd = moment(months[months.length - 1].value).endOf('month');

        const filteredData = data.filter((item) => {
          if (!item.storeUserName) return false;
          const createdDate = moment(item.createdDate);
          return createdDate.isBetween(monthStart, monthEnd);
        });

        const filteredManufacturers = filteredData.map(
          (item) => item.manufacturer
        );
        const manufacturers = [...new Set(filteredManufacturers)];

        vm.manuChartOptions = {
          ...vm.commonBarOptions,
          xaxis: {
            ...vm.commonBarOptions.xaxis,
            categories: months.map((itm) => itm.label),
          },
        };
        vm.manuChartSeries = manufacturers.map((manu) => {
          const seriesData = months.map((month) => {
            const monthStart = moment(month.value).startOf('month');
            const monthEnd = moment(month.value).endOf('month');

            const manufacturersInMonth = data.filter((item) => {
              const statusTime = moment(item.createdDate);
              return (
                statusTime.isBetween(monthStart, monthEnd) &&
                item.manufacturer === manu
              );
            });

            return manufacturersInMonth.length;
          });
          return {
            name: manu,
            data: seriesData,
          };
        });
      },
      async fetchOrdersForChart() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/store/${parseInt(vm.storeId)}/chart`
          );
          this.data = resp.data;
          this.initializeUserChart();
          this.initializeManuChart();
        } catch (error) {
          const obj = {
            message: `${error.response?.statusText || error}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getStatusAvgTimes() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/garmentworkflowhistory/user/${this.curUserId}`
          );
          this.statusAvgTimesData = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response?.statusText || error}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchStoreUsers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/users/${vm.storeId}`);
          this.storeUsers = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response?.statusText || error}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
    beforeDestroy() {
      // Clean up the interval to avoid memory leaks
      clearInterval(this.countdownInterval);
    },
    filters,
  };
</script>

<style scoped lang="scss">
  .pad-selector {
    padding-top: 14px !important;
  }

  .notice {
    border-left: #333 solid 8px;
  }

  .v-application .blue--text {
    color: #248bdc !important;
  }

  .v-data-table::v-deep {
    .v-data-footer {
      justify-content: flex-end;
    }

    .v-data-footer__select {
      display: none !important;
    }

    .v-data-table__wrapper {
      min-height: 248px;

      .highlightRow {
        color: var(--v-error-base);
        background: #fff6f6;
      }

      .highlightRow:hover {
        background: #fcefef !important;
      }
    }

    .note-text p {
      margin: 0;
    }
  }

  .v-input::v-deep .v-select__selection--comma {
    overflow: visible;
  }
</style>
