<template>
  <div>
    <v-navigation-drawer
      width="230"
      class="custom-scroll"
      app
      permanent
      clipped
      style="border-right: 1px solid rgba(0, 0, 0, 0.12)"
    >
      <v-card flat>
        <v-card-text
          class="pl-4 pb-1"
          style="
            font-size: 0.8rem;
            letter-spacing: 0.12rem;
            text-transform: uppercase;
          "
          >Filters</v-card-text
        >
        <v-card-text class="px-3 pt-0 pb-0">
          <!-- Search -->
          <v-tooltip bottom>
            <template v-slot:activator="{ on }">
              <v-text-field
                class="mb-2"
                outlined
                placeholder="Search"
                v-model="search"
                hide-details
                dense
                clearable
                v-on="on"
              ></v-text-field>
            </template>
            <span style="line-height: 1.3rem">
              Search by:
              <ul>
                <li>Customer Name</li>
                <li>Garment Type</li>
                <li>Garment #</li>
                <li>Fabric Source</li>
                <li>Fabric #</li>
              </ul></span
            >
          </v-tooltip>
          <!-- Created Date -->

          <v-menu
            ref="expectedBymenu"
            v-model="expectedBymenu"
            :close-on-content-click="false"
            :return-value.sync="dates"
            transition="slide-y"
          >
            <template v-slot:activator="{ on }">
              <v-text-field
                outlined
                class="mb-2"
                clearable
                dense
                v-model="dateRangeText"
                placeholder="Date Range"
                readonly
                hide-details
                @click:clear="clearInput()"
                v-on="on"
              >
              </v-text-field>
            </template>
            <v-date-picker range color="accent" v-model="dates" no-title>
              <v-card-actions class="text-right">
                <v-btn
                  depressed
                  small
                  color="primary"
                  @click="getDateRange(dates)"
                  >OK</v-btn
                >
                <v-btn text color="primary" @click="cancelDateRange()" small
                  >Cancel</v-btn
                >
              </v-card-actions>
            </v-date-picker>
          </v-menu>

          <!-- User Dropdown -->
          <v-select
            outlined
            v-if="!UserFilter || $auth.isGlobalAdmin || $auth.isStoreAdmin"
            :items="users"
            item-text="name"
            item-value="id"
            v-model="selectedUserId"
            autocomplete
            placeholder="User"
            hide-details
            dense
            clearable
            :menu-props="{ offsetY: true }"
            class="mb-2"
          ></v-select>

          <!-- Checkbox -->
          <v-checkbox
            v-model="selected"
            value="Not Submitted"
            dense
            flat
            color="primary"
            inset
            hide-details
            class="mt-0"
          >
            <template v-slot:label>
              Not submitted
              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-icon v-on="on">mdi-information-outline</v-icon>
                </template>
                <span>Tooltip</span>
              </v-tooltip>
            </template>
          </v-checkbox>
          <v-checkbox
            v-model="selected"
            dense
            flat
            color="primary"
            inset
            hide-details
            label="Rush"
            value="Rush"
            class="mt-0 pt-0"
          ></v-checkbox>
          <v-checkbox
            v-model="selected"
            dense
            flat
            color="primary"
            inset
            hide-details
            label="Unlocked"
            value="Unlocked"
            class="mt-0 pt-0"
          ></v-checkbox>
        </v-card-text>
        <v-card-text
          class="pl-4 pb-1"
          style="
            font-size: 0.8rem;
            letter-spacing: 0.12rem;
            text-transform: uppercase;
          "
          >Status</v-card-text
        >
        <v-card-text class="px-3 pt-0">
          <v-checkbox
            class="mt-0 pt-0"
            dense
            flat
            color="primary"
            inset
            hide-details
            label="Status"
          ></v-checkbox>
        </v-card-text>
      </v-card>
    </v-navigation-drawer>
    <v-container>
      <v-card flat>
        <v-card-title class="headline pb-7">Garments</v-card-title>
        <v-card-text class="pt-0">
          <v-data-table
            :headers="header"
            :items="items"
            :items-per-page="25"
            :search="search"
            flat
            no-data-text="No Data"
          >
            <template v-slot:expanded-item="{ headers, item }">
              <td :colspan="headers.length">More info about {{ item.name }}</td>
            </template>
            <template v-slot:[`item.fabric`]="{ item }">
              <div class="d-flex align-center">
                <div>
                  <v-menu
                    offset-x
                    open-on-hover
                    nudge-top="96"
                    transition="slide-x-transition"
                  >
                    <template v-slot:activator="{ on, attrs }">
                      <v-avatar
                        tile
                        size="42"
                        class="swatch"
                        v-if="item.fabric.fabricImage"
                        v-on="on"
                        v-bind="attrs"
                      >
                        <img :src="UpdateFabricURL(item.fabric.fabricImage)" />
                      </v-avatar>
                      <v-avatar
                        tile
                        size="42"
                        color="grey lighten-2"
                        class="swatch"
                        v-else
                        ><img class="img-optimize"
                      /></v-avatar>
                    </template>
                    <v-card
                      height="230"
                      width="230"
                      :img="item.fabric.fabricImage"
                    ></v-card>
                  </v-menu>
                </div>
                <div v-if="$vuetify.breakpoint.smAndUp" class="ml-2">
                  <div>{{ item.fabricName }}</div>
                  <div>{{ item.fabricNumber }}</div>
                </div>
              </div>
            </template>
            <template v-slot:[`item.status`]="{ item }">
              <v-chip
                dark
                small
                label
                :color="item.statuses.color"
                v-if="item.statuses"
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
                      item.form.manufacturer.name
                  )
                "
              >
                <v-icon
                  left
                  size="14"
                  style="opacity: 0.5"
                  v-if="item.statuses"
                  >{{ item.statuses.icon }}</v-icon
                >
                <span> {{ item.statuses.name }}</span>
              </v-chip>
            </template>
            <template v-slot:[`item.createdBy`]="{ item }">
              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-avatar size="28" v-on="on">
                    <img
                      alt="Avatar"
                      :src="item.createdBy"
                      class="img-optimize user"
                    />
                  </v-avatar>
                </template>
                <span>{{ item.createdByName }}</span>
              </v-tooltip>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-menu offset-x left transition="slide-x-reverse-transition">
                <template v-slot:activator="{ on: onMenu }">
                  <v-btn
                    icon
                    :small="$vuetify.breakpoint.smAndUp"
                    class="float-right"
                    v-on="onMenu"
                  >
                    <v-icon size="20">mdi-dots-vertical</v-icon>
                  </v-btn>
                </template>
                <v-card>
                  <v-list dense>
                    <v-list-item
                      class="pl-4 pr-10"
                      @click="navToOrderDetail(item.order, item.customer_id)"
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-file-document-outline</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Preview Garment</v-list-item-title>
                    </v-list-item>
                    <v-list-item
                      class="pl-4 pr-10"
                      @click="navToOrderDetail(item.order, item.customer_id)"
                    >
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-folder-open-outline</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Go to Order</v-list-item-title>
                    </v-list-item>
                    <v-list-item class="pl-4 pr-10">
                      <v-list-item-icon class="mr-3">
                        <v-icon size="19">mdi-tray-arrow-down</v-icon>
                      </v-list-item-icon>
                      <v-list-item-title>Download PDF</v-list-item-title>
                    </v-list-item>
                  </v-list>
                </v-card>
              </v-menu>
            </template>

            <!-- <template v-slot:[`item.status`]="{ item }">
                <v-chip
                  outlined
                  small
                  label
                  color="blue"
                  @click="$refs.garmentStatusTimeline.open()"
                >
                  Status Label
                </v-chip>
              </template> -->
          </v-data-table>
        </v-card-text>
      </v-card>
      <GarmentStatusTimeline
        ref="garmentStatusTimeline"
        @fetch-data="fetchData"
      />
    </v-container>
  </div>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
import GarmentStatusTimeline from "@/components/store/status/GarmentStatusTimeline";
export default {
  name: "Garments",
  components: {
    GarmentStatusTimeline,
  },
  created() {
    this.fetchAllOrders();
    this.getStoreUsers();
  },
  data() {
    return {
      modelPlaceholder: null,
      showFilters: false,
      header: [
        { text: "Date", value: "created" },
        { text: "User", value: "createdBy" },
        { text: "Client Name", value: "customer" },
        { text: "Garment", value: "garmentType" },
        // { text: "Manf", value: "manf" },
        { text: "Garment #", value: "garmentNumber" },
        { text: "Fabric", value: "fabric" },
        { text: "Fabric Source", value: "fabricName", align: " d-none" },
        { text: "Fabric #", value: "fabricNumber", align: " d-none" },
        { text: "Need By", value: "expectedBy" },
        { text: "Status", value: "status" },
        { text: "Days in Status", value: "garment.status_date" },
        { text: false, value: "action", sortable: false, width: 26 },
      ],
      orders: [],
      users: [],
      search: "",
      dates: [],
      dateRangeText: "",
      value: "",
      selectedUserId: "",
      expectedBymenu: false,
      UserFilter: true,
      statuses: [
        { name: "New", color: "#4b7c77", icon: "mdi-hexagram" },
        {
          name: "Garment Submitted",
          color: "#353f54",
          icon: "mdi-email-check-outline",
        },
        {
          name: "Fabric Ordered",
          color: "#363f57",
          icon: "mdi-clipboard-check-outline",
        },
        { name: "Fabric Shipped", color: "#363f57", icon: "mdi-cube-send" },
        { name: "In Production", color: "#596679", icon: "mdi-content-cut" },
        {
          name: "In Rush Production",
          color: "#672635",
          icon: "mdi-clock-alert-outline",
        },
        { name: "Shipped from Mfr", color: "#333333", icon: "mdi-airplane" },
        {
          name: "Received at Store",
          color: "#25363e",
          icon: "mdi-package-variant",
        },
        {
          name: "Fitting Scheduled",
          color: "#333333",
          icon: "mdi-calendar-star",
        },
        {
          name: "Second Fitting Shipped to Mfr",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Second Fitting in Production",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Second Fitting Shipped from Mfr",
          color: "#333333",
          icon: "mdi-package-variant-closed",
        },
        {
          name: "Second Fitting Received at Store",
          color: "#516658",
          icon: "mdi-package-variant",
        },
        { name: "In Alterations", color: "#887227", icon: "mdi-tag-outline" },
        {
          name: "Alterations Complete",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Shipped to Client",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Delivered to Client",
          color: "#333333",
          icon: "mdi-check-bold",
        },
        { name: "Problem", color: "#333333", icon: "mdi-alert" },
        { name: "Question", color: "#333333", icon: "mdi-help-rhombus" },
        { name: "Hold", color: "#333333", icon: "mdi-pause" },
        { name: "Cancelled", color: "#333333", icon: "mdi-cancel" },
      ],
      selected: [],
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    items() {
      let items = [];
      if (this.orders.length || this.selected.length) {
        this.orders.forEach((item) => {
          let obj = {};
          (obj.order = item.order),
            (obj.created = this.normalDate1(item.order.orderDate));
          obj.garmentId = item.id;
          obj.submittedUser = item.submittedUser;
          obj.status = item.statusWorkflow;
          obj.statuses = this.statuses.find(
            (o) => o.name.toUpperCase() === item.statusWorkflow.toUpperCase()
          );
          obj.fabricName = item.fabric_source;
          obj.fabricNumber = item.fabric_number;
          obj.fabric = { fabricImage: item.garmentImage };
          obj.garmentNumber = item.garmentNumber ? item.garmentNumber : "";
          obj.customer_id = item.order.customer.id;
          obj.expectedBy = item.expected_by;
          obj.garmentType = item.form
            ? item.form.garmentType
              ? item.form.garmentType.name
              : item.form.compositeGarmentType.name
            : item.garmentTypeName;
          obj.customer =
            item.order.customer.firstName + " " + item.order.customer.lastName;
          obj.storeUserId = item.order ? item.order.storeUserId : "";
          obj.createdBy = item.storeUserPicture;
          obj.createdByName =
            item.storeUserFirstName + " " + item.storeUserLastName;
          obj.garmentStatus = item.garmentStatus;
          obj.priority = item.priority;
          obj.productionStatus = item.productionStatus;
          obj.form = item.form;
          items.push(obj);
        });
        if (this.selectedUserId) {
          let filteredItem = [];
          items.forEach((element) => {
            if (element.storeUserId === this.selectedUserId) {
              filteredItem.push(element);
            }
          });
          items = filteredItem;
        }

        if (this.selected.length) {
          let filtercheckboxItems = [];
          if (this.selected.indexOf("Not Submitted") > -1) {
            filtercheckboxItems = items.filter(
              (el) => el.productionStatus !== "Submitted"
            );
            items = filtercheckboxItems;
          }
          if (this.selected.indexOf("Rush") > -1) {
            filtercheckboxItems = items.filter((el) => el.priority === "rush");
            items = filtercheckboxItems;
          }
          if (this.selected.indexOf("Unlocked") > -1) {
            filtercheckboxItems = items.filter(
              (el) => el.garmentStatus !== "locked"
            );
            items = filtercheckboxItems;
          }
        }

        if (this.dates && this.dates.length) {
          if (this.dates.length == 1) {
            let d1 = new Date(this.dates[0]);

            let filterArray = [];
            items.forEach((element) => {
              const fDate = this.normalDate(element.created);
              const orderDate = new Date(fDate);
              if (orderDate.getTime() == d1.getTime()) {
                filterArray.push(element);
              }
            });
            items = filterArray;
          } else if (this.dates.length == 2) {
            let d1 = new Date(this.dates[0]);
            let d2 = new Date(this.dates[1]);
            if (d1.getTime() > d2.getTime()) {
              const temp = d1;
              d1 = d2;
              d2 = temp;
            }
            let filterArray = [];
            items.forEach((element) => {
              const fDate = this.normalDate(element.created);
              const orderDate = new Date(fDate);
              if (
                orderDate.getTime() >= d1.getTime() &&
                orderDate.getTime() <= d2.getTime()
              ) {
                filterArray.push(element);
              }
            });
            items = filterArray;
          }
        }
        items.sort((a, b) => {
          return new Date(b.created).getTime() - new Date(a.created).getTime();
        });
        return items;
      } else {
        return items;
      }
    },
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer",
    }),
    normalDate(date) {
      if (!date) return null;
      const [month, day, year] = date.split("/");
      return `${year}-${month}-${day}`;
    },
    normalDate1(date) {
      if (!date) return null;
      let [month, day, year] = date.split("/");
      let removeZero = (str) => (str[0] == "0" ? str.substring(1) : str);

      month = removeZero(month);
      day = removeZero(day);
      year = year.substr(-2);

      return `${month}/${day}/${year}`;
    },
    getDateRange(dateValues) {
      const vm = this;
      vm.$refs.expectedBymenu.save(dateValues);

      const newValues = dateValues.map((date) => {
        const [year, month, day] = date.split("-");
        const formattedYear = year.substr(-2);
        return `${month}/${day}/${formattedYear}`;
      });

      vm.dateRangeText = newValues.join(" - ");
    },
    cancelDateRange() {
      const vm = this;
      vm.expectedBymenu = false;
    },
    clearInput() {
      const vm = this;
      vm.dateRangeText = "";
      vm.dates = [];
    },
    async fetchAllOrders() {
      const vm = this;
      vm.setLoading(true);
      try {
        const resp = await vm.$http.get(
          "/garment/store/" + parseInt(vm.storeId)
        );
        vm.orders = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      } finally {
        vm.setLoading(false);
      }
    },
    //Get store user data
    async getStoreUsers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/users/${vm.storeId}`);
        let filteredData = [];
        resp.data.forEach((el) => {
          if (el.user_id === this.$auth.user.sub) {
            this.UserFilter = el.isActive;
          }
          let obj = {};
          obj["name"] =
            el.user_metadata.firstName + " " + el.user_metadata.lastName;
          obj["id"] = el.user_id;
          filteredData.push(obj);
        });
        vm.users = filteredData;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async navToOrderDetail(order, customer_id) {
      localStorage.setItem("orderId", order.id);
      if (
        this.ongoingCustomer &&
        Object.keys(this.ongoingCustomer).length &&
        this.ongoingCustomer.id === customer_id
      ) {
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      } else {
        await this.fetchCustomer({ customerId: customer_id });
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      }
    },
    UpdateFabricURL(url) {
      const dynamicWidth = "w_200,f_auto,q_auto:eco,e_sharpen/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
    fetchData() {
      this.fetchAllOrders();
      this.getStoreUsers();
    },
  },
};
</script>

<style scoped lang="scss">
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
.swatch {
  margin: 1px 0;
  // border-radius: 5px !important;
}
// .v-data-table::v-deep {
//   td,
//   th {
//   padding: 0 !important;
//   }
//   tr {
//   cursor: pointer;
//   }
// }
</style>
