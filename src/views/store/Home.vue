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
                      >mdi-export-variant</v-icon
                    >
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
                      >mdi-plus-box-outline</v-icon
                    >
                    'Add to Home Screen'
                  </li>
                </ol>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </template>
      <div class="d-flex flex-row align-center">
        <v-card-title class="headline px-0 pb-2"
          >Good {{ timeOfDay }},
          {{
            this.$auth.user["https://api.mtmpro.com/firstName"]
          }}</v-card-title
        >
        <!-- Trial Expiration-->
        <v-card v-if="daysLeft" flat class="ml-auto">
          <v-card-text class="pa-0">
            <v-progress-circular
              :color="progressColor"
              size="58"
              width="7"
              :value="progressPercentage"
              :rotate="rotateValue"
              ><span class="font-weight-bold">{{
                daysLeft
              }}</span></v-progress-circular
            >
            <span class="ml-2">days remaining in your trial period</span>
          </v-card-text>
        </v-card>
      </div>

      <v-row class="mt-3">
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
                <v-card-title
                  >Issues
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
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
                  <span>{{ item.expected_by | twoformatyear }}</span>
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
        <!-- Unsubmitted Garments -->
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="12" sm="12">
                <v-card-title
                  >Garments Not Submitted
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        v-on="on"
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span
                      >Garments that have not been submitted for production
                      within the last 30 days.</span
                    >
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
                no-data-text="No unsubmitted garments"
                :mobile-breakpoint="200"
                sort-by="created"
                :sort-desc="true"
              >
                <!-- :item-class="itemRowHighlight" -->
                <template v-slot:[`item.created`]="{ item }">
                  <span>{{ item.created | twoformatyear }}</span>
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
                <v-card-title
                  >Rush Garments
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span
                      >Garments with a 'Rush' priority that also have an
                      upcoming 'Need by' date</span
                    >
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
                  <span>{{ item.expected_by | twoformatyear }}</span>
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
                <v-card-title
                  >Upcoming Customer Need-by Date
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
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
                  <span>{{ item.expected_by | twoformatyear }}</span>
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
import DialogCustomerInfo from "@/components/store/DialogCustomerInfo";
// import DialogWelcome from "@/components/store/DialogWelcome";
import DialogAddOrder from "@/components/store/DialogAddOrder";
import { filters } from "@/utils/filters";
import { garmentStatuses } from "@/utils/statusUtils";
import checkApp from "@/utils/checkApp";
import { mapGetters, mapActions } from "vuex";
export default {
  components: {
    DialogCustomerInfo,
    DialogAddOrder,
    // DialogWelcome,
  },
  mixins: [checkApp],
  async created() {
    this.startCountdown();
    this.setLoading(true);
    try {
      const reqStore = this.$http.get(`/garment/rush/${this.storeId}`);
      const reqOrders = this.$http.get(
        "/orders/store/" + parseInt(this.storeId) + "?limit=14"
      );
      const [respStore, respOrders] = await Promise.all([reqStore, reqOrders]);

      this.orders = respOrders.data;
      this.expectedData = respStore.data;
      if (respStore.data.storeData) {
        const data = localStorage.getItem("storeName");
        if (!data) {
          localStorage.setItem("storeName", respStore.data.storeData.name);
          window.dispatchEvent(
            new CustomEvent("storeName-ls", {
              detail: {
                storage: localStorage.getItem("storeName"),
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
        color: "error",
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
      defaultdays: [
        { text: "Next 30 days", value: "next" },
        { text: "Last 30 days", value: "last" },
      ],
      headersStatuses: [{ text: "Status", value: "garmentStatus.name" }],
      headersrecentOrders: [
        { text: "Date", value: "created" },
        { text: "Sales Rep", value: "createdBy" },
        { text: "Customer", value: "user" },
        { text: "Garments", value: "garments" },

        {
          text: "",
          value: "action",
          align: "right",
          sortable: false,
          width: "40px",
        },
      ],
      headersUnsubmitted: [
        { text: "Date", value: "created" },
        { text: "Customer", value: "Customer" },
        { text: "Type", value: "garmentTypeName" },
        { text: "Garment #", value: "garmentNumber", sortable: false },
        {
          text: "",
          value: "action",
          align: "right",
          sortable: false,
          width: "40px",
        },
      ],
      headersrushArrivals: [
        // { text: "Date", value: "created" },
        { text: "Need By", value: "expected_by" },
        { text: "Customer", value: "Customer" },
        { text: "Type", value: "garmentTypeName" },
        { text: "Garment #", value: "garmentNumber" },
        {
          text: "",
          value: "action",
          align: "right",
          sortable: false,
          width: "40px",
        },
      ],
      headersexpectedArrivals: [
        { text: "Need By", value: "expected_by" },
        { text: "Customer", value: "Customer" },
        { text: "Type", value: "garmentTypeName" },
        { text: "Garment #", value: "garmentNumber" },
        {
          text: "",
          value: "action",
          align: "right",
          sortable: false,
          width: "40px",
        },
      ],
      headersissues: [
        { text: "Age", value: "status_date" },
        { text: "Customer", value: "customer" },
        { text: "Type", value: "garmentTypeName" },
        { text: "Note", value: "note", width: "230px" },
        {
          text: "",
          value: "action",
          align: "right",
          sortable: false,
          width: "40px",
        },
      ],
      rushArrivalsDays: "next",
      expectedArrivalsDays: "next",
      birthdaysCustDays: "next",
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
      maxDays: 30,
      minDays: 3,
      warningDays: 10,

      // rushArrivals: [],
    };
  },
  watch: {
    unSubmittedOptions() {
      this.getUnSubmittedGarments();
    },
  },
  async mounted() {
    // if (this.$route.params.path == "welcome") {
    //   console.log("hi!");
    //   this.$refs.welcome.open();
    // }
    this.calcTimeOfDay();
    this.getIssuedGarments();
    // this.displayAppNotice();
    // await this.getUnSubmittedGarments();
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    daysLeft() {
      let diffDays = 0;

      if (
        this.expectedData &&
        this.expectedData.storeData &&
        this.expectedData.storeData.expirationDate !== "not available"
      ) {
        const expirationDate = new Date(
          this.expectedData.storeData.expirationDate
        );
        const today = new Date();

        if (expirationDate.getTime() <= today.getTime()) {
          return diffDays;
        }

        const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
        diffDays = Math.round(Math.abs((today - expirationDate) / oneDay));
      }

      return diffDays;
    },

    progressPercentage() {
      return (this.daysLeft / this.maxDays) * 100;
    },
    rotateValue() {
      return 270 - (this.daysLeft / this.maxDays) * 360;
    },
    progressColor() {
      if (this.daysLeft > this.warningDays) {
        return "success lighten-1"; // Green color when there are more than 10 days left
      } else if (this.daysLeft > this.minDays) {
        return "yellow darken-2"; // Yellow color when there are 10 to 3 days left
      } else {
        return "error lighten-1"; // Red color when there are 3 or fewer days left
      }
    },
    recentOrders() {
      let items = [];
      if (this.orders && this.orders.length) {
        this.orders.forEach((item) => {
          let obj = {};
          obj.orderId = item.id;
          obj.created = filters.filteredDate(item.createdDate);
          obj.normalcreated = filters.normalDate(obj.created);
          obj.garments = item.garments ? item.garments.length : 0;
          obj.user = filters.name(item.customer);
          obj.customerId = item.customer.id;
          obj.createdByImg = item.storeUserPicture;
          obj.createdByName =
            item.storeUserFirstName + " " + item.storeUserLastName;
          obj.aliasId = item.aliasId;
          items.push(obj);
        });
      }
      return items;
    },
    rushArrivals() {
      let items = [];
      if (this.rushArrivalsDays === "next") {
        items = this.expectedData ? this.expectedData.rushArrivalsNext : [];
      } else {
        items = this.expectedData ? this.expectedData.rushArrivalsLast : [];
      }
      return items;
    },
    expectedArrivals() {
      let items = [];
      if (this.expectedArrivalsDays === "next") {
        items = this.expectedData ? this.expectedData.expectedArrivalsNext : [];
      } else {
        items = this.expectedData ? this.expectedData.expectedArrivalsLast : [];
      }
      return items;
    },
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomerWithNoLoading", // will setOngoingCustomer
    }),
    startCountdown() {
      // Update the value of daysLeft every second (1000 milliseconds)
      this.countdownInterval = setInterval(() => {
        if (this.daysLeft > 0) {
          this.daysLeft--;
        } else {
          // Optionally, you can handle what happens when daysLeft reaches zero
          clearInterval(this.countdownInterval);
          // For example, you can trigger an event or show a message
        }
      }, 1000);
    },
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
          created: filters.filteredDate(el.createdDate),
          Customer: `${el.order.customer.firstName} ${el.order.customer.lastName}`,
          garmentTypeName: el.form.compositeGarmentType
            ? el.form.compositeGarmentType.name
            : (el.form.garmentType && el.form.garmentType).name
            ? el.form.garmentType.name
            : "",
          garmentNumber: el.garmentNumber || "",
          orderId: el.order.id,
          aliasId: el.order.aliasId,
          customerId: el.order.customer.id,
        }));
        this.unSubmittedTotal = total;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },

    calcTimeOfDay() {
      const time = new Date().getHours();
      if (time < 12) {
        this.timeOfDay = "morning";
      } else if (time >= 12 && time < 16) {
        this.timeOfDay = "afternoon";
      } else {
        this.timeOfDay = "evening";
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
      this.$router.push("/customers/" + cust.id + "?tab=details");
    },
    itemRowHighlight(item) {
      const date = this.normalDate(item.expected_by);
      const comparingDate = new Date(date);
      const lasttendays = new Date(Date.now() + 864e6); //14days 12096e5
      return comparingDate < lasttendays && this.rushArrivalsDays === "next"
        ? "highlightRow"
        : null;
    },
    normalDate(date) {
      if (!date) return null;
      const [month, day, year] = date.split("/");
      return `${year}-${month}-${day}`;
    },
    addNewCustomer(cust) {
      if (!cust.isUserDeActive) {
        this.$router.push("/customers/" + cust.id + "?tab=orders");
      } else {
        const obj = {
          message:
            "Please contact your company administrator to see your customers",
          color: "error",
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
            " " +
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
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
