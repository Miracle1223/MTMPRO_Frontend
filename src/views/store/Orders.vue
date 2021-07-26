<template>
  <v-container>
    <v-card outlined flat>
      <v-card-title class="headline">
        <v-row no-gutters class="align-center">
          <v-col class="col-12 col-sm-4 col-md-4 mr-auto mobile-pad-title">
            Orders
          </v-col>
          <v-col class="col-12 col-sm-6 col-md-3">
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
      </v-card-title>
      <v-card-text class="pt-6">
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
          <template v-slot:[`item.createdBy`]="{ item }">
            <v-avatar size="30px">
              <img alt="Avatar" :src="item.createdBy" class="img-optimize" />
            </v-avatar>
            <span class="ml-2 text--subtitle-1">{{ item.createdByName }}</span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              @click="navToOrderDetail(item.id, item.customer)"
              class="float-right primary--text"
            >
              <!-- <v-icon size="20" class="mr-3" color="grey darken-3"
                >mdi-folder</v-icon
              > -->
              View Order
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
export default {
  name: "Orders",
  created() {
    this.fetchAllOrders();
  },
  data() {
    return {
      headers: [
        { text: "Date", value: "created" },
        { text: "Customer", value: "user" },
        { text: "Garments", value: "garments" },
        { text: "Sales Rep", value: "createdBy" },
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
          obj.user = filters.name(item.customer);
          obj.phonePrimary = item.customer.phonePrimary;
          obj.address = item.customer.address;
          obj.city = item.customer.city;
          obj.customer = item.customer;
          obj.createdBy = item.storeUserPicture;
          // obj.createdByName =
          //   item.storeUserFirstName + " " + item.storeUserLastName;
          obj.createdByName = item.storeUserFirstName;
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
  }
};
</script>

<style scoped lang="scss"></style>
