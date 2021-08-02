<template>
  <v-container class="with-help-bar">
    <v-row no-gutters>
      <v-col>
        <router-link :to="'/customers'" class="router-btn">
          <v-btn plain :ripple="false">
            <v-icon left size="18">
              mdi-arrow-left
            </v-icon>
            Back to Customers
          </v-btn>
        </router-link> </v-col
      ><v-spacer></v-spacer>
      <v-col class="text-right">
        <!-- <v-btn plain :ripple="false" @click="startTour()">
          <v-icon left size="18">
            mdi-map-marker-outline
          </v-icon>
          Quick Tour
        </v-btn> -->
        <!-- <v-btn
          plain
          :ripple="false"
          @click="
            openSupportSite('https://support.mtmpro.com/customer-profile/')
          "
        >
          <v-icon left size="18">
            mdi-play-circle-outline
          </v-icon>
          Watch Demo
        </v-btn> -->
      </v-col>
    </v-row>
    <v-card outlined>
      <!--Heading-->
      <v-card-title class="pb-10">
        <v-row no-gutters class="pt-2">
          <v-col>
            <v-icon
              size="62"
              class="ml-n1 mr-4 d-inline-block"
              color="grey lighten-2"
              style="vertical-align: top"
            >
              mdi-account-circle
            </v-icon>
            <div class="d-inline-block">
              <v-card-title class="headline pa-0">
                {{ customer | name }}
                <v-btn
                  icon
                  small
                  plain
                  class="ml-1"
                  @click="$refs.customerModal.open(customer)"
                  ><v-icon size="19">mdi-pencil</v-icon></v-btn
                >
              </v-card-title>
              <div
                data-private
                class="d-block text-subtitle-1 grey--text text--darken-1"
              >
                {{ customer.title }}
                <span v-if="customer.company" style="line-height: 1.7rem">
                  at {{ customer.company }}</span
                >
              </div>
            </div>
          </v-col>
        </v-row>
      </v-card-title>
      <!-- Tabs -->
      <v-tabs
        ref="tabs"
        v-model="tab"
        :vertical="$vuetify.breakpoint.mdAndUp"
        :class="$vuetify.breakpoint.smAndDown ? 'horizontal' : 'vertical'"
      >
        <v-tab href="#orders" data-tour-step="3">
          <v-icon left class="pr-1" size="23">mdi-folder-open</v-icon>
          Orders
          <div class="order-count d-flex justify-center align-center">
            <span style="top:-2px; position:relative;">{{
              customer.orderCount
            }}</span>
          </div>
        </v-tab>
        <v-tab href="#measurements" data-tour-step="6">
          <v-icon left class="pr-1" size="23">mdi-human-male-height</v-icon>
          Measurements
        </v-tab>
        <v-tab href="#wardrobe" data-tour-step="6">
          <v-icon left class="pr-1" size="23">mdi-select-inverse</v-icon>
          Wardrobe
        </v-tab>
        <v-tab href="#details" data-tour-step="1">
          <v-icon left class="pr-1" size="23">mdi-account-box-outline</v-icon>
          Contact Details
        </v-tab>
        <div style="height:30px" class="d-block"></div>

        <v-tabs-items :value="tab">
          <v-tab-item
            value="details"
            transition="fade-up"
            reverse-transition="fade-up"
          >
            <v-card flat>
              <v-card-title class="title">
                <v-row class="align-center">
                  <v-col
                    class="col-12 col-sm-4 col-md-12 mr-auto mobile-pad-title"
                  >
                    <v-btn
                      :large="$vuetify.breakpoint.xs"
                      :block="$vuetify.breakpoint.xs"
                      @click="$refs.customerModal.open(customer)"
                      color="primary"
                      data-tour-step="2"
                    >
                      <v-icon left size="16">mdi-pencil</v-icon>Edit Contact
                      Details
                    </v-btn>
                  </v-col>
                </v-row>
              </v-card-title>
              <v-card-text data-private class="pt-3">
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
                            <a
                              :href="'//' + customer.websiteUrl"
                              target="_blank"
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
                            <a
                              :href="'//' + customer.linkedinUrl"
                              target="_blank"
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
                <v-row class="mt-2">
                  <v-col>
                    <v-card outlined>
                      <v-card-title>Notes</v-card-title>
                      <v-card-text class="px-6">
                        <span v-if="customer.dob" class="d-block mt-3">
                          <v-icon size="20" class="mr-1">
                            mdi-calendar-star
                          </v-icon>
                          {{ customer.dob }}
                        </span>
                        <p v-html="customer.notes"></p> </v-card-text
                    ></v-card>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-tab-item>

          <!--Orders-->
          <v-tab-item value="orders" transition="fade-up">
            <CustomerOrdersListTable
              :customer="customerOrder"
              :loadingCOLT="loadingCOLT"
            />
            <v-spacer class="pb-10"></v-spacer>
          </v-tab-item>

          <!--Measurements-->
          <v-tab-item value="measurements" transition="fade-up">
            <CustomerMeasurementsListTable
              @updateOngoingCustomer="getCustomer()"
              :garmentTypes="garmentTypes"
              :tblData="cmlt"
            />
            <v-spacer class="pb-10"></v-spacer>
          </v-tab-item>

          <!--Wardrobe-->
          <v-tab-item value="wardrobe" transition="fade-up">
            <CustomerWardrobe :customerWardobe="customerWardobe" />
            <v-spacer class="pb-10"></v-spacer>
          </v-tab-item>
        </v-tabs-items>
      </v-tabs>
      <CustomerModal ref="customerModal" @customerSaved="updateCustomer" />
    </v-card>
    <v-tour name="customerTour" :steps="steps" :options="tourOptions"></v-tour>
  </v-container>
</template>

<script>
import { openSupportSite } from "@/utils/supportSite";
import CustomerModal from "@/components/store/CustomerModal";
import CustomerOrdersListTable from "@/components/store/CustomerOrdersListTable";
import CustomerMeasurementsListTable from "@/components/store/CustomerMeasurementsListTable";
import CustomerWardrobe from "@/components/store/CustomerWardrobe";
import { mapActions, mapGetters, mapMutations } from "vuex";
import { isNullish, filters } from "@/utils/utils";
import Vue from "vue";
//tour
import VueTour from "vue-tour";
import "@/scss/tour.scss";
Vue.use(VueTour);

export default {
  name: "CustomerDetails",
  components: {
    CustomerModal,
    CustomerOrdersListTable,
    CustomerMeasurementsListTable,
    CustomerWardrobe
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
      customerOrder: {},
      customerWardobe: [],
      tourOptions: {
        labels: {
          buttonSkip: "End Tour",
          buttonPrevious: "Previous",
          buttonNext: "Next",
          buttonStop: "Finish"
        }
      },
      steps: [
        {
          target: '[data-tour-step="1"]',
          content: `<i class="v-icon mdi mdi-cursor-default-click mr-2" style="font-size: 25px;"></i>Click <b>Customer Details</b>, then click Next.`
        },
        {
          target: '[data-tour-step="1"]',
          header: {
            title: "Customer Details"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          target: '[data-tour-step="2"]',
          header: {
            title: "Edit Customer"
          },
          content: `This action allows you to edit information about the customer. The information you enter is displayed in the the 'Customer Details' section below.`
        },
        {
          target: '[data-tour-step="3"]',

          content: `<i class="v-icon mdi mdi-cursor-default-click mr-2" style="font-size: 25px;"></i>Click <b>Orders</b>, then click Next to continue.`
        },
        {
          target: '[data-tour-step="3"]',
          header: {
            title: "Orders"
          },
          content: `This is where you can add, open, and edit this customer's orders.`
        },
        {
          target: '[data-tour-step="4"]',
          header: {
            title: "Add New Order"
          },
          content: `This important action will create a new order for the customer. From here, you can design garments and print your locked orders. You can also add measurements for the customer when creating a new order.`
        },
        {
          target: '[data-tour-step="5"]',
          content: `All of the orders will be organized here, where they can be viewed or edited.`
        },
        {
          target: '[data-tour-step="6"]',
          content: `<i class="v-icon mdi mdi-cursor-default-click mr-2" style="font-size: 25px;"></i>Click <b>Measurements</b>, then click Next.`
        },
        {
          target: '[data-tour-step="6"]',
          header: {
            title: "Measurements"
          },
          content: `This is where you can view and edit the customer's measurements.`
        },
        {
          target: '[data-tour-step="7"]',
          header: {
            title: "Add Measurements"
          },
          content: `This action allows you to add measurements for any type of garment for this customer. </br></br>Keep in mind that you can also add measurements when you are working with orders.`
        },
        {
          target: '[data-tour-step="8"]',
          content: `The customer's measurements will be organized here, where they can be edited at any time.</br></br>Once measurements are added, they will automatically be applied to garments on new orders.`
        }
      ]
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
        if (tab === "orders" && Object.keys(this.customerOrder).length === 0) {
          this.getCustomerOrder();
        } else if (tab === "measurements") {
          this.getCustomerOrder();
          this.fetchGarmentType();
          this.setCMLT();
        } else if (tab === "wardrobe") {
          this.getCustomerWardobe();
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
    } else if (this.tab === "wardrobe") {
      this.getCustomer();
      this.getCustomerWardobe();
    } else {
      this.getCustomer();
    }
  },

  methods: {
    openSupportSite,
    startTour() {
      this.$tours["customerTour"].start();
    },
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
          message: `${error.response.statusText}`,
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
      if (resp.status >= 200 && resp.status < 400) {
        vm.setCMLT();
        vm.loadingCOLT = false;
        if (resp.status >= 200 && resp.status < 400) {
          return;
        } else {
          const obj = {
            message: `${resp.response.status}: ${resp.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      }
    },
    async getCustomerOrder() {
      const vm = this;
      vm.customerOrder = {};
      vm.loadingCOLT = true;
      const resp = await vm.$http.get(
        `/orders/customer/${this.storeId}/` + vm.id
      );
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
    async setCMLT() {
      try {
        const resp = await this.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        if (resp && resp.data) {
          resp.data = resp.data.filter(el => el.gtfs.value);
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
          this.cmlt = uniqueData;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
        this.loading = false;
      }
    },
    async getCustomerWardobe() {
      const vm = this;
      const resp = await vm.$http.get(
        `garment/wardrobeGarments/${vm.storeId}/${vm.id}`
      );
      let data = [];
      resp.data.forEach(ele => {
        let obj = {};
        if (ele.form) {
          obj["garmentTypeName"] = ele.form.garmentType
            ? ele.form.garmentType.name
            : ele.form.compositeGarmentType.name;
        } else {
          obj["garmentTypeName"] = ele.garmentTypeName;
        }
        obj["garments"] = [ele];
        data.push(obj);
      });
      let output = [];
      data.forEach(function(item) {
        let existing = output.filter(function(v, i) {
          return v.garmentTypeName == item.garmentTypeName;
        });
        if (existing.length) {
          let existingIndex = output.indexOf(existing[0]);
          output[existingIndex].garments = output[
            existingIndex
          ].garments.concat(item.garments);
        } else {
          output.push(item);
        }
      });
      output.forEach(el => {
        el.garments = el.garments.sort((a, b) => {
          {
            if (a.createdDate < b.createdDate) {
              return 1;
            }
            if (a.createdDate > b.createdDate) {
              return -1;
            }
            return 0;
          }
        });
      });
      output.sort(function(a, b) {
        if (a.garmentTypeName < b.garmentTypeName) {
          return -1;
        }
        if (a.garmentTypeName > b.garmentTypeName) {
          return 1;
        }
        return 0;
      });
      vm.customerWardobe = output;
    }
  },
  filters
};
</script>

<style scoped lang="scss">
.top-sep {
  border-color: rgba(0, 0, 0, 0.06);
}
.v-tabs-items {
  min-height: 580px;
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
  top: 2px;
  left: 1px;
  position: relative;
}
.contact-card-height {
  min-height: 300px;
}
.hover-row:hover {
  background: {
    color: $hover-row-background-color;
  }
}
.hover-row i {
  display: none;
  top: -1px;
}
.hover-row a:hover i {
  display: inline;
}
</style>
