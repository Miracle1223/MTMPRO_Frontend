<template>
  <v-container class="with-help-bar">
    <v-row no-gutters>
      <v-col>
        <router-link :to="'/customers'" class="router-btn">
          <v-btn depressed :ripple="false" plain>
            <v-icon left size="18"> mdi-arrow-left </v-icon>
            <span>Back to Customers</span>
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
      <v-card-title
        class="pt-6"
        :class="$vuetify.breakpoint.xsOnly ? 'pb-2' : 'pb-10'"
      >
        <v-row>
          <v-col class="col-12 col-xs-12 col-sm-8 col-md-8">
            <!-- Avatar and Header -->
            <div
              class="d-flex align-start"
              :class="
                $vuetify.breakpoint.smAndDown
                  ? 'flex-column'
                  : !customer.profilePicUrl
                  ? 'mt-n1'
                  : 'flex-row'
              "
              style="width: 100%"
            >
              <v-avatar
                :size="$vuetify.breakpoint.smAndDown ? 76 : 86"
                :class="$vuetify.breakpoint.smAndDown ? 'mb-2' : ''"
                class="mr-5 ml-1 elevation-2 d-flex"
                v-if="customer.profilePicUrl"
              >
                <img :src="UpdateAvatarURL(customer.profilePicUrl)" />
              </v-avatar>
              <v-icon
                v-else
                size="64"
                class="mr-3 d-flex"
                color="grey lighten-2"
                style="margin-top:"
              >
                mdi-account-circle
              </v-icon>
              <div class="d-flex flex-column" style="height: 100%">
                <v-card-title
                  class="headline pa-0 d-flex align-self-start"
                  style="flex-wrap: nowrap"
                >
                  {{ customer | name }}
                  <v-btn
                    icon
                    small
                    plain
                    class="ml-1 d-flex"
                    color="grey"
                    @click="$refs.customerModal.open(customer)"
                    ><v-icon size="18">mdi-pencil</v-icon></v-btn
                  >
                </v-card-title>
                <div
                  data-private
                  class="d-flex text-subtitle-1 grey--text text--darken-1 mt-n1 mb-1"
                  style="white-space: nowrap;"
                >
                  <span>{{ customer.title }}</span>
                  <span v-if="customer.company" style="line-height: 1.7rem">
                    <span v-if="customer.title && customer.company"
                      >&nbsp;at&nbsp;</span
                    >{{ customer.company }}</span
                  >
                </div>
                <div
                  class="d-flex flex-row align-center"
                  style="margin-top: -2px; font-size: .9rem; font-weight: 400"
                >
                  <span
                    ><a :href="'mailto:' + customer.email">
                      {{ customer.email }}</a
                    ></span
                  ><span
                    class="text-sep"
                    style="margin-top: -8px"
                    v-if="customer.email && customer.phonePrimary"
                    >·</span
                  >
                  <span v-if="$vuetify.breakpoint.xsOnly"
                    ><a :href="'tel:' + customer.phonePrimary">
                      {{ customer.phonePrimary }}</a
                    ></span
                  >
                  <span v-else class="grey--text text--darken-1">{{
                    customer.phonePrimary
                  }}</span>
                </div>
              </div>
            </div>
          </v-col>

          <!-- Assign User -->
          <v-col
            v-if="!$auth.isStoreUser"
            class="col-12 col-xs-12 col-sm-4 col-md-4"
          >
            <v-card-text
              class="pa-0 d-flex"
              :class="$vuetify.breakpoint.smAndUp ? 'justify-end' : 'ml-n2'"
            >
              <div class="d-flex">
                <div>
                  <div
                    class="ml-3 grey--text"
                    style="font-size: .875rem; width: 270px"
                  >
                    Assigned to
                  </div>
                  <div style="max-width: 280px">
                    <v-select
                      v-model="selectedAssignee"
                      :label="assignLabel"
                      :items="users"
                      item-text="name"
                      :menu-props="{
                        offsetY: true,
                        transition: 'slide-y-transition',
                        nudgeBottom: 2
                      }"
                      multiple
                      class="assign-input px-0"
                      solo
                      flat
                      :append-icon="
                        $vuetify.breakpoint.xsAndDown ? '' : 'mdi-menu-down'
                      "
                      hide-details
                    >
                      <!-- append-icon="" -->
                      <template v-slot:selection="{ item, index }">
                        <div>
                          <v-chip
                            v-if="index === 0"
                            color="grey lighten-4"
                            class="ml-n1 mr-2"
                            style="cursor:pointer"
                          >
                            <!-- <v-avatar left>
              <v-img src="https://i.pravatar.cc/72"></v-img>
            </v-avatar> -->
                            {{ item.name }}</v-chip
                          >
                          <v-chip
                            v-if="index === 1"
                            color="grey lighten-4"
                            class="ml-n1 mr-2"
                            style="cursor:pointer"
                          >
                            <span>
                              +{{ selectedAssignee.length - 1 }}
                              <span v-if="selectedAssignee.length === 2"
                                >other</span
                              ><span v-else>others</span>
                            </span>
                          </v-chip>
                        </div>
                      </template></v-select
                    >
                  </div>
                </div>
              </div>
            </v-card-text>
          </v-col>
        </v-row>
      </v-card-title>
      <!-- Tabs -->
      <v-tabs ref="tabs" v-model="tab" class="horizontal">
        <!--  :vertical="$vuetify.breakpoint.mdAndUp"
        :class="$vuetify.breakpoint.smAndDown ? 'horizontal' : 'vertical'" -->
        <v-tab href="#orders">
          <!-- <v-icon v-if="$vuetify.breakpoint.smAndUp" left class="pr-1" size="23"
            >mdi-folder-open</v-icon
          > -->
          Orders
          <!-- <div class="order-count d-flex justify-center align-center">
            <span style="top: -2px; position: relative">{{
              customer.orderCount
            }}</span>
          </div> -->
        </v-tab>
        <v-tab href="#measurements">
          <!-- <v-icon left v-if="$vuetify.breakpoint.smAndUp" class="pr-1" size="23"
            >mdi-human-male-height</v-icon
          > -->
          Measurements
        </v-tab>
        <v-tab href="#wardrobe">
          <!-- <v-icon v-if="$vuetify.breakpoint.smAndUp" left class="pr-1" size="23"
            >mdi-select-inverse</v-icon
          > -->
          Wardrobe
        </v-tab>
        <v-tab href="#details">
          <!-- <v-icon v-if="$vuetify.breakpoint.smAndUp" left class="pr-1" size="23"
            >mdi-phone</v-icon
          > -->
          Contact Details
        </v-tab>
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
                    >
                      <v-icon left size="16">mdi-pencil</v-icon>Edit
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
                              style="text-transform: lowercase"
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
                              style="text-transform: lowercase"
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
      users: [],
      loading: false,
      headerText: "Delete customer",
      bodyText:
        "Are you sure you want to delete this customer? This cannot be undone.",
      loadingCOLT: false,
      cmlt: [],
      customerOrder: {},
      customerWardobe: [],
      selectedAssignee: [],
      assignLabel: "Unassigned"
    };
  },
  mounted() {
    if (!this.$auth.isStoreUser) {
      this.getStoreUsers();
    }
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
    UpdateAvatarURL(url) {
      const dynamicWidth =
        "c_thumb,g_face,h_150,w_150,e_fill_light,e_auto_color/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position)
      ].join("");
      return output;
    },
    assignCustomer() {
      const obj = {
        message: `CustomerName is now assigned to SelectedUserName`,
        color: "success"
      };
      this.$root.openSnackbar(obj);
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
    },
    async getStoreUsers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/stores/users/${this.storeId}?custId=${this.id}`
        );
        let filteredData = [];
        resp.data.forEach(el => {
          let obj = {};
          if (
            el.app_metadata &&
            el.app_metadata.roles &&
            el.app_metadata.roles.length
          ) {
            obj["name"] =
              el.user_metadata.firstName + " " + el.user_metadata.lastName;
            obj["id"] = el.user_id;
            obj["role"] = el.app_metadata.roles[0];
            filteredData.push(obj);
            if (el.checked) {
              this.selectedAssignee.push(obj.name);
            }
          }
        });
        this.users = filteredData;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async putAssignee(param) {
      try {
        await this.$http.post(
          `customers/user/${this.ongoingCustomer.id}/${param}`
        );
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
    },
    async deleteAsignee(param) {
      try {
        await this.$http.delete(
          `customers/user/${this.ongoingCustomer.id}/${param}`
        );
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
    }
  },
  watch: {
    selectedAssignee(newVal, oldVal) {
      if (newVal && newVal.length) {
        this.assignLabel = "Assign to";
      } else {
        this.assignLabel = "Unassigned";
      }
      if (newVal.length < oldVal.length) {
        const removedAssignee = oldVal.filter(i => !newVal.includes(i));
        const getID = this.users.filter(i => i.name === removedAssignee[0]);
        this.deleteAsignee(getID[0].id);
      } else if (newVal.length > oldVal.length) {
        const addedAssignee = newVal.filter(i => !oldVal.includes(i));
        const getID = this.users.filter(i => i.name === addedAssignee[0]);
        this.putAssignee(getID[0].id);
      }
    }
  },
  filters
};
</script>

<style scoped lang="scss">
// .assign-input::v-deep .v-input__slot:before,
// .assign-input::v-deep .v-input__slot:after {
//   display: none !important;
// }
.v-chip::v-deep.v-size--default {
  height: 30px;
}
.top-sep {
  border-color: rgba(0, 0, 0, 0.06);
}
.v-tabs-items {
  min-height: 580px;
}

.order-count {
  background: rgba(0, 0, 0, 0.06);
  font-size: 0.825rem;
  width: 26px;
  height: 26px;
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
