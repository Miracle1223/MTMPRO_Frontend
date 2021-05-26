<template>
  <v-container>
    <v-row>
      <v-col class="mb-4">
        <v-card outlined>
          <v-card-title class="headline title mb-4">Recent Orders</v-card-title>
          <v-data-table
            :headers="headersrecentOrders"
            :items="recentOrders"
            :items-per-page="5"
            no-data-text="No data"
            :mobile-breakpoint="200"
          >
            <template v-slot:[`item.createdBy`]="{ item }">
              <v-avatar size="32px">
                <img alt="Avatar" :src="item.createdBy" />
              </v-avatar>
            </template>

            <template v-slot:[`item.action`]="{ item }">
              <v-icon @click="routeToOrderPage(item)" small class="mr-2"
                >mdi-chevron-right</v-icon
              >
            </template>
          </v-data-table>
        </v-card>
      </v-col>
      <v-col class="mb-4">
        <v-card outlined>
          <div class="d-flex tableHeadingHeight mb-4">
            <v-card-title class="headline title"
              >Expected Rush Arrivals</v-card-title
            >
            <v-spacer></v-spacer>
            <v-col cols="4">
              <v-select
                v-model="rushArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="mt-n2 pr-4"
              ></v-select>
            </v-col>
          </div>
          <v-data-table
            :headers="headersrushArrivals"
            :items="rushArrivals"
            :items-per-page="5"
            no-data-text="No data"
            :mobile-breakpoint="200"
            :item-class="itemRowHighlight"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-icon @click="routeToOrderPage(item)" small class="mr-2"
                >mdi-chevron-right</v-icon
              >
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-card outlined class="mb-4">
          <div class="d-flex tableHeadingHeight mb-4">
            <v-card-title class="header title">Expected Arrivals</v-card-title>
            <v-spacer></v-spacer>
            <v-col>
              <v-select
                v-model="expectedArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="mt-n2 pr-4"
              ></v-select>
            </v-col>
          </div>
          <v-data-table
            :headers="headersexpectedArrivals"
            :items="expectedArrivals"
            :items-per-page="5"
            no-data-text="No data"
            :mobile-breakpoint="200"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-icon @click="routeToOrderPage(item)" small class="mr-2"
                >mdi-chevron-right</v-icon
              >
            </template>
          </v-data-table>
        </v-card>
      </v-col>
      <v-col>
        <v-card outlined>
          <div class="d-flex tableHeadingHeight mb-4">
            <v-card-title class="headline title"
              >Upcoming Birthdays</v-card-title
            >
            <v-spacer></v-spacer>
            <v-col>
              <v-select
                v-model="birthdaysCustDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                class="mt-n2 mr-4"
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
              <v-icon @click="routeToCustomerPage(item)" small class="mr-2"
                >mdi-chevron-right</v-icon
              >
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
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
        { text: "", value: "action", align: "right" }
      ],
      headersrushArrivals: [
        { text: "Need By", value: "expected_by" },
        { text: "Customer", value: "Customer" },
        { text: "Garments", value: "garmentTypeName" },
        { text: "Garment#", value: "garmentNumber" },
        { text: "", value: "action", align: "right" }
      ],
      headersexpectedArrivals: [
        { text: "Need By", value: "expected_by" },
        { text: "Customer", value: "Customer" },
        { text: "Garments", value: "garmentTypeName" },
        { text: "Garment#", value: "garmentNumber" },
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
      const date = filters.normalDate(item.expected_by);
      const comparingDate = new Date(date);
      const lastfourteendays = new Date(Date.now() + 12096e5);
      return comparingDate < lastfourteendays &&
        this.rushArrivalsDays === "next"
        ? "highlightRow"
        : null;
    }
  }
};
</script>

<style scoped lang="scss">
.v-data-table::v-deep .v-data-table__wrapper {
  min-height: 288px;
}
.tableHeadingHeight {
  max-height: 64px;
}
</style>
<style lang="css">
.highlightRow {
  color: red;
}
</style>
