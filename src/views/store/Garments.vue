<template>
  <v-container>
    <v-row>
      <v-col class="col-12 col-md-12 col-xs-12">
        <v-card outlined flat>
          <v-card-title class="headline pb-8">Garments</v-card-title>
          <v-card-text class="d-flex">
            <v-row no-gutters>
              <v-col class="col-md-3 col-sm-3 col-xs-12">
                <v-text-field
                  :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-2'"
                  placeholder="Search Garments"
                  v-model="search"
                  outlined
                  hide-details
                  prepend-inner-icon="mdi-magnify"
                  dense
                  clearable
                >
                  <template slot="append">
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on }">
                        <v-icon
                          v-on="on"
                          color="grey lighten-1"
                          style="margin-top: 2px"
                          >mdi-information-outline</v-icon
                        >
                      </template>
                      <span style="line-height: 1.3rem">
                        Search by:
                        <ul>
                          <li>Customer Name</li>
                          <li>Garment Type</li>
                          <li>Order #</li>
                          <li>Fabric Source</li>
                          <li>Fabric #</li>
                        </ul></span
                      >
                    </v-tooltip>
                  </template>
                </v-text-field>
              </v-col>
              <v-col class="col-12 col-md-3 col-sm-3 col-xs-12">
                <v-menu
                  ref="expectedBymenu"
                  v-model="expectedBymenu"
                  :close-on-content-click="false"
                  :return-value.sync="dates"
                  transition="fade"
                  offset-y
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field
                      :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-2'"
                      clearable
                      outlined
                      dense
                      v-model="dateRangeText"
                      placeholder="Date Range"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      hide-details
                      @click:clear="clearInput()"
                      v-bind="attrs"
                      v-on="on"
                    >
                    </v-text-field>
                  </template>
                  <v-date-picker range color="accent" v-model="dates" no-title>
                    <v-card-actions>
                      <v-btn
                        depressed
                        color="primary"
                        @click="getDateRange(dates)"
                        >OK</v-btn
                      >
                      <v-btn text color="primary" @click="cancelDateRange()"
                        >Cancel</v-btn
                      >
                    </v-card-actions>
                  </v-date-picker>
                </v-menu>
              </v-col>
              <v-col class="col-12 col-md-3 col-sm-3 col-xs-12">
                <v-select
                  v-if="!UserFilter || $auth.isGlobalAdmin"
                  :items="users"
                  item-text="name"
                  item-value="id"
                  v-model="selectedUserId"
                  autocomplete
                  placeholder="Search User"
                  outlined
                  hide-details
                  dense
                  clearable
                  :menu-props="{ offsetY: true }"
                  prepend-inner-icon="mdi-account-search"
                  :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-2'"
                ></v-select>
              </v-col>
              <!-- search status -->
              <v-col class="col-12 col-md-3 col-sm-3 col-xs-12">
                <v-select
                  v-model="value"
                  autocomplete
                  placeholder="Status"
                  outlined
                  hide-details
                  dense
                  :menu-props="{ offsetY: true }"
                  prepend-inner-icon="mdi-timeline-text-outline"
                ></v-select
              ></v-col>
            </v-row>
          </v-card-text>
          <v-card-text class="pt-3">
            <v-data-table
              :headers="header"
              :items="items"
              :items-per-page="10"
              :search="search"
              sort-by="created"
              :sort-desc="true"
              class="elevation-0"
              no-data-text="No Data"
            >
              <template v-slot:expanded-item="{ headers, item }">
                <td :colspan="headers.length">
                  More info about {{ item.name }}
                </td>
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
                          size="50"
                          class="swatch"
                          v-if="item.fabric.fabricImage"
                          v-on="on"
                          v-bind="attrs"
                        >
                          <img
                            :src="UpdateFabricURL(item.fabric.fabricImage)"
                          />
                        </v-avatar>
                        <v-avatar
                          tile
                          size="50"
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
              <template v-slot:[`item.createdBy`]="{ item }">
                <v-tooltip bottom>
                  <template v-slot:activator="{ on, attrs }">
                    <v-avatar size="30px" v-bind="attrs" v-on="on">
                      <img
                        alt="Avatar"
                        :src="item.createdBy"
                        class="img-optimize"
                      />
                    </v-avatar>
                  </template>
                  <span>{{ item.createdByName }}</span>
                </v-tooltip>
              </template>
              <template v-slot:[`item.status`]="{ item }">
                <v-icon
                  size="20"
                  style="position: relative"
                  :color="item.statuses.color"
                  @click="
                    $refs.garmentStatusTimeline.open(
                      item.garmentId,
                      item.submittedUser,
                      item.createdBy,
                      item.garmentType
                    )
                  "
                  >{{ item.statuses.icon }}</v-icon
                >
                <!--             <v-chip
                  outlined
                  small
                  label
                  color="blue"
                  :style="'background:' + item.statuses.color"
                  :src="item.status"
                  @click="
                    $refs.garmentStatusTimeline.open(
                      item.garmentId,
                      item.submittedUser,
                      item.createdBy,
                      item.garmentType
                    )
                  "
                >
                  {{ item.status }}
                </v-chip> !-->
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
                  @click="navToOrderDetail(item.order.id, item.customer_id)"
                  class="float-right primary--text"
                >
                  View Order
                </v-btn>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <GarmentStatusTimeline ref="garmentStatusTimeline" />
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
import GarmentStatusTimeline from "@/components/store/status/GarmentStatusTimeline";
export default {
  name: "Garments",
  components: {
    GarmentStatusTimeline
  },
  created() {
    this.fetchAllOrders();
    this.getStoreUsers();
  },
  data() {
    return {
      header: [
        { text: "Date", value: "created" },
        { text: "Customer", value: "customer" },
        { text: "Garment", value: "garmentType" },
        // { text: "Manf", value: "manf" },
        { text: "Order #", value: "garmentNumber" },
        { text: "Fabric", value: "fabric" },
        { text: "Fabric Source", value: "fabricName", align: " d-none" },
        { text: "Fabric #", value: "fabricNumber", align: " d-none" },
        { text: "Need By", value: "expectedBy" },
        { text: "Status", value: "status" },
        { text: "Creator", value: "createdBy" },
        { text: false, value: "action", sortable: false }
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
        { name: "New", color: "#1ab04c", icon: "mdi-flare" },
        {
          name: "Pending Fabric",
          color: "#d68100",
          icon: "mdi-select-inverse"
        }, //mdi-select-inverse
        {
          name: "Production",
          color: "#226eba",
          icon: "mdi-content-cut"
        },
        {
          name: "Rush Production",
          color: "#226eba",
          icon: "mdi-timer-outline"
        },
        {
          name: "Shipped",
          color: "#56a8b3",
          icon: "mdi-package-variant-closed",
          isActive: true
        },
        { name: "Received", color: "#009c84", icon: "mdi-package-variant" },
        {
          name: "Ready for Fitting",
          color: "#009c84",
          icon: "mdi-account-check"
        },
        { name: "Alterations", color: "#c6c172", icon: "mdi-tag-text" },
        {
          name: "Alterations Complete",
          color: "#cca539",
          icon: "mdi-calendar-check"
        },
        { name: "Delivered/Shipped", color: "#555", icon: "mdi-check-all" },
        { name: "Hold", color: "#e68a4c", icon: "mdi-pause" },
        { name: "Issue", color: "#B71C1C", icon: "mdi-alert" },
        { name: "Cancelled", color: "#bbb", icon: "mdi-cancel" }
      ]
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    items() {
      let items = [];
      if (this.orders.length) {
        this.orders.forEach(item => {
          let obj = {};
          (obj.order = item.order), (obj.created = item.order.orderDate);
          obj.garmentId = item.id;
          obj.submittedUser = item.submittedUser;
          obj.status = item.statusWorkflow;
          obj.statuses = this.statuses.find(
            o => o.name.toUpperCase() === item.statusWorkflow.toUpperCase()
          );
          obj.fabricName = item.fabric_source;
          obj.fabricNumber = item.fabric_number;
          obj.fabric = { fabricImage: item.garmentImage };
          obj.garmentNumber = item.garmentNumber ? item.garmentNumber : "";
          obj.customer_id = item.order.customer.id;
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
          // obj.manf = item.order.showName;
          items.push(obj);
        });
        if (this.selectedUserId) {
          let filteredItem = [];
          items.forEach(element => {
            if (element.storeUserId === this.selectedUserId) {
              filteredItem.push(element);
            }
          });
          items = filteredItem;
        }

        if (this.dates && this.dates.length) {
          if (this.dates.length == 1) {
            let d1 = new Date(this.dates[0]);

            let filterArray = [];
            items.forEach(element => {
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
            items.forEach(element => {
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
        return items;
      } else {
        return items;
      }
    }
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer"
    }),
    normalDate(date) {
      if (!date) return null;
      const [month, day, year] = date.split("/");
      return `${year}-${month}-${day}`;
    },
    getDateRange(dateValues) {
      const vm = this;
      vm.$refs.expectedBymenu.save(dateValues);

      const newValues = dateValues.map(date => {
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
          color: "error"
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
        resp.data.forEach(el => {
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
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async navToOrderDetail(id, customer_id) {
      if (
        this.ongoingCustomer &&
        Object.keys(this.ongoingCustomer).length &&
        this.ongoingCustomer.id === customer_id
      ) {
        this.$router.push(`/orders/${id}`);
      } else {
        await this.fetchCustomer({ customerId: customer_id });
        this.$router.push(`/orders/${id}`);
      }
    },
    UpdateFabricURL(url) {
      const dynamicWidth = "w_200,f_auto,q_auto:eco,e_sharpen/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position)
      ].join("");
      return output;
    }
  }
};
</script>

<style scoped lang="scss">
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
  margin: 2px 0;
  border-radius: 5px !important;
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
