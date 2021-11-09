<template>
  <v-container>
    <v-row>
      <!-- <v-col class="col-md-3">
        <v-card outlined flat class="pb-4">
          <v-card-title class="pb-0"
            >Filter
            <v-spacer></v-spacer>
            <v-tooltip bottom max-width="300">
              <template v-slot:activator="{ on, attrs }">
                <v-icon
                  class="ml-1"
                  color="grey lighten-1"
                  size="20"
                  style="margin-top: -2px;"
                  v-bind="attrs"
                  v-on="on"
                  >mdi-information-outline</v-icon
                >
              </template>
              Use filters to search for
              <ul>
                <li>Date</li>
                <li>Need By Date</li>
                <li>Customer Name</li>
                <li>Garment Type</li>
                <li>Sales Rep</li>
                <li>Manufacturer</li>
                <li>Order #</li>
                <li>Previous Order #</li>
                <li>Fabric Supplier</li>
                <li>Fabric #</li>
              </ul>
            </v-tooltip>
          </v-card-title>
          <v-card-text class="pt-3">
            <form autocomplete="off">
              <v-text-field
                placeholder="Filter Garments"
                v-model="search"
                outlined
                hide-details
                prepend-inner-icon="mdi-filter-variant"
                dense
              ></v-text-field>

              <template>
                <v-text-field
                  class="mt-3"
                  placeholder="Filter Garments"
                  v-model="search"
                  outlined
                  hide-details
                  prepend-inner-icon="mdi-filter-variant"
                  dense
                ></v-text-field>
                <div class="text-right mt-n2">
                  <v-tooltip bottom max-width="300">
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn
                        icon
                        color="primary"
                        class="mt-4"
                        v-bind="attrs"
                        v-on="on"
                      >
                        <v-icon>mdi-minus-circle</v-icon>
                      </v-btn>
                    </template>
                    Remove filter
                  </v-tooltip>
                  <v-tooltip bottom max-width="300">
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn
                        icon
                        color="primary"
                        class="mt-4"
                        v-bind="attrs"
                        v-on="on"
                      >
                        <v-icon>mdi-plus-circle</v-icon>
                      </v-btn>
                    </template>
                    Add filter
                  </v-tooltip>
                </div>
              </template>
            </form>
          </v-card-text>
<v-expansion-panels multiple>
      <v-expansion-panel>
        <v-expansion-panel-header>Date</v-expansion-panel-header>
        <v-expansion-panel-content>
<v-text-field
              clearable
              outlined 
              dense
              v-model="dateRangeText"
              placeholder="Select Range"
              prepend-inner-icon="mdi-calendar"
              readonly
              hide-details
            ></v-text-field>        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-divider></v-divider>
            <v-expansion-panel>
        <v-expansion-panel-header>Status</v-expansion-panel-header>
        <v-expansion-panel-content>
            <v-checkbox label="New" hide-details></v-checkbox>
            <v-checkbox label="Submitted" hide-details></v-checkbox>
            <v-checkbox label="Shipped" hide-details></v-checkbox>
            <v-checkbox label="Received" hide-details></v-checkbox>
       </v-expansion-panel-content>
      </v-expansion-panel>
      <v-divider></v-divider>
            <v-expansion-panel>
        <v-expansion-panel-header>Users</v-expansion-panel-header>
        <v-expansion-panel-content>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-divider></v-divider>
    </v-expansion-panels>
        </v-card>
      </v-col> -->
      <v-col class="col-md-12">
        <v-card outlined flat>
          <v-card-title class="headline">Garments </v-card-title>
          <v-card-text class="d-flex">
            <v-row no-gutters>
              <v-col class="col-md-3">
                <v-text-field
                  class="mr-3"
                  placeholder="Search"
                  v-model="search"
                  outlined
                  hide-details
                  prepend-inner-icon="mdi-magnify"
                  dense
                ></v-text-field> </v-col
              ><v-col class="col-md-2">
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
                ></v-text-field> </v-col
              ><v-col class="col-md-2">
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
              ><v-col class="col-md-2">
                <v-select
                  :items="items"
                  v-model="value"
                  autocomplete
                  placeholder="User"
                  outlined
                  hide-details
                  dense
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
                      color="grey darken-2"
                      class="swatch"
                      ><img class="img-optimize"
                    /></v-avatar>
                  </div>
                  <div>
                    <div>FabricName</div>
                    <div>#224-44</div>
                  </div>
                </div>
              </template>
              <template v-slot:[`item.action`]="{ item }">
                <v-btn @click="navToOrderDetail(item.id, item.customer)" icon>
                  <v-icon size="22">mdi-dots-vertical</v-icon>
                </v-btn>
                <v-btn icon>
                  <v-icon size="22">mdi-chevron-right</v-icon>
                </v-btn>
              </template>
              <template v-slot:[`item.status`]="{ item }">
                <v-chip
                  outlined
                  small
                  label
                  color="error"
                  @click="$refs.garmentStatusTimeline.open()"
                >
                  Submitted
                </v-chip>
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
  name: "Orders",
  components: {
    GarmentStatusTimeline
  },
  created() {
    this.fetchAllOrders();
  },
  data() {
    return {
      headers: [
        { text: "Date", value: "created" },
        { text: "Customer", value: "user" },
        { text: "Garment", value: "'garmentType'" },
        { text: "Fabric", value: "fabric" },
        { text: "Order #", value: "garments" },
        { text: "Status", value: "status" },
        { text: false, value: "action", sortable: false }
      ],
      orders: [],
      search: ""
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    items() {
      let items = [];
      if (this.orders.length) {
        this.orders.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            (obj.created = filters.filteredDate(item.createdDate)),
            (obj.normalcreated = filters.normalDate(obj.created)),
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garments ? item.garments.length : 0);
          obj.garmentType = item.garmentType;
          obj.user = filters.name(item.customer);
          obj.phonePrimary = item.customer.phonePrimary;
          obj.address = item.customer.address;
          obj.city = item.customer.city;
          obj.customer = item.customer;
          obj.createdBy =
            item.storeUserFirstName + " " + item.storeUserLastName;
          items.push(obj);
        });
        return items;
      } else {
        return items;
      }
    }
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer" // will setOngoingCustomer
    }),
    async fetchAllOrders() {
      const vm = this;
      vm.setLoading(true);
      try {
        const resp = await vm.$http.get(
          "/orders/store/" + parseInt(vm.storeId)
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
  },
  Image(val) {
    let img = require("../../assets/imgs/dummy.jpg");
    if (val) {
      img = this.UpdateURL(val);
    }
    return img;
  },
  UpdateURL(url) {
    const dynamicWidth = "w_400,f_auto/";
    const position = url.indexOf("upload/") + 7;
    const output = [
      url.slice(0, position),
      dynamicWidth,
      url.slice(position)
    ].join("");
    return output;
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
