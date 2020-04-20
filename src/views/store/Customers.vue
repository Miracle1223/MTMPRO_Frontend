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
          <v-btn color="primary" @click="$refs.customerModal.open()"
            >Create</v-btn
          >
        </div>
        <CustomerModal ref="customerModal" @customerCreated="addNewCustomer" />
        <!-- @customerSaved="updateCustomer" -->

        <v-divider></v-divider>
        <v-expansion-panels accordion multiple hover flat>
          <template v-for="cust in filteredCustomers">
            <v-expansion-panel :key="cust.id">
              <v-expansion-panel-header v-slot="{ open }">
                <v-row no-gutters>
                  <v-col cols="4" class="d-flex align-center subtitle-2"
                    >{{ cust.firstName }}
                    {{ cust.middleName }}
                    {{ cust.lastName }}</v-col
                  >
                  <v-col cols="8" class="text--secondary">
                    <v-fade-transition leave-absolute>
                      <div>
                        <span v-if="open"></span>
                        <!-- <v-row
                      v-else
                      no-gutters
                      style="width: 100%"
                    >
                      <v-col cols="6">Num Orders 0</v-col>
                    </v-row> -->
                      </div>
                    </v-fade-transition>
                  </v-col>
                </v-row>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <v-row>
                  <v-col cols="4">
                    <v-card flat outlined>
                      <v-card-title>
                        <v-icon size="50" dark color="grey"
                          >mdi-account-box-outline</v-icon
                        >
                        Customer Info</v-card-title
                      >
                      <v-card-text>
                        <v-container fluid class="py-0">
                          <v-row dense>
                            <v-col cols="12">
                              <b>Phone:</b> {{ cust.phonePrimary | emptify }}
                            </v-col>
                            <v-col cols="12">
                              <b>Email:</b> {{ cust.email | emptify }}
                            </v-col>
                          </v-row>
                        </v-container>
                      </v-card-text>
                    </v-card>
                  </v-col>
                  <v-col cols="auto">
                    <v-btn
                      :to="'/customers/' + cust.id"
                      color="primary"
                      x-large
                      right
                      height="100%"
                      >Manage</v-btn
                    >
                  </v-col>
                  <!-- <v-col cols='auto'>
                    <v-card color='primary' dark height='100%'>
                      <v-card-title>
                        Manage Customer
                      </v-card-title>
                    </v-card>
                  </v-col> -->
                </v-row>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </template>
        </v-expansion-panels>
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
      search: ""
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
