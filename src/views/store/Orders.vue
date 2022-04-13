<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-7"> Orders </v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0"
      >
        <v-btn
          color="primary"
          @click="$refs.DialogAddOrder.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          class="elevation-0"
        >
          <v-icon dark left size="18">mdi-plus</v-icon>Add Order
        </v-btn>
        <v-text-field
          placeholder="Search Orders"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-2">
        <v-data-table
          :fields="'Date'"
          :headers="headers"
          :items="items"
          :items-per-page="10"
          :search="search"
          class="elevation-0 custom-action-icon"
          no-data-text="There are no orders. Create a customer record and click 'Add Order' to get started."
        >
          <template v-slot:[`item.createdBy`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-avatar size="28" class="mr-2" v-on="on">
                  <img
                    alt="Avatar"
                    :src="item.createdBy"
                    class="img-optimize"
                  />
                </v-avatar>
              </template>
              <span
                >{{ item.createdByFirstName }}
                {{ item.createdByLastName }}</span
              >
            </v-tooltip>
          </template>
          <template v-slot:[`item.notes`]="{ item }">
            <v-menu
              transition="slide-y-transition"
              offset-y
              max-width="350px"
              open-on-hover
            >
              <template v-slot:activator="{ on }">
                <div
                  v-html="item.notes"
                  v-on="on"
                  v-if="item.notes"
                  class="notes-text"
                ></div>
                <!-- <v-icon
                  size="20"
                  color="grey darken-1"
                  v-on="on"
                  v-if="item.notes"
                  >mdi-text-box-outline</v-icon
                > -->
              </template>
              <v-card
                ><v-card-text class="notes-text pa-3"
                  ><span v-html="item.notes"></span></v-card-text
              ></v-card>
            </v-menu>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-icon
                  v-if="$vuetify.breakpoint.mdAndUp"
                  v-on="on"
                  class="mr-2 hover-icon"
                  size="17"
                  color="grey"
                  @click="navToOrderDetailNewTab(item, item.customer)"
                  >mdi-open-in-new</v-icon
                >
              </template>
              <span> Go to order </span>
            </v-tooltip>
            <v-btn
              small
              depressed
              @click="navToOrderDetail(item, item.customer)"
              class="float-right primary--text"
              :block="$vuetify.breakpoint.smAndDown"
            >
              Go to order
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <DialogAddOrder ref="DialogAddOrder" />
  </v-container>
</template>

<script>
import DialogAddOrder from "@/components/store/DialogAddOrder";
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
export default {
  name: "Orders",
  components: {
    DialogAddOrder,
  },
  created() {
    this.fetchAllOrders();
  },
  data() {
    return {
      headers: [
        { text: "Date", value: "created" },
        { text: "User", value: "createdBy" },
        { text: "Customer", value: "user" },
        { text: "Garments", value: "garments" },
        { text: "Notes", value: "notes", width: "380px" },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
          width: "136px",
        },
      ],
      orders: [],
      search: "",
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
    items() {
      let items = [];
      if (this.orders.length) {
        this.orders.forEach((item) => {
          let obj = {};
          (obj.id = item.id),
            (obj.created = filters.filteredDate(item.createdDate)),
            (obj.normalcreated = filters.normalDate(obj.created)),
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garments ? item.garments.length : 0);
          obj.user = filters.name(item.customer);
          obj.phonePrimary = item.customer.phonePrimary;
          obj.address = item.customer.address;
          obj.city = item.customer.city;
          obj.customer = item.customer;
          obj.createdBy = item.storeUserPicture;
          obj.aliasId = item.aliasId;
          // obj.createdByName =
          //   item.storeUserFirstName + " " + item.storeUserLastName;
          obj.createdByFirstName = item.storeUserFirstName;
          obj.createdByLastName = item.storeUserLastName;
          obj.notes = item.note;
          items.push(obj);
        });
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
      fetchCustomer: "customer/fetchCustomer", // will setOngoingCustomer
      fetchCustomerWithNoLoading: "customer/fetchCustomerWithNoLoading", // will setOngoingCustomer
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
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      } finally {
        vm.setLoading(false);
      }
    },
    async navToOrderDetail(order, customer) {
      // localStorage.setItem("orderId", order.id);
      if (
        this.ongoingCustomer &&
        Object.keys(this.ongoingCustomer).length &&
        this.ongoingCustomer.id === customer.id
      ) {
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      } else {
        await this.fetchCustomerWithNoLoading({ customerId: customer.id });
        this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
      }
    },
    async navToOrderDetailNewTab(order, customer) {
      // localStorage.setItem("orderId", order.id);
      const ntLink = this.$router.resolve(
        `/orders/${this.storeId}/${order.aliasId}`
      );
      if (
        this.ongoingCustomer &&
        Object.keys(this.ongoingCustomer).length &&
        this.ongoingCustomer.id === customer.id
      ) {
        window.open(ntLink.href, "_blank");
      } else {
        await this.fetchCustomerWithNoLoading({ customerId: customer.id });
        window.open(ntLink.href, "_blank");
      }
    },
  },
};
</script>

<style scoped lang="scss">
tbody tr {
  .hover-icon {
    opacity: 0;
    margin-top: 4px;
  }
  &:hover .hover-icon {
    opacity: 1;
  }
}
</style>
