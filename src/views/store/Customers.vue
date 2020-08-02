<template>
  <v-container>
    <v-card width="100%">
      <v-row class="align-center px-5">
        <v-col md="6" sm="4" xs="12">
          <v-card-title class="pl-0">Customers</v-card-title>
        </v-col>
        <v-col md="3" sm="4" xs="12">
          <div>
            <v-text-field
              v-model="search"
              outlined
              label="Search"
              hide-details
              prepend-inner-icon="mdi-magnify"
              dense
            ></v-text-field>
          </div>
        </v-col>
        <v-col md="3" sm="4" xs="12" class="text-right">
          <v-btn
            color="primary"
            large
            @click="$refs.customerModal.open()"
            class="btn-xs-100"
          >
            <v-icon size="22" dark class="mr-2">mdi-account-plus</v-icon>Add
            Customer
          </v-btn>
        </v-col>
      </v-row>

      <CustomerModal ref="customerModal" @customerCreated="addNewCustomer" />
      <!-- @customerSaved="updateCustomer" -->

      <v-data-table
        :headers="headers"
        :items="filteredCustomers"
        :items-per-page="15"
        sort-by="id"
        :loading="loading"
        no-data-text="No Data"
      >
        <!-- :search="search" -->
        <template v-slot:item.userName="{ item }">
          <span>{{ item.firstName }} &nbsp;</span>
          <span v-if="item.middle">{{ item.middle }}&nbsp;</span>
          <span v-if="item.lastName">{{ item.lastName }}</span>
        </template>
        <template v-slot:item.action="{ item }">
          <v-btn icon :to="'/customers/' + item.id" class="float-right">
            <v-icon>mdi-account-arrow-right</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
import CustomerModal from "@/components/store/CustomerModal";
import { mapGetters, mapActions } from "vuex";
import { filters } from "../../utils/utils";

export default {
  components: {
    CustomerModal
  },
  async created() {
    const vm = this;
    vm.setLoading(true);
    try {
      const resp = await this.$http.get(`/customers?storeId=${vm.storeId}`);
      vm.customers = resp.data;
      vm.setLoading(false);
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  },
  data() {
    return {
      customers: [],
      search: "",
      headers: [
        { text: "User Name", value: "userName" },
        { text: "Email", value: "email" },
        { text: "Number", value: "phonePrimary" },
        { text: "", value: "action" }
      ]
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    filteredCustomers() {
      const vm = this;
      if (vm.search === "") {
        return this.customers;
      }
      const lowerSearch = vm.search.toLowerCase();
      return this.customers.filter(cust => {
        return (
          cust.firstName.toLowerCase().includes(lowerSearch) ||
          cust.lastName.toLowerCase().includes(lowerSearch)
        );
      });
    }
  },
  methods: {
    ...mapActions(["setLoading"]),
    manageDefaultTemplate(gt) {
      this.$refs.mt.open(gt);
    },
    addNewCustomer(cust) {
      this.customers.push(cust);
    }
    // updateCustomer(cust) {
    //   const i = this.customers.indexOf(c => (c.id = cust.id));
    //   this.customers[i] = cust;
    // }
  },
  filters
};
</script>

<style scoped lang="scss">
tbody td:first-child {
  font-weight: 600;
}
</style>
