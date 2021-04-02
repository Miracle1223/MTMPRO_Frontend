<template>
  <v-container>
    <v-card outlined flat>
      <v-card-title class="headline">
        <v-row no-gutters class="align-center">
          <v-col class="col-12 col-sm-4 col-md-4 mr-auto mobile-pad-title">
            Customers
          </v-col>
          <v-col class="col-12 col-sm-4 col-md-3">
            <v-text-field
              data-private
              placeholder="Search Customers"
              v-model="search"
              outlined
              hide-details
              prepend-inner-icon="mdi-magnify"
              dense
              autofocus
            ></v-text-field>
          </v-col>
          <v-col
            class="text-right col-12 col-sm-4 col-md-2"
            style="min-width: fit-content;"
          >
            <v-btn
              color="primary"
              depressed
              large
              @click="$refs.customerModal.open()"
              class="btn-xs-100"
            >
              <v-icon dark class="mr-3">mdi-account-plus</v-icon>Add Customer
            </v-btn>
          </v-col>
        </v-row>
      </v-card-title>
      <v-card-text class="pt-6">
        <v-data-table
          data-private
          class="action-icon"
          :headers="headers"
          :items="filteredCustomers"
          :items-per-page="10"
          sort-by="lastOrderDate"
          :loading="false"
          no-data-text="No Data"
          :custom-sort="customSort"
        >
          <!-- :search="search" -->
          <template v-slot:[`item.userName`]="{ item }">
            <router-link :to="'/customers/' + item.id + '?tab=details'">
              {{ item | name }}
            </router-link>
          </template>
          <template v-slot:[`item.lastOrder`]="{ item }">
            <span>{{ item.lastOrderDate }}</span>
          </template>
          <template v-slot:[`item.userEmail`]="{ item }">
            <a :href="'mailto:' + item.email">
              <div>
                <span style="margin-right: 3px;">{{ item.email }}</span>
              </div>
            </a>
          </template>
          <template v-slot:[`item.userPhone`]="{ item }">
            <span>{{ item.phonePrimary }}</span>
            <span v-if="item.phonePrimaryType" class="phone-type"
              >({{ item.phonePrimaryType }})</span
            >
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              :to="'/customers/' + item.id + '?tab=details'"
              class="float-right"
            >
              <v-icon size="18" left>mdi-account</v-icon>
              View
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <CustomerModal ref="customerModal" @customerCreated="addNewCustomer" />
    <!-- @customerSaved="updateCustomer" -->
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
      vm.customers.forEach(el => {
        if (el.lastOrderDate.length > 10) {
          el.lastOrderDate = filters.filteredDate(el.lastOrderDate);
        }
      });
      if (resp.data.length) {
        localStorage.setItem("storeName", resp.data[0].store.name);
        window.dispatchEvent(
          new CustomEvent("storeName-ls", {
            detail: {
              storage: localStorage.getItem("storeName")
            }
          })
        );
      }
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
        { text: "Name", value: "userName", sortable: true },
        { text: "Last Order", value: "lastOrder", sortable: true },
        { text: "Email", value: "userEmail", sortable: false },
        { text: "Primary Number", value: "userPhone", sortable: false },
        { value: "action", sortable: false }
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
      const fullName = lowerSearch.split(" ");
      const firstName = fullName[0];
      const lastName = fullName[fullName.length - 1];
      return this.customers.filter(cust => {
        return (
          cust.firstName.toLowerCase().includes(lowerSearch) ||
          cust.lastName.toLowerCase().includes(lowerSearch) ||
          (cust.firstName.toLowerCase().includes(firstName) &&
            cust.lastName.toLowerCase().includes(lastName))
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
      this.$router.push("/customers/" + cust.id + "?tab=details");
    },
    // updateCustomer(cust) {
    //   const i = this.customers.indexOf(c => (c.id = cust.id));
    //   this.customers[i] = cust;
    // }
    customSort: function(items, index, isDesc) {
      items.sort((a, b) => {
        if (index[0] == "date") {
          if (!isDesc[0]) {
            return new Date(b[index]) - new Date(a[index]);
          } else {
            return new Date(a[index]) - new Date(b[index]);
          }
        } else {
          if (typeof a[index] !== "undefined") {
            if (!isDesc[0]) {
              return a[index]
                .toLowerCase()
                .localeCompare(b[index].toLowerCase());
            } else {
              return b[index]
                .toLowerCase()
                .localeCompare(a[index].toLowerCase());
            }
          }
        }
      });
      return items;
    }
  },
  filters
};
</script>

<style scoped lang="scss">
tbody::v-deep tr td:first-child {
  background: blue;
  font-weight: 600 !important;
}
.phone-type {
  text-transform: lowercase;
  margin-left: 6px;
  color: rgba(0, 0, 0, 0.6);
}
</style>
