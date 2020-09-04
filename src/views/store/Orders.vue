<template>
  <v-container>
    <v-card class="pb-1" flat outlined>
      <v-row class="align-center px-5">
        <v-col md="6" sm="4" class="col-xs-6">
          <v-card-title class="pl-0">Orders</v-card-title>
        </v-col>
        <v-col md="3" sm="4" class="col-xs-6">
          <v-text-field
            v-model="search"
            outlined
            hide-details
            prepend-inner-icon="mdi-magnify"
            dense
          ></v-text-field>
        </v-col>
        <v-col md="3" sm="4" class="mobile-hide"></v-col>
      </v-row>
      <v-card-text>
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
          <template v-slot:item.orderCreated="{ item }">
            <v-btn
              @click="navToOrderDetail(item.id)"
              text
              class="btn-link primary--text"
            >
              {{ item.created }}
            </v-btn>
          </template>

          <template v-slot:item.action="{ item }">
            <v-btn @click="navToOrderDetail(item.id)" icon class="float-right">
              <v-icon>mdi-folder-edit</v-icon>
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
    ...mapGetters(["storeId"]),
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
        { text: "Created", value: "orderCreated" },
        { text: "Customer", value: "user" },
        { text: "Garments", value: "garments" },
        //      { text: "Reference#", value: "reference" },
        { text: "Created By", value: "" },
        { text: "", value: "action" }
      ],
      orders: [],
      search: ""
    };
  },
  methods: {
    ...mapActions(["setLoading"]),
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
    navToOrderDetail(id) {
      this.$router.push(`/orders/${id}`);
    }
  }
};
</script>

<style scoped lang="scss"></style>
