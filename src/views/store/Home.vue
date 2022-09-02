<template>
  <v-container>
    <!-- template if expiration date is present v-if="daysLeft" -->
    <template v-if="daysLeft">
      <v-row>
        <v-col :class="{ 'mb-n3': showInstallMessage }">
          <v-card outlined flat class="notice">
            <v-card-text>
              There are
              <span class="font-weight-bold">{{ daysLeft }} days</span>
              remaining in your free trial.
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <!-- template if iOS and no mobile app v-if="showInstallMessage"-->
    <template v-if="showInstallMessage">
      <v-row>
        <v-col>
          <v-card outlined flat class="notice">
            <v-card-text>
              For the best experience, install the MTMPRO mobile app on this
              iPhone or iPad: Open MTMPRO in Safari. Tap
              <v-icon
                color="blue"
                size="20"
                class="mt-n1"
                style="margin-left: 3px; margin-right: 3px"
                >mdi-export-variant</v-icon
              >
              then 'Add to homescreen'
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>
    <v-row class="pt-7"
      ><v-col>
        <div class="d-flex align-center">
          <v-btn
            elevation="0"
            color="primary"
            @click="$refs.DialogCustomerInfo.open()"
            class="mr-2"
          >
            <v-icon dark left size="18">mdi-plus</v-icon>Add Client</v-btn
          >
          <v-btn
            elevation="0"
            color="primary"
            @click="$refs.DialogAddOrder.open()"
          >
            <v-icon dark left size="17">mdi-plus</v-icon>Add Order</v-btn
          >
          <v-card-text
            class="v-card__text ml-4 d-flex pa-0 grey--text font-italic"
            >Good {{ timeOfDay }},
            {{
              this.$auth.user["https://api.mtmpro.com/firstName"]
            }}</v-card-text
          >
        </div>
      </v-col></v-row
    >

    <v-row class="mt-3">
      <v-col class="col-sm-12 col-md-6">
        <v-card outlined class="hover-card-outline">
          <v-card-title class="title">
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
              :footer-props="{
                prevIcon: 'mdi-arrow-left',
                nextIcon: 'mdi-arrow-right',
              }"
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
        <v-card outlined class="hover-card-outline">
          <v-row no-gutters>
            <v-col md="8" sm="8">
              <v-card-title class="title"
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
              :footer-props="{
                prevIcon: 'mdi-arrow-left',
                nextIcon: 'mdi-arrow-right',
              }"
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
        <v-card outlined class="hover-card-outline">
          <v-row no-gutters>
            <v-col md="12" sm="12">
              <v-card-title class="title"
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
                    >Garments that have not been submitted for production within
                    the last 30 days.</span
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
              :footer-props="{
                prevIcon: 'mdi-arrow-left',
                nextIcon: 'mdi-arrow-right',
              }"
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
        <v-card outlined class="hover-card-outline">
          <v-row no-gutters>
            <v-col md="8" sm="8">
              <v-card-title class="title"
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
                    >Garments with a 'Rush' priority that also have an upcoming
                    'Need by' date</span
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
              :footer-props="{
                prevIcon: 'mdi-arrow-left',
                nextIcon: 'mdi-arrow-right',
              }"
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
        <v-card outlined class="hover-card-outline">
          <v-row no-gutters>
            <v-col md="8" sm="8">
              <v-card-title class="title"
                >Expected Arrivals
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
              :footer-props="{
                prevIcon: 'mdi-arrow-left',
                nextIcon: 'mdi-arrow-right',
              }"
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

      <!-- <v-col class="col-sm-12 col-md-6">
        Upcoming Birthdays
        <v-card outlined class="hover-card-outline">
          <v-row no-gutters>
            <v-col md="8" sm="8">
              <v-card-title>Birthdays</v-card-title>
            </v-col>
            <v-col md="4" sm="4">
              <v-select
                solo
                flat
                dense
                v-model="birthdaysCustDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="pad-selector pr-3 pl-6"
              ></v-select>
            </v-col>
          </v-row>
          <v-card-text class="pt-0">
            <v-data-table
              :headers="headersbirthdaysCust"
              :items="birthdaysCust"
              :items-per-page="5"
              no-data-text="No upcoming birthdays"
              :mobile-breakpoint="200"
              :footer-props="{
                prevIcon: 'mdi-arrow-left',
                nextIcon: 'mdi-arrow-right',
              }"
            >
              <template v-slot:[`item.action`]="{ item }">
                <v-btn icon @click="routeToCustomerPage(item)" small>
                  <v-icon size="20">mdi-chevron-right</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
      -->
    </v-row>
    <DialogWelcome ref="welcome" />
    <DialogCustomerInfo
      ref="DialogCustomerInfo"
      @customerCreated="addNewCustomer"
    />
    <DialogAddOrder ref="DialogAddOrder" />
  </v-container>
</template>

<script>
import DialogCustomerInfo from "@/components/store/DialogCustomerInfo";
import DialogWelcome from "@/components/store/DialogWelcome";
import DialogAddOrder from "@/components/store/DialogAddOrder";
import { filters } from "@/utils/utils";
import { garmentStatuses } from "@/utils/utils";
import { mapGetters, mapActions } from "vuex";
export default {
  components: {
    DialogCustomerInfo,
    DialogAddOrder,
    DialogWelcome,
  },
  async created() {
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
      showWelcome: false,
      garmentStatuses,
      showInstallMessage: null,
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
        { text: "Clothier", value: "createdBy" },
        { text: "Client", value: "user" },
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
        { text: "Clothier", value: "Customer" },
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
        { text: "Client", value: "Customer" },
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
        { text: "Client", value: "Customer" },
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
        { text: "Client", value: "customer" },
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
      // rushArrivals: [],
    };
  },
  watch: {
    unSubmittedOptions() {
      this.getUnSubmittedGarments();
    },
  },
  async mounted() {
    if (this.$route.params.path == "welcome") {
      console.log("hi!");
      this.$refs.welcome.open();
    }
    this.calcTimeOfDay();
    this.checkIos();
    this.getIssuedGarments();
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
        const UserDate = this.expectedData.storeData.expirationDate;
        const ToDate = new Date();

        if (new Date(UserDate).getTime() <= ToDate.getTime()) {
          return diffDays;
        }
        const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
        const CurrentDate = new Date();
        const expirationDate = new Date(
          this.expectedData.storeData.expirationDate
        );
        const startDate = new Date(
          CurrentDate.getFullYear(),
          CurrentDate.getMonth(),
          CurrentDate.getDate()
        );
        const EndDate = new Date(
          expirationDate.getFullYear(),
          expirationDate.getMonth(),
          expirationDate.getDate()
        );
        diffDays = Math.round(Math.abs((startDate - EndDate) / oneDay));
      }
      return diffDays;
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
    // birthdaysCust() {
    //   let items = [];
    //   if (this.birthdaysCustDays === "next") {
    //     items = this.expectedData ? this.expectedData.customer30 : [];
    //   } else {
    //     items = this.expectedData ? this.expectedData.customerBefore30 : [];
    //   }
    //   let updatedArray = [];
    //   items.forEach((el) => {
    //     let obj = {};
    //     obj.id = el.id;
    //     obj.dob = filters.dobWithoutYr(el.dob);
    //     obj.customer = filters.name(el);
    //     updatedArray.push(obj);
    //   });
    //   return updatedArray;
    // },
    // issuedGarments() {
    //   return this.expectedData ? this.expectedData.issuedGarments : [];
    // },
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomerWithNoLoading", // will setOngoingCustomer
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
        this.unSubmittedData = [];
        garments.forEach((el) => {
          let obj = {};
          (obj.created = filters.filteredDate(el.createdDate)),
            (obj.Customer =
              el.order.customer.firstName + " " + el.order.customer.lastName),
            (obj.garmentTypeName = el.form.compositeGarmentType
              ? el.form.compositeGarmentType.name
              : (el.form.garmentType && el.form.garmentType).name
              ? el.form.garmentType.name
              : ""),
            (obj.garmentNumber = el.garmentNumber ? el.garmentNumber : ""),
            (obj.orderId = el.order.id),
            (obj.aliasId = el.order.aliasId);
          obj.customerId = el.order.customer.id;
          this.unSubmittedData.push(obj);
        });
        this.unSubmittedTotal = total;
        // this.unSubmittedData.sort((a, b) => {
        //   return new Date(b.created).getTime() - new Date(a.created).getTime();
        // });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    checkIos() {
      //Detects if device is on iOS
      const isIos = () => {
        return (
          [
            "iPad Simulator",
            "iPhone Simulator",
            "iPod Simulator",
            "iPad",
            "iPhone",
            "iPod",
          ].includes(navigator.platform) ||
          // iPad on iOS 13 detection
          (navigator.userAgent.includes("Mac") && "ontouchend" in document)
        );
      };
      // Detects if device is in standalone mode
      const isInStandaloneMode = () =>
        "standalone" in window.navigator && window.navigator.standalone;

      // Checks if should display install popup notification:
      if (isIos() && !isInStandaloneMode()) {
        this.showInstallMessage = true;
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
      this.$router.push("/clients/" + cust.id + "?tab=details");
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
        this.$router.push("/clients/" + cust.id + "?tab=orders");
      } else {
        const obj = {
          message:
            "Please contact your company administrator to see your clients",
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
