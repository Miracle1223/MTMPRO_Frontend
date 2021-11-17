<template>
  <v-container>
    <v-row>
      <v-col class="col-md-12 col-sm-12">
        <v-card outlined flat>
          <v-card-title class="headline">Garments</v-card-title>
          <v-card-text class="d-flex">
            <v-row no-gutters>
              <v-col class="col-md-3 col-sm-12">
                <v-text-field
                  class="mr-3"
                  placeholder="Search Garments"
                  v-model="search"
                  outlined
                  hide-details
                  prepend-inner-icon="mdi-magnify"
                  dense
                  clearable
                ></v-text-field>
              </v-col>
              <v-col class="col-md-2 col-sm-12">
                <v-menu
                  ref="expectedBymenu"
                  v-model="expectedBymenu"
                  :close-on-content-click="false"
                  :return-value.sync="expectedBy"
                  transition="scale-transition"
                  offset-y
                >
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      class="mr-3"
                      clearable
                      outlined
                      dense
                      v-model="dateRangeText"
                      placeholder="Date Range"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      hide-details
                      v-on="on"
                    ></v-text-field>
                  </template>
                  <v-date-picker range color="accent" no-title>
                    <!-- <v-card-actions>
                        <v-btn
                          depressed
                          color="primary"
                          @click="$refs.expectedBymenu.save(expectedBy)"
                          >OK</v-btn
                        >
                        <v-btn
                          text
                          color="primary"
                          @click="expectedBymenu = false"
                          >Cancel</v-btn
                        >
                      </v-card-actions> -->
                  </v-date-picker>
                </v-menu>
              </v-col>

              <!-- <v-col class="col-md-2">
                <v-select
                  class="mr-3"
                  :items="items"
                  v-model="value"
                  autocomplete
                  placeholder="Status"
                  outlined
                  hide-details
                  dense
                ></v-select></v-col
              > -->
              <v-col class="col-md-2 col-sm-12" v-if="!$auth.isStoreUser">
                <v-select
                  :items="users"
                  item-text="name"
                  item-value="id"
                  v-model="selectedUserId"
                  autocomplete
                  placeholder="User"
                  outlined
                  hide-details
                  dense
                  clearable
                  menu-props="{ offsetY: true }"
                ></v-select> </v-col
            ></v-row>
          </v-card-text>
          <v-card-text class="pt-3">
            <v-data-table
              :headers="headers"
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
                  <div class="mr-2">
                    <v-avatar
                      tile
                      size="54"
                      class="swatch"
                      v-if="item.fabric.fabricImage"
                    >
                      <img :src="item.fabric.fabricImage" />
                    </v-avatar>
                    <v-avatar
                      tile
                      size="54"
                      color="grey darken-2"
                      class="swatch"
                      v-else
                      ><img class="img-optimize"
                    /></v-avatar>
                  </div>
                  <div>
                    <div>{{ item.fabricName }}</div>
                    <div>{{ item.fabricNumber }}</div>
                  </div>
                </div>
              </template>
              <template v-slot:[`item.action`]="{ item }">
                <!-- <v-btn icon>
                  <v-icon size="22">mdi-dots-vertical</v-icon>
                </v-btn> -->
                <v-btn
                  @click="navToOrderDetail(item.id, item.customer)"
                  icon
                  class="float-right"
                >
                  <v-icon size="22">mdi-chevron-right</v-icon>
                </v-btn>
              </template>

              <template v-slot:[`item.status`]="{ item }">
                <v-chip
                  outlined
                  small
                  label
                  color="blue"
                  @click="$refs.garmentStatusTimeline.open()"
                >
                  Status Label
                </v-chip>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <!-- <GarmentStatusTimeline ref="garmentStatusTimeline" /> -->
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
// import GarmentStatusTimeline from "@/components/store/status/GarmentStatusTimeline";
export default {
  name: "Orders",
  // components: {
  //   GarmentStatusTimeline
  // },
  created() {
    this.fetchAllOrders();
    this.getStoreUsers();
  },
  data() {
    return {
      headers: [
        { text: "SKU", value: "fabricName", align: " d-none" },
        { text: "SKw", value: "fabricNumber", align: " d-none" },
        { text: "Date", value: "created" },
        { text: "Customer", value: "user" },
        { text: "Garment", value: "garmentType" },
        { text: "Fabric", value: "fabric" },
        { text: "Order #", value: "garmentNumber" },
        // { text: "Status", value: "status" },
        { text: false, value: "action", sortable: false }
      ],
      orders: [],
      users: [],
      search: "",
      dateRangeText: "",
      value: "",
      selectedUserId: ""
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    items() {
      let items = [];
      if (this.orders.length) {
        this.orders.forEach(item => {
          let obj = {};
          (obj.id = item.order.id), (obj.created = item.order.orderDate);
          obj.customer = item.order.customer;
          obj.fabricName = item.fabric_source;
          obj.fabricNumber = item.fabric_number;
          obj.fabric = { fabricImage: item.garmentImage };
          obj.garmentNumber = item.garmentNumber ? item.garmentNumber : "";
          obj.garmentType = item.form
            ? item.form.garmentType
              ? item.form.garmentType.name
              : item.form.compositeGarmentType.name
            : item.garmentTypeName;
          obj.user =
            item.order.customer.firstName + " " + item.order.customer.lastName;
          obj.storeUserId = item.order ? item.order.storeUserId : "";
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
    async getStoreUsers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/users/${vm.storeId}`);
        let filteredData = [];
        resp.data.forEach(el => {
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
    async navToOrderDetail(id, customer) {
      if (
        this.ongoingCustomer &&
        Object.keys(this.ongoingCustomer).length &&
        this.ongoingCustomer.id === customer.id
      ) {
        this.$router.push(`/orders/${id}`);
      } else {
        await this.fetchCustomer({ customerId: customer.id });
        this.$router.push(`/orders/${id}`);
      }
    }
  }
};
</script>

<style scoped lang="scss">
.v-input--checkbox::v-deep {
  margin-top: 8px;
}
.v-data-table::v-deep {
  td,
  th {
    padding: 0 !important;
  }
  tr {
    cursor: pointer;
  }
}
</style>
