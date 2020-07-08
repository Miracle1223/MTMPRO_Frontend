<template>
  <div>
    <v-card flat outlined width="100%">
      <v-card-title>
        Orders
        <v-spacer />
        <v-btn
          :loading="isloadingCO"
          color="primary"
          id="add-orders-button"
          @click="createOrder()"
        >
          <v-icon size="20" dark color="grey">mdi-plus</v-icon>Add Orders
        </v-btn>
      </v-card-title>
      <v-card-text class="py-0">
        <v-data-table
          :headers="headers"
          :items="items"
          :items-per-page="5"
          sort-by="id"
          class="elevation-1"
          :loading="false"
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
import { filters } from "../../utils/utils";
import { mapGetters } from "vuex";
export default {
  name: "CustomerOrderListTable",
  props: {
    customer: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Created", value: "created" },
        { text: "Reference#", value: "reference" },
        { text: "Garments", value: "garments" },
        { text: "", value: "action" }
      ],
      isloadingCO: false
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    items() {
      let items = [];
      if (
        Object.keys(this.customer).length &&
        this.customer.orders &&
        this.customer.orders.length
      ) {
        this.customer.orders.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            (obj.created = filters.filteredDate(item.createdDate)),
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garments ? item.garments.length : 0);
          items.push(obj);
        });
        return items;
      } else {
        return items;
      }
    }
  },
  methods: {
    async createOrder() {
      const vm = this;
      vm.isloadingCO = true;
      try {
        const resp = await vm.$http.post("/orders", {
          customerId: parseInt(vm.$router.currentRoute.params.id),
          storeId: vm.storeId
        });
        if (resp.status === 201) {
          vm.navToOrderDetail(resp.data.id);
        }
        vm.isloadingCO = false;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.isloadingCO = false;
      }
    },
    navToOrderDetail(id) {
      this.$router.push(`/orders/${id}`);
    }
  }
};
</script>

<style lang="scss" scoped></style>
