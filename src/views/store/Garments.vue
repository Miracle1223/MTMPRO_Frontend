<template>
  <v-container>
    <v-row>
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
                ></v-text-field>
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
              <v-col class="col-md-2">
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
                <!-- <v-btn icon>
                  <v-icon size="22">mdi-dots-vertical</v-icon>
                </v-btn> -->
                <v-btn @click="navToOrderDetail(item.id, item.customer)" icon>
                  <v-icon size="22">mdi-chevron-right</v-icon>
                </v-btn>
              </template>
              <!-- <template v-slot:[`item.status`]="{ item }">
                <v-chip
                  outlined
                  small
                  label
                  color="error"
                  @click="$refs.garmentStatusTimeline.open()"
                >
                  Submitted
                </v-chip>
              </template> -->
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
  },
  data() {
    return {
      headers: [
        { text: "Date", value: "created" },
        { text: "Customer", value: "user" },
        { text: "Garment", value: "'garmentType'" },
        { text: "Fabric", value: "fabric" },
        { text: "Order #", value: "garments" },
        // { text: "Status", value: "status" },
        { text: false, value: "action", sortable: false }
      ],
      orders: [],
      search: "",
      dateRangeText: "",
      value: ""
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
