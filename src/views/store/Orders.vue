<template>
  <div>
    <v-card class="pb-5" flat outlined width="100%">
      <v-card-title>
        Orders
        <v-spacer />
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="Search"
          single-line
          hide-details
        ></v-text-field>
      </v-card-title>
      <v-card-text class="py-0">
        <v-data-table
          :headers="headers"
          :items="items"
          :items-per-page="10"
          :search="search"
          sort-by="id"
          class="elevation-1"
          :loading="loading"
          no-data-text="No Data"
        >
          <template v-slot:item.action="{ item }">
            <v-btn @click="navToOrderDetail(item.id)" icon>
              <v-icon small color="grey">mdi-folder-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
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
        { text: "Created", value: "created" },
        { text: "Reference#", value: "reference" },
        { text: "Garments", value: "garments" },
        { text: "user", value: "user" },
        { text: "phonePrimary", value: "phonePrimary" },
        { text: "address", value: "address" },
        { text: "city", value: "city" },
        { text: "", value: "action" }
      ],
      orders: [],
      search: "",
      loading: false
    };
  },
  methods: {
    async fetchAllOrders() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.get(
          "/orders/store/" + parseInt(vm.storeId)
        );
        vm.orders = resp.data;
        vm.loading = false;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.loading = false;
        vm.$root.openSnackbar(obj);
      }
    },
    navToOrderDetail(id) {
      this.$router.push(`/orders/${id}`);
    }
  }
};
</script>

<style scoped lang="scss"></style>
