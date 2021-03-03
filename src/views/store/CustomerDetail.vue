<template>
  <v-container>
    <v-card outlined flat>
      <!--Heading-->
      <v-card-title>
        <v-row no-gutters class="pt-2">
          <v-icon
            size="62"
            class="ml-n1 mr-4 d-inline-block"
            color="grey lighten-2"
            style="vertical-align: top"
          >
            mdi-account-circle
          </v-icon>
          <div class="d-inline-block">
            <div data-private class="headline">{{ customer | name }}</div>
            <div
              data-private
              class="d-block text-subtitle-1 grey--text text--darken-1 pa-0"
            >
              {{ customer.title }}
              <span v-if="customer.company" style="line-height: 1.7rem">
                at {{ customer.company }}</span
              >
              <span v-if="customer.dob" class="d-block mt-3">
                <v-icon size="20" class="mr-1" color="grey">
                  mdi-calendar-star
                </v-icon>
                {{ customer.dob }}
              </span>
            </div>
          </div>

          <!--<v-btn
                icon
                color="red"
                class="ml-3"
                @click="$refs.removeuser.open()">
                <v-icon>mdi-trash-can</v-icon>
              </v-btn>-->
        </v-row>
      </v-card-title>

      <!-- Tabs -->
      <v-tabs ref="tabs" v-model="tab" class="mt-6">
        <v-tab class="px-9 tab-format" href="#details">
          <v-icon left class="pr-1" size="22">mdi-account</v-icon>
          Customer Details
        </v-tab>
        <v-tab class="px-9 tab-format" href="#orders">
          <v-icon left class="pr-1" size="20">mdi-folder-multiple</v-icon>
          Orders
          <div class="order-count d-flex justify-center align-center">
            <span style="top:-2px; position:relative;">{{
              customer.orderCount
            }}</span>
          </div>
        </v-tab>
        <v-tab class="px-9 tab-format" href="#measurements">
          <v-icon left class="pr-1" size="22">mdi-human-male-height</v-icon>
          Measurements
        </v-tab>
      </v-tabs>

      <v-tabs-items :value="tab">
        <v-tab-item value="details">
          <v-divider></v-divider>

          <v-card flat>
            <v-card-text class="text-right">
              <v-btn
                color="primary"
                depressed
                @click="$refs.customerModal.open(customer)"
                large
                class="btn-xs-100"
              >
                <v-icon dark class="mr-2" size="18">mdi-pencil</v-icon>Edit
                Customer
              </v-btn>
            </v-card-text>
            <v-card-text data-private class="pt-0 pb-14">
              <v-row>
                <!-- First column -->
                <v-col class="col-12 col-md-6 col-sm-12 col-xs-12">
                  <v-card outlined class="contact-card-height"
                    ><v-card-title>Contact Info</v-card-title
                    ><v-card-text class="px-0">
                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>Primary Phone</b>
                        </v-col>
                        <v-col cols="7">
                          <a :href="'tel:' + customer.phonePrimary">{{
                            customer.phonePrimary
                          }}</a
                          ><span
                            v-if="customer.phonePrimaryType !== null"
                            style="text-transform:lowercase;"
                            class="pl-1"
                            >({{ customer.phonePrimaryType }})</span
                          >
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>Secondary Phone</b>
                        </v-col>
                        <v-col cols="7">
                          <a :href="'tel:' + customer.phoneSecondary">{{
                            customer.phoneSecondary
                          }}</a>
                          <span
                            v-if="customer.phoneSecondaryType !== null"
                            style="text-transform:lowercase;"
                            class="pl-1"
                            >({{ customer.phoneSecondaryType }})</span
                          >
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="pt-5">
                        <v-col class="col-12"></v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>Email</b>
                        </v-col>
                        <v-col cols="7">
                          <a :href="'mailto:' + customer.email">
                            {{ customer.email
                            }}<v-icon
                              size="16"
                              class="pl-1"
                              v-if="customer.email !== null"
                              color="grey darken-2"
                              dark
                              >mdi-email</v-icon
                            ></a
                          >
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>Website</b>
                        </v-col>
                        <v-col cols="7">
                          <a :href="'//' + customer.websiteUrl" target="_blank"
                            >{{ customer.websiteUrl
                            }}<v-icon
                              size="16"
                              class="pl-1"
                              v-if="customer.websiteUrl !== ''"
                              >mdi-open-in-new</v-icon
                            ></a
                          >
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>LinkedIn</b>
                        </v-col>
                        <v-col cols="7">
                          <a :href="'//' + customer.linkedinUrl" target="_blank"
                            >{{ customer.linkedinUrl
                            }}<v-icon
                              size="16"
                              class="pl-1"
                              v-if="customer.linkedinUrl !== null"
                              >mdi-open-in-new</v-icon
                            ></a
                          >
                        </v-col>
                      </v-row>
                    </v-card-text></v-card
                  >
                </v-col>

                <!--Second Column-->
                <v-col class="col-12 col-md-6 col-sm-12 col-xs-12">
                  <v-card outlined class="contact-card-height"
                    ><v-card-title>Address</v-card-title
                    ><v-card-text class="px-0">
                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>Street</b>
                        </v-col>
                        <v-col cols="7">
                          {{ customer.streetl1 }}
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>Street</b>
                        </v-col>
                        <v-col cols="7">
                          {{ customer.streetl2 }}
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>City</b>
                        </v-col>
                        <v-col cols="7">
                          {{ customer.city }}
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>State</b>
                        </v-col>
                        <v-col cols="7">
                          {{ customer.state }}
                        </v-col>
                      </v-row>

                      <v-row no-gutters class="hover-row py-2 px-6">
                        <v-col cols="5">
                          <b>Zipcode</b>
                        </v-col>
                        <v-col cols="7">
                          {{ customer.zip }}
                        </v-col>
                      </v-row>
                    </v-card-text></v-card
                  >
                </v-col>
              </v-row>
              <v-row>
                <v-col>
                  <v-card outlined>
                    <v-card-title>Notes</v-card-title>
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

        <!--Orders-->
        <v-tab-item value="orders">
          <CustomerOrdersListTable
            :customer="customerOrder"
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
        <!--Measurements-->
        <v-tab-item value="measurements">
          <CustomerMeasurementsListTable
            @updateOngoingCustomer="getCustomer()"
            :garmentTypes="garmentTypes"
            :tblData="cmlt"
          />
          <v-spacer class="pb-10"></v-spacer>
        </v-tab-item>
      </v-tabs-items>
    </v-card>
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
      cmlt: [],
      customerOrder: {}
    };
  },
  mounted() {
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 800);
  },
  computed: {
    tab: {
      set(tab) {
        if (tab === "orders") {
          this.getCustomerOrder();
        } else if (tab === "measurements") {
          this.getCustomerOrder();
          this.fetchGarmentType();
          this.setCMLT();
        }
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
    if (this.tab === "orders") {
      this.getCustomerOrder();
      this.getCustomer();
    } else {
      this.getCustomer();
    }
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
      if (!cust.orderCount) {
        cust["orderCount"] = this.customer.orderCount;
      }
      this.updateCustomerToStore(cust);
    },
    async removeUser() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete("/customers/" + vm.id);
        const obj = {
          message: `Customer deleted`,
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
        // vm.getGarmentType();
        return;
      } else {
        const obj = {
          message: `${resp.response.status}: ${resp.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getCustomerOrder() {
      const vm = this;
      vm.customerOrder = {};
      vm.loadingCOLT = true;
      const resp = await vm.$http.get("/orders/customer/" + vm.id);
      // vm.setCMLT();
      vm.loadingCOLT = false;
      if (resp.status >= 200 && resp.status < 400) {
        vm.customerOrder = { orders: resp.data };
      } else {
        const obj = {
          message: `${resp.response.status}: ${resp.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    // async getGarmentType() {
    //   const vm = this;
    //   const resp = await this.fetchGarmentType();
    //   if (resp.status >= 200 && resp.status < 400) {
    //     // vm.garmentTypes = resp.data;
    //   } else {
    //     const obj = {
    //       message: `${resp.response.status}: ${resp.response.statusText}`,
    //       color: "error"
    //     };
    //     vm.$root.openSnackbar(obj);
    //   }
    // },
    async setCMLT() {
      try {
        const resp = await this.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        // const mastermeasurement = this.ongoingCustomer;
        if (resp && resp.data) {
          let uniqueData = resp.data.reduce((acc, curr) => {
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
          uniqueData = uniqueData.filter(el => el.gtfs.value);
          this.cmlt = uniqueData;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
      }
    }
  },
  filters
};
</script>

<style scoped lang="scss">
.v-tabs::v-deep .v-slide-group__prev.v-slide-group__prev--disabled {
  display: none !important;
}
.v-tab.tab-format {
  letter-spacing: 0.015rem;
  font-size: 1rem;
  text-transform: none;
  font-weight: 400;
}
//Tab active icon color
.v-tab.v-tab--active::v-deep > .theme--light.v-icon {
  color: var(--v-primary-base) !important;
}
.v-tab::v-deep > .theme--light.v-icon {
  color: #aaa !important;
  margin-bottom: -2px;
}
.order-count {
  background: #f2f2f2;
  font-size: 0.85rem;
  width: 28px;
  height: 28px;
  border-radius: 20px;
  margin-left: 9px;
  vertical-align: middle;
  padding-top: 4px;
  font-weight: 500;
}
.contact-card-height {
  min-height: 300px;
}
.hover-row:hover {
  background: {
    color: #f8f8f8;
  }
}
.hover-row i {
  display: none;
  top: -1px;
}
.hover-row a:hover i {
  display: inline;
}
@media only screen and (max-width: 600px) {
  .customer-name {
    font-size: 1.6rem !important;
  }
}
</style>
