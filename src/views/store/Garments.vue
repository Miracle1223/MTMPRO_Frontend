<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-7">Garments</v-card-title>
      <v-card-text class="pb-0">
        <!-- <v-row>
          <v-col class="col-12 col-md-4 col-sm-4 col-xs-12">
            <div class="d-flex align-center">

              <v-tooltip bottom>
                <template v-slot:activator="{ on }">
                  <v-btn
                    elevation="0"
                    class="primary--text"
                    icon
                    outlined
                    v-on="on"
                    @click="showFilters = !showFilters"
                    ><v-icon size="19">mdi-filter-variant</v-icon></v-btn
                  ></template
                ><span>Filters</span>
              </v-tooltip>
            </div>
          </v-col>
        </v-row> -->
        <!-- Filters -->
        <v-slide-y-transition>
          <v-card flat class="mt-2 mb-3 background">
            <v-card-text>
              <v-row class="mx-n5">
                <!-- Search -->
                <v-col class="col-12 col-md-3 col-sm-3 col-xs-12"
                  ><v-tooltip bottom>
                    <template v-slot:activator="{ on }">
                      <v-text-field
                        outlined
                        :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-2'"
                        placeholder="Search Garments"
                        v-model="search"
                        hide-details
                        prepend-inner-icon="mdi-magnify"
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
                  </v-tooltip></v-col
                >
                <!-- Created Date -->
                <v-col class="col-12 col-md-3 col-sm-3 col-xs-12">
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
                        :class="$vuetify.breakpoint.smAndUp ? '' : 'mb-2'"
                        clearable
                        dense
                        v-model="dateRangeText"
                        placeholder="Date Range"
                        prepend-inner-icon="mdi-calendar"
                        readonly
                        hide-details
                        @click:clear="clearInput()"
                        v-on="on"
                      >
                      </v-text-field>
                    </template>
                    <v-date-picker
                      range
                      color="accent"
                      v-model="dates"
                      no-title
                    >
                      <v-card-actions class="text-right">
                        <v-btn
                          depressed
                          small
                          color="primary"
                          @click="getDateRange(dates)"
                          >OK</v-btn
                        >
                        <v-btn
                          text
                          color="primary"
                          @click="cancelDateRange()"
                          small
                          >Cancel</v-btn
                        >
                      </v-card-actions>
                    </v-date-picker>
                  </v-menu>
                </v-col>
                <!-- Status -->
                <v-col class="col-12 col-md-3 col-sm-3 col-xs-12">
                  <v-select
                    outlined
                    v-model="value"
                    autocomplete
                    placeholder="Status"
                    hide-details
                    dense
                    prepend-inner-icon="mdi-timeline-text-outline"
                  ></v-select
                ></v-col>
                <!-- Creator -->
                <v-col class="col-12 col-md-3 col-sm-3 col-xs-12">
                  <v-select
                    outlined
                    v-if="
                      !UserFilter || $auth.isGlobalAdmin || $auth.isStoreAdmin
                    "
                    :items="users"
                    item-text="name"
                    item-value="id"
                    v-model="selectedUserId"
                    autocomplete
                    placeholder="Creator"
                    hide-details
                    dense
                    clearable
                    :menu-props="{ offsetY: true }"
                    prepend-inner-icon="mdi-account-search"
                    :class="$vuetify.breakpoint.smAndUp ? '' : 'mb-2'"
                  ></v-select>
                </v-col>
              </v-row>
              <v-row class="mt-0">
                <v-col class="col-12 col-md-2 col-sm-2 col-xs-6">
                  <v-checkbox
                    v-model="selected"
                    value="Not Submitted"
                    dense
                    flat
                    color="primary"
                    inset
                    hide-details
                  >
                    <template v-slot:label>
                      Not submitted
                      <!-- <v-tooltip bottom>
                        <template v-slot:activator="{ on }">
                          <v-icon v-on="on">mdi-information-outline</v-icon>
                        </template>
                        <span>Tooltip</span>
                      </v-tooltip> -->
                    </template>
                  </v-checkbox>
                </v-col>
                <v-col class="col-12 col-md-2 col-sm-2 col-xs-6">
                  <v-checkbox
                    v-model="selected"
                    class="d-flex"
                    dense
                    flat
                    color="primary"
                    inset
                    hide-details
                    label="Rush"
                    value="Rush"
                  ></v-checkbox>
                </v-col>
                <v-col class="col-12 col-md-2 col-sm-2 col-xs-6">
                  <v-checkbox
                    v-model="selected"
                    class="d-flex"
                    dense
                    flat
                    color="primary"
                    inset
                    hide-details
                    label="Unlocked"
                    value="Unlocked"
                  ></v-checkbox>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-slide-y-transition>
      </v-card-text>

      <v-card-text class="pt-2">
        <v-data-table
          :headers="header"
          :items="items"
          :items-per-page="10"
          :search="search"
          class="elevation-0"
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
            <v-icon
              size="20"
              style="position: relative"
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
              >{{ item.statuses.icon }}</v-icon
            >
            <v-chip
              outlined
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
              {{ item.statuses.name }}
            </v-chip>
          </template>
          <template v-slot:[`item.createdBy`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-avatar size="30" v-on="on">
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
            <!-- <v-btn icon>
                  <v-icon size="22">mdi-dots-vertical</v-icon>
                </v-btn> -->
            <!-- <v-btn
                  @click="navToOrderDetail(item.order.id, item.customer)"
                  icon
                  class="float-right"
                >
                  <v-icon size="22">mdi-chevron-right</v-icon>
                </v-btn> -->
            <v-btn
              :small="$vuetify.breakpoint.smAndUp"
              :block="$vuetify.breakpoint.xs"
              depressed
              @click="navToOrderDetail(item.order, item.customer_id)"
              class="float-right primary--text"
            >
              View Order
            </v-btn>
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
        { text: "Customer", value: "customer" },
        { text: "Garment", value: "garmentType" },
        // { text: "Manf", value: "manf" },
        { text: "Garment #", value: "garmentNumber" },
        { text: "Fabric", value: "fabric" },
        { text: "Fabric Source", value: "fabricName", align: " d-none" },
        { text: "Fabric #", value: "fabricNumber", align: " d-none" },
        { text: "Need By", value: "expectedBy" },
        { text: "Status", value: "status" },
        { text: "Creator", value: "createdBy" },
        { text: false, value: "action", sortable: false },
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
        { name: "New", color: "#333333", icon: "mdi-circle-small" },
        {
          name: "Garment Submitted",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        { name: "Fabric Ordered", color: "#333333", icon: "mdi-circle-small" },
        { name: "Fabric Shipped", color: "#333333", icon: "mdi-circle-small" },
        { name: "In Production", color: "#333333", icon: "mdi-circle-small" },
        {
          name: "In Rush Production",
          color: "#333333",
          icon: "mdi-clock-alert-outline",
        },
        {
          name: "Shipped from Mfr",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Received at Store",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        {
          name: "Fitting Scheduled",
          color: "#333333",
          icon: "mdi-circle-small",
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
          icon: "mdi-circle-small",
        },
        {
          name: "Second Fitting Received at Store",
          color: "#333333",
          icon: "mdi-circle-small",
        },
        { name: "In Alterations", color: "#333333", icon: "mdi-circle-small" },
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
          icon: "mdi-circle-small",
        },
        { name: "Problem", color: "#333333", icon: "mdi-circle-small" },
        { name: "Question", color: "#333333", icon: "mdi-circle-small" },
        { name: "Hold", color: "#333333", icon: "mdi-circle-small" },
        { name: "Cancelled", color: "#333333", icon: "mdi-circle-small" },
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
