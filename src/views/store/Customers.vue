<template>
  <v-container>
    <v-row>
      <v-card width="100%">
        <div class="d-flex justify-space-between align-center pr-4">
          <v-card-title>Customers</v-card-title>
          <div>
            <v-text-field
              v-model="search"
              label="Search"
              hide-details
              outlined
              single-line
              dense
            ></v-text-field>
          </div>
          <v-btn color="primary" large @click="$refs.customerModal.open()">
            <v-icon size="22" dark class="mr-2">mdi-account-plus</v-icon>Add
            Customer
          </v-btn>
        </div>
        <CustomerModal ref="customerModal" @customerCreated="addNewCustomer" />
        <!-- @customerSaved="updateCustomer" -->

        <v-divider></v-divider>
        <v-data-table
          :headers="headers"
          :items="filteredCustomers"
          :items-per-page="10"
          sort-by="id"
          class="elevation-1"
          :loading="false"
          no-data-text="No Data"
        >
          <!-- :search="search" -->
          <template v-slot:item.userName="{ item }">
            <span>{{ item.firstName }} &nbsp;</span>
            <span v-if="item.middle">{{ item.middle }}&nbsp;</span>
            <span v-if="item.lastName">{{ item.lastName }}</span>
          </template>
          <template v-slot:item.action="{ item }">
            <v-btn icon :to="'/customers/' + item.id" color="primary">
              <v-icon small color="grey">mdi-account-settings</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card>
    </v-row>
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

<style scoped lang="scss"></style>
