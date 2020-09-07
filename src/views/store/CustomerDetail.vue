<template>
  <v-container>
    <v-lazy>
      <v-card outlined flat>
        <!--Heading-->
        <v-card-title class="text-h4 pl-7 pt-5 pb-6 customer-name">
          <v-icon size="38" dark class="mr-3 pt-1" color="grey lighten-1">
            mdi-account-circle
          </v-icon>

          {{ customer | name }}

          <!--<v-btn
              icon
              color="red"
              class="ml-3"
              @click="$refs.removeuser.open()">
              <v-icon>mdi-trash-can</v-icon>
            </v-btn>-->
        </v-card-title>

        <v-tabs v-model="tab">
          <v-tab class="px-7 tab-format" href="#details">
            <!--          <v-icon left>mdi-account</v-icon>-->
            Customer Details
          </v-tab>
          <v-tab class="px-7 tab-format" href="#measurements">
            <!--          <v-icon left>mdi-pencil-ruler</v-icon>-->
            Measurements
          </v-tab>
          <v-tab class="px-7 tab-format" href="#orders">
            <!--          <v-icon left>mdi-folder-open</v-icon>-->
            Orders
          </v-tab>
        </v-tabs>

        <v-tabs-items :value="tab">
          <v-tab-item value="details">
            <v-divider></v-divider>

            <v-card flat class="mx-2">
              <v-card-title class="pb-1">
                <v-spacer />
                <v-btn
                  color="primary"
                  @click="$refs.customerModal.open(customer)"
                  large
                  class="btn-xs-100"
                >
                  <v-icon size="22" dark class="mr-2">mdi-pencil</v-icon>Edit
                  Customer
                </v-btn>
              </v-card-title>

              <v-card-text class="px-5">
                <v-row>
                  <v-col cols="12" md="6" sm="6" class="col-xs-12">
                    <v-expansion-panels accordion focusable>
                      <v-expansion-panel>
                        <v-expansion-panel-header
                          >Basic Info</v-expansion-panel-header
                        >
                        <v-expansion-panel-content>
                          <v-row dense class="mt-3">
                            <v-col cols="5">
                              <b>Title</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.title | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>Company</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.company | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>DOB</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.dob | filteredDate }}
                            </v-col>
                          </v-row>
                        </v-expansion-panel-content>
                      </v-expansion-panel>

                      <v-expansion-panel>
                        <v-expansion-panel-header
                          >Contact Info</v-expansion-panel-header
                        >
                        <v-expansion-panel-content>
                          <v-row dense class="mt-3">
                            <v-col cols="5">
                              <b>Primary Phone</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.phonePrimary | emptify }}
                              {{ customer.phonePrimaryType | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>Secondary Phone</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.phoneSecondary | emptify }}
                              {{ customer.phoneSecondaryType | emptify }}
                            </v-col>
                          </v-row>

                          <v-row>
                            <v-col cols="12"></v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>Email</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.email | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>Website</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.websiteUrl | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>LinkedIn</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.linkedinUrl | emptify }}
                            </v-col>
                          </v-row>
                        </v-expansion-panel-content>
                      </v-expansion-panel>

                      <v-expansion-panel>
                        <v-expansion-panel-header
                          >Address</v-expansion-panel-header
                        >
                        <v-expansion-panel-content>
                          <v-row dense class="mt-3">
                            <v-col cols="5">
                              <b>Street</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.streetl1 | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>Street</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.streetl2 | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>City</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.city | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>State</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.state | emptify }}
                            </v-col>
                          </v-row>

                          <v-row dense>
                            <v-col cols="5">
                              <b>Zipcode</b>
                            </v-col>
                            <v-col cols="7">
                              {{ customer.zip | emptify }}
                            </v-col>
                          </v-row>
                        </v-expansion-panel-content>
                      </v-expansion-panel>
                    </v-expansion-panels>
                  </v-col>

                  <!--Second Column-->
                  <v-col cols="12" md="6" sm="6" class="col-xs-12">
                    <v-card outlined class="elevation-0">
                      <div class="v-expansion-panel-header">Notes</div>
                      <v-card-text class="px-6"
                        ><p v-html="customer.notes"></p> </v-card-text
                    ></v-card>
                  </v-col>
                </v-row>
              </v-card-text>

              <CustomerModal
                ref="customerModal"
                @customerSaved="updateCustomer"
              />
            </v-card>
          </v-tab-item>

          <!--Measurements-->
          <v-tab-item value="measurements">
            <CustomerMeasurementsListTable
              @updateOngoingCustomer="getCustomer()"
              :garmentTypes="garmentTypes"
              :tblData="cmlt"
            />
            <v-spacer class="pb-10"></v-spacer>
          </v-tab-item>
          <v-tab-item value="orders">
            <CustomerOrdersListTable
              :customer="customer"
              :loadingCOLT="loadingCOLT"
            />
            <v-spacer class="pb-10"></v-spacer>
            <remove-prompt-modal
              :isLoading="loading"
              :headerText="headerText"
              :bodyText="bodyText"
              @remove="removeUser()"
              ref="removeuser"
            />
          </v-tab-item>
        </v-tabs-items>
      </v-card>
    </v-lazy>
  </v-container>
</template>

<script>
import CustomerModal from "@/components/store/CustomerModal";
import CustomerOrdersListTable from "@/components/store/CustomerOrdersListTable";
import CustomerMeasurementsListTable from "@/components/store/CustomerMeasurementsListTable";
import RemovePromptModal from "@/components/store/RemovePromptModal";
import { mapActions, mapGetters, mapMutations } from "vuex";
import { isNotNullish, isNullish, filters } from "../../utils/utils";
export default {
  name: "CustomerDetails",
  components: {
    CustomerModal,
    CustomerOrdersListTable,
    CustomerMeasurementsListTable,
    RemovePromptModal
  },
  props: {
    id: {
      type: String
    }
  },
  data() {
    return {
      loading: false,
      headerText: "Delete customer",
      bodyText:
        "Are you sure you want to delete this customer? This cannot be undone.",
      loadingCOLT: false,
      cmlt: []
    };
  },
  computed: {
    tab: {
      set(tab) {
        this.$router.replace({ query: { ...this.$route.query, tab } });
      },
      get() {
        return this.$route.query.tab;
      }
    },
    ...mapGetters({
      storeId: "storeId",
      customer: "customer/getCustomer",
      garmentTypes: "customer/getGarmentTypes",
      ongoingCustomer: "ongoingCustomer"
    }),
    address() {
      const vm = this;
      return isNullish(vm.customer.address) &&
        isNullish(vm.city) &&
        isNullish(vm.state) &&
        isNullish(vm.zip)
        ? "--"
        : `${vm.customer.address} ${vm.customer.city}${
            vm.customer.city ? ", " : ""
          }${vm.customer.state} ${vm.customer.zip}`;
    }
  },
  created() {
    this.getCustomer();
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer", // will setOngoingCustomer
      fetchGarmentType: "customer/fetchGarmentType"
    }),
    ...mapMutations({
      updateCustomerToStore: "customer/SET_CUSTOMER"
    }),
    updateCustomer(cust) {
      this.updateCustomerToStore(cust);
    },
    async removeUser() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete("/customers/" + vm.id);
        const obj = {
          message: `Customer has been successfully deleted!`,
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
        vm.$refs.removeuser.cancel();
        vm.$router.push("/customers");
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
      }
    },
    async getCustomer() {
      const vm = this;
      vm.loadingCOLT = true;
      const resp = await this.fetchCustomer({ customerId: vm.id });
      vm.setCMLT();
      vm.loadingCOLT = false;
      if (resp.status >= 200 && resp.status < 400) {
        vm.getGarmentType();
      } else {
        const obj = {
          message: `${resp.response.status}: ${resp.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getGarmentType() {
      const vm = this;
      const resp = await this.fetchGarmentType();
      if (resp.status >= 200 && resp.status < 400) {
        // vm.garmentTypes = resp.data;
      } else {
        const obj = {
          message: `${resp.response.status}: ${resp.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    setCMLT() {
      const { mastermeasurement } = this.ongoingCustomer || {};
      if (mastermeasurement && mastermeasurement.length) {
        const uniqueData = mastermeasurement.reduce((acc, curr) => {
          if (curr.parentGarmentType) {
            let te = acc.findIndex(
              t =>
                t.parentGarmentType.name == curr.parentGarmentType.name &&
                t.manufacturer.name === curr.manufacturer.name
            );
            if (te < 0) {
              acc.push(curr);
            }
            return acc;
          } else {
            return acc;
          }
        }, []);
        this.cmlt = uniqueData;
      }
    }
  },
  filters
};
</script>

<style scoped lang="scss">
.v-tab::v-deep,
.v-tabs::v-deep .v-tabs-slider-wrapper {
}

.v-tab.tab-format {
  letter-spacing: 0.04rem;
  font-size: 0.95rem;
  text-transform: none;
  font-weight: 400;
}

.v-expansion-panel:before {
  -webkit-box-shadow: 0 0px 0px 1px rgba(0, 0, 0, 0.1);
  box-shadow: 0 0px 0px 1px rgba(0, 0, 0, 0.1);
}
.v-tabs::v-deep .v-slide-group__prev.v-slide-group__prev--disabled {
  display: none !important;
}
@media only screen and (max-width: 600px) {
  .text-h4.customer-name {
    font-size: 1.6rem !important;
  }
}
</style>
