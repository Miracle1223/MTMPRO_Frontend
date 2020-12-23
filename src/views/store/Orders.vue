<template>
  <v-container>
    <v-card outlined flat>
      <v-row class="align-center px-5">
        <v-col class="col-12 col-sm-4 col-md-4 mobile-pad-col mr-auto pl-0">
          <v-card-title class="headline">Orders</v-card-title>
        </v-col>
        <v-col class="col-12 col-sm-6 col-md-3 mobile-pad-col">
          <v-text-field
            placeholder="Search Orders"
            v-model="search"
            outlined
            hide-details
            prepend-inner-icon="mdi-magnify"
            dense
          ></v-text-field>
        </v-col>
      </v-row>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="items"
          :items-per-page="10"
          :search="search"
          sort-by="created"
          :sort-desc="true"
          class="elevation-0 action-icon"
          no-data-text="No Data"
        >
          <template v-slot:item.action="{ item }">
            <v-btn
              @click="navToOrderDetail(item.id, item.customer)"
              icon
              class="float-right"
            >
              <v-icon size="25">mdi-folder-open</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "../../utils/utils";
export default {
  name: "Orders",
  created() {
    this.fetchAllOrders();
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
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garments ? item.garments.length : 0);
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
  data() {
    return {
      headers: [
        { text: "Date", value: "created" },
        { text: "Customer", value: "user" },
        { text: "Garments", value: "garments" },
        { text: "Sales Rep", value: "createdBy" },
        { text: "View", value: "action", sortable: false }
      ],
      orders: [],
      search: ""
    };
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
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      } finally {
        vm.setLoading(false);
      }
    },
    async navToOrderDetail(id, customer) {
      if (this.ongoingCustomer && Object.keys(this.ongoingCustomer).length) {
        this.$router.push(`/orders/${id}`);
      } else {
        await this.fetchCustomer({ customerId: customer.id });
        this.$router.push(`/orders/${id}`);
      }
    }
  }
};
</script>

<style scoped lang="scss"></style>
