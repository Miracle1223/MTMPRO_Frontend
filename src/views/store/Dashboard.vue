<template>
  <v-container>
    <v-row>
      <v-col>
        <v-card>
          <v-card-title>Recent Orders</v-card-title>
          <v-data-table
            :headers="headersrecentOrders"
            :items="recentOrders"
            :items-per-page="5"
            no-data-text="No data"
            :mobile-breakpoint="200"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-icon small class="mr-2">mdi-chevron-right</v-icon>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
      <v-col>
        <v-card>
          <div class="d-flex align-baseline">
            <v-card-title>Expected Rush Arrivals</v-card-title>
            <v-spacer></v-spacer>
            <v-col cols="4">
              <v-select
                v-model="rushArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                solo
              ></v-select>
            </v-col>
          </div>
          <v-data-table
            :headers="headersrushArrivals"
            :items="rushArrivals"
            :items-per-page="5"
            no-data-text="No data"
            :mobile-breakpoint="200"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-icon small class="mr-2">mdi-chevron-right</v-icon>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-card>
          <div class="d-flex align-baseline">
            <v-card-title>Expected Arrivals</v-card-title>
            <v-spacer></v-spacer>
            <v-col>
              <v-select
                v-model="expectedArrivalsDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                solo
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
              <v-icon small class="mr-2">mdi-chevron-right</v-icon>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
      <v-col>
        <v-card>
          <div class="d-flex align-baseline">
            <v-card-title>Upcoming Birthdays</v-card-title>
            <v-spacer></v-spacer>
            <v-col>
              <v-select
                v-model="birthdaysCustDays"
                item-text="text"
                item-value="value"
                :items="defaultdays"
                solo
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
              <v-icon small class="mr-2">mdi-chevron-right</v-icon>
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
      const respCust = await this.$http.get(
        `/customers?storeId=${this.storeId}`
      );
      const respOrders = await this.$http.get(
        "/orders/store/" + parseInt(this.storeId)
      );
      this.orders = respOrders.data;
      this.customers = respCust.data;
      this.expectedData = respStore.data;
      // console.log(this.expectedData)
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
      customers: null,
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
        { text: "Need By", value: "" },
        { text: "Customer", value: "" },
        { text: "Garments", value: "" },
        { text: "Garment#", value: "" },
        { text: "", value: "action", align: "right" }
      ],
      rushArrivals: [],
      headersexpectedArrivals: [
        { text: "Need By", value: "" },
        { text: "Customer", value: "" },
        { text: "Garments", value: "" },
        { text: "Garment#", value: "" },
        { text: "", value: "action", align: "right" }
      ],
      expectedArrivals: [],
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
    ...mapGetters(["storeId"]),
    recentOrders() {
      let items = [];
      if (this.orders && this.orders.length) {
        this.orders.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            (obj.created = filters.filteredDate(item.createdDate));
          obj.normalcreated = filters.normalDate(obj.created);
          obj.garments = item.garments ? item.garments.length : 0;
          obj.user = filters.name(item.customer);
          obj.createdBy =
            item.storeUserFirstName + " " + item.storeUserLastName;
          items.push(obj);
        });
        return items;
      } else {
        return items;
      }
    },
    birthdaysCust() {
      let items = [];
      if (this.customers && this.customers.length) {
        this.customers.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            (obj.dob = item.dob ? filters.dobWithoutYr(item.dob) : "N/A");
          obj.customer = filters.name(item);
          items.push(obj);
        });
        return items;
      } else {
        return items;
      }
    }
  },
  methods: {
    ...mapActions(["setLoading"])
  }
};
</script>

<style scoped lang="scss"></style>
