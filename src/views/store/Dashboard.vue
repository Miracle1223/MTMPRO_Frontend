<template>
  <v-container class="mt-n3">
    <template v-if="daysLeft">
      <!-- template if expiration date is present -->
      <v-row>
        <v-col>
          <v-alert
            outlined
            border="left"
            colored-border
            type="warning"
            class="py-7 text-subtitle-1 mb-2"
            icon="mdi-clock-fast"
            elevation="0"
          >
            There are
            <span class="font-weight-bold">{{ daysLeft }} days</span> remaining
            in your free trial.
            <a
              href="https://my.mtmpro.com/support-site#/"
              target="_blank"
              class="ml-1"
              >View Tutorials</a
            >
          </v-alert>
        </v-col>
      </v-row>
    </template>
    <template v-if="!$auth.user.picture">
      <!-- template if expiration date is present -->
      <v-row>
        <v-col>
          <v-alert
            outlined
            border="left"
            colored-border
            type="warning"
            class="pt-5 pb-5 text-subtitle-1 mb-2"
            icon="mdi-account-alert"
            elevation="0"
          >
            Add your profile picture or company logo for a more personalized
            experience
            <v-btn small depressed color="primary" class="mx-3" to="/profile"
              >Add Profile Image</v-btn
            >
          </v-alert>
        </v-col>
      </v-row>
    </template>
    <v-row>
      <v-col class="col-sm-12 col-md-6">
        <v-card outlined>
          <v-card-title class="pb-0">
            Good {{ timeOfDay }},
            {{ this.$auth.user["https://api.mtmpro.com/firstName"] }}
          </v-card-title>
          <v-card-text class="pt-0 pb-2 grey--text"
            >What would you like to do today?</v-card-text
          >
          <v-card-text style="min-height: 323px">
            <div
              v-if="!$auth.isStoreUser"
              class="py-4 px-6 mb-5 rounded-lg d-flex"
              style="background: rgba(60, 174, 127, .05);"
            >
              <div>
                <v-chip
                  small
                  label
                  color="success"
                  class="white--text"
                  style="margin-top:5px"
                  >New</v-chip
                >
              </div>

              <div class="ml-4 hover-links">
                Manage customer access for employees&nbsp;<br />
                <a
                  href="https://my.mtmpro.com/support-site#/187"
                  target="_blank"
                  >Learn more</a
                >
              </div>
            </div>
            <ul class="hover-links" style="line-height:1.9rem;">
              <li>
                <a href="https://my.mtmpro.com/support-site#/37" target="_blank"
                  >Download the Android or iOS app</a
                >
              </li>
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/107"
                  target="_blank"
                  >Customize order forms</a
                >
              </li>
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/109"
                  target="_blank"
                  >Save time with templates</a
                >
              </li>
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/130"
                  target="_blank"
                  >Duplicate garments</a
                >
              </li>
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/127"
                  target="_blank"
                  >Send orders directly to manufacturers</a
                >
              </li>
              <!-- <li>
                <a
                  href="https://my.mtmpro.com/support-site#/132"
                  target="_blank"
                  >Capture measurements with bluetooth keypad</a
                >
              </li> -->
              <!-- <li>
                <a
                  href="https://my.mtmpro.com/support-site#/127"
                  target="_blank"
                  >Send orders with one-click-send</a
                >
              </li> -->
              <li>
                <a href="https://my.mtmpro.com/support-site#/54" target="_blank"
                  >Lock a garment</a
                >
              </li>
              <!-- 
              <li>Save time with templates</li>
              <li>Manage client access for your employees</li>
              <li>Create an order</li>
              <li>Duplicating garments</li>
              <li>Capture measurements with bluetooth keypad</li>
              <li>Send orders with one-click-send</li>
              <li>Locking Garments</li>
              -->
            </ul>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col class="col-sm-12 col-md-6">
        <v-card outlined>
          <v-card-title class="pb-7">
            <v-icon size="30" class="dash-header-icons"
              >mdi-folder-open
            </v-icon>
            Recent Orders
          </v-card-title>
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
              <v-avatar size="30px">
                <img alt="Avatar" :src="cropAvatar(item.createdBy)" />
              </v-avatar>
            </template>

            <template v-slot:[`item.action`]="{ item }">
              <v-btn @click="routeToOrderPage(item)" icon>
                <v-icon size="22">mdi-chevron-right</v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
      <v-col class="col-sm-12 col-md-6">
        <v-card outlined>
          <v-row no-gutters class="pb-3">
            <v-col md="8" sm="8">
              <v-card-title> Upcoming Rush Orders</v-card-title>
            </v-col>
            <v-col md="4" sm="4">
              <v-select
                solo
                flat
                v-model="rushArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="pt-2 pr-3 pl-6"
                hide-details
              ></v-select>
            </v-col>
          </v-row>
          <v-data-table
            :headers="headersrushArrivals"
            :items="rushArrivals"
            sort-by="expected_by"
            :sort-asc="true"
            :items-per-page="5"
            no-data-text="No upcoming rush orders"
            :mobile-breakpoint="200"
            :item-class="itemRowHighlight"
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
        </v-card>
      </v-col>
      <v-col class="col-sm-12 col-md-6">
        <v-card outlined class="mb-3">
          <v-row no-gutters class="pb-3">
            <v-col md="8" sm="8">
              <v-card-title> Expected Arrivals</v-card-title>
            </v-col>
            <v-col md="4" sm="4">
              <v-select
                hide-details
                solo
                flat
                v-model="expectedArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="pt-2 pr-3 pl-6"
              ></v-select>
            </v-col>
          </v-row>
          <v-data-table
            :headers="headersexpectedArrivals"
            :items="expectedArrivals"
            :items-per-page="5"
            no-data-text="No expected arrivals"
            :mobile-breakpoint="200"
            sort-by="expected_by"
            :sort-asc="true"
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
        </v-card>
      </v-col>
      <v-col class="col-sm-12 col-md-6">
        <v-card outlined>
          <v-row no-gutters class="pb-3">
            <v-col md="8" sm="8">
              <v-card-title> Upcoming Birthdays</v-card-title>
            </v-col>
            <v-col md="4" sm="4">
              <v-select
                solo
                flat
                v-model="birthdaysCustDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="pt-2 pr-3 pl-6"
              ></v-select>
            </v-col>
          </v-row>
          <v-data-table
            :headers="headersbirthdaysCust"
            :items="birthdaysCust"
            :items-per-page="5"
            no-data-text="No upcoming birthdays"
            :mobile-breakpoint="200"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-btn icon @click="routeToCustomerPage(item)">
                <v-icon size="22">mdi-chevron-right</v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
    <!--<v-row>
      <v-col class="col-md-6">
        <v-card outlined class="mb-3">
          <v-card-title class="header title mb-5">
            <v-icon size="32" class="dash-header-icons">mdi-school </v-icon
            >Tutorials</v-card-title
          >
          <v-card-text>
            Hi!
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>-->
  </v-container>
</template>

<script>
import { filters } from "@/utils/utils";
import { mapGetters, mapActions } from "vuex";
export default {
  async created() {
    this.setLoading(true);
    try {
      const respStore = await this.$http.get(
        `/garment/storeGarments/${this.storeId}`
      );
      const respOrders = await this.$http.get(
        "/orders/store/" + parseInt(this.storeId) + "?limit=14"
      );
      this.orders = respOrders.data;
      this.expectedData = respStore.data;
      if (respStore.data.storeData) {
        const data = localStorage.getItem("storeName");
        if (!data) {
          localStorage.setItem("storeName", respStore.data.storeData.name);
          window.dispatchEvent(
            new CustomEvent("storeName-ls", {
              detail: {
                storage: localStorage.getItem("storeName")
              }
            })
          );
        }
      }
      this.setLoading(false);
    } catch (error) {
      const obj = {
        message: `${error.response.statusText}`,
        color: "error"
      };
      this.$root.openSnackbar(obj);
    }
  },
  data() {
    return {
      timeOfDay: null,
      expectedData: null,
      orders: null,
      defaultdays: [
        { text: "Next 30 days", value: "next" },
        { text: "Last 30 days", value: "last" }
      ],
      headersrecentOrders: [
        { text: "Created", value: "created" },
        { text: "Customer", value: "user" },
        { text: "Garments", value: "garments" },
        { text: "Sales Rep", value: "createdBy" },
        { text: "", value: "action", align: "right", sortable: false }
      ],
      headersrushArrivals: [
        { text: "Need By", value: "expected_by" },
        { text: "Customer", value: "Customer" },
        { text: "Garment", value: "garmentTypeName" },
        { text: "Order #", value: "garmentNumber" },
        { text: "", value: "action", align: "right" }
      ],
      headersexpectedArrivals: [
        { text: "Need By", value: "expected_by" },
        { text: "Customer", value: "Customer" },
        { text: "Garment", value: "garmentTypeName" },
        { text: "Order #", value: "garmentNumber" },
        { text: "", value: "action", align: "right" }
      ],
      headersbirthdaysCust: [
        { text: "Birthday", value: "dob" },
        { text: "Customer", value: "customer" },
        { text: "", value: "action", align: "right" }
      ],
      rushArrivalsDays: "next",
      expectedArrivalsDays: "next",
      birthdaysCustDays: "next"
    };
  },
  mounted() {
    this.calcTimeOfDay();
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
        this.orders.forEach(item => {
          let obj = {};
          obj.orderId = item.id;
          obj.created = filters.filteredDate(item.createdDate);
          obj.normalcreated = filters.normalDate(obj.created);
          obj.garments = item.garments ? item.garments.length : 0;
          obj.user = filters.name(item.customer);
          obj.customerId = item.customer.id;
          obj.createdBy = item.storeUserPicture;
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
    birthdaysCust() {
      let items = [];
      if (this.birthdaysCustDays === "next") {
        items = this.expectedData ? this.expectedData.customer30 : [];
      } else {
        items = this.expectedData ? this.expectedData.customerBefore30 : [];
      }
      let updatedArray = [];
      items.forEach(el => {
        let obj = {};
        obj.id = el.id;
        obj.dob = filters.dobWithoutYr(el.dob);
        obj.customer = filters.name(el);
        updatedArray.push(obj);
      });
      return updatedArray;
    }
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer" // will setOngoingCustomer
    }),
    cropAvatar(url) {
      const dynamicWidth = "c_fill,e_sharpen,h_70,w_70/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position)
      ].join("");
      return output;
    },
    calcTimeOfDay() {
      const time = new Date().getHours();
      if (time < 12) {
        this.timeOfDay = "Morning";
      } else if (time >= 12 && time < 16) {
        this.timeOfDay = "Afternoon";
      } else {
        this.timeOfDay = "Evening";
      }
    },
    async routeToOrderPage(param) {
      if (this.ongoingCustomer && Object.keys(this.ongoingCustomer).length) {
        this.$router.push(`/orders/${param.orderId}`);
      } else {
        await this.fetchCustomer({ customerId: param.customerId });
        this.$router.push(`/orders/${param.orderId}`);
      }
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
    }
  },
  filters
};
</script>

<style scoped lang="scss">
.v-alert.new::v-deep {
  .v-alert__icon.v-icon {
    font-size: 28px;
    margin-left: 4px;
    top: 8px;
  }
}
.v-alert:not(.new)::v-deep {
  border: thin solid rgba(0, 0, 0, 0.12) !important;
  background-color: #fff !important;

  .v-alert__icon.v-icon {
    font-size: 32px;
    margin-left: 16px;
    top: 2px;
  }
}
.v-data-table::v-deep {
  .v-data-footer {
    justify-content: flex-end;
  }
  .v-data-footer__select {
    display: none !important;
  }
  .v-data-table__wrapper {
    min-height: 288px;

    .highlightRow {
      color: var(--v-error-base);
      background: #fff6f6;
    }
    .highlightRow:hover {
      background: #fcefef !important;
    }
  }
}
.v-input::v-deep .v-select__selection--comma {
  overflow: visible;
}
.dash-header-icons {
  color: #d1d1d1 !important;
  margin-right: 15px;
  display: none !important;
}
</style>
