<template>
  <v-container class="mt-n2">
    <template v-if="daysLeft">
      <!-- template if expiration date is present -->
      <v-row>
        <v-col>
          <v-alert
            outlined
            border="left"
            colored-border
            type="warning"
            class="py-7 text-subtitle-1 mb-3"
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
    <v-row>
      <v-col class="mb-3">
        <v-card outlined>
          <v-card-title class="headline title mb-4">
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
            no-data-text="No data"
            :mobile-breakpoint="200"
          >
            <template v-slot:[`item.createdBy`]="{ item }">
              <v-avatar size="30px">
                <img alt="Avatar" :src="item.createdBy" />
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
      <v-col class="mb-3">
        <v-card outlined>
          <div class="d-flex tableHeadingHeight mb-4">
            <v-card-title class="headline title">
              <v-icon size="30" class="dash-header-icons"
                >mdi-calendar-alert
              </v-icon>
              Upcoming Rush Orders</v-card-title
            >
            <v-spacer></v-spacer>
            <v-col class="col-md-4">
              <v-select
                solo
                flat
                v-model="rushArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="mt-n1 pr-4"
              ></v-select>
            </v-col>
          </div>
          <v-data-table
            :headers="headersrushArrivals"
            :items="rushArrivals"
            sort-by="expected_by"
            :sort-asc="true"
            :items-per-page="5"
            no-data-text="No data"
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
    </v-row>
    <v-row>
      <v-col>
        <v-card outlined class="mb-3">
          <div class="d-flex tableHeadingHeight mb-4">
            <v-card-title class="header title">
              <v-icon size="32" class="dash-header-icons"
                >mdi-calendar-clock </v-icon
              >Expected Arrivals</v-card-title
            >
            <v-spacer></v-spacer>
            <v-col class="col-md-4">
              <v-select
                solo
                flat
                v-model="expectedArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="mt-n1 pr-4"
              ></v-select>
            </v-col>
          </div>
          <v-data-table
            :headers="headersexpectedArrivals"
            :items="expectedArrivals"
            :items-per-page="5"
            no-data-text="No data"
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
      <v-col class="mb-3">
        <v-card outlined>
          <div class="d-flex tableHeadingHeight mb-4">
            <v-card-title class="headline title">
              <v-icon size="30" class="dash-header-icons"
                >mdi-glass-cocktail </v-icon
              >Upcoming Birthdays</v-card-title
            >
            <v-spacer></v-spacer>
            <v-col class="col-md-4">
              <v-select
                solo
                flat
                v-model="birthdaysCustDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="mt-n1 mr-4"
              ></v-select>
            </v-col>
          </div>
          <v-data-table
            :headers="headersbirthdaysCust"
            :items="birthdaysCust"
            :items-per-page="5"
            no-data-text="No data"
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
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    daysLeft() {
      let diffDays = 0;
      if (
        this.expectedData &&
        this.expectedData.storeData &&
        this.expectedData.storeData.expirationDate !== "not available"
      ) {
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
.v-alert::v-deep {
  border: thin solid rgba(0, 0, 0, 0.12) !important;
  background-color: #fff !important;

  .v-alert__icon.v-icon {
    font-size: 32px;
    margin-left: 16px;
    top: 2px;
  }
}
.v-data-table::v-deep .v-data-table__wrapper {
  min-height: 288px;

  .highlightRow {
    color: var(--v-error-base);
    background: #fff6f6;
  }
  .highlightRow:hover {
    background: #fcefef !important;
  }
}
.v-input::v-deep .v-select__selection--comma {
  overflow: visible;
}
.tableHeadingHeight {
  max-height: 64px;
}
.dash-header-icons {
  color: #d1d1d1 !important;
  margin-right: 15px;
  display: none !important;
}
</style>
