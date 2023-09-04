<template>
  <div>
    <v-container class="pb-0">
      <v-card flat>
        <!--Heading-->

        <div
          :class="$vuetify.breakpoint.xsOnly ? 'pb-2' : 'pt-2 pb-3'"
          class="px-6"
        >
          <div class="relative mb-4">
            <router-link to="/customers" class="back-link mb-3"
              ><v-icon>mdi-chevron-left</v-icon
              ><span>Customers</span></router-link
            >
          </div>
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
                  :size="$vuetify.breakpoint.smAndDown ? 76 : 70"
                  :class="$vuetify.breakpoint.smAndDown ? 'mb-2' : ''"
                  :style="
                    $vuetify.breakpoint.smAndDown ? '' : 'margin-top: 5px;'
                  "
                  class="mr-5 d-flex elevation-3"
                  style="filter: saturate(0.75)"
                  v-if="customer.profilePicUrl"
                >
                  <img :src="UpdateAvatarURL(customer.profilePicUrl)" />
                </v-avatar>
                <v-icon
                  v-else
                  size="70"
                  class="mr-3 d-flex"
                  color="grey lighten-2"
                  style="margin-top: -1px; margin-left: -4px"
                >
                  mdi-account-circle
                </v-icon>
                <!-- <v-divider vertical class="mr-4"></v-divider> -->
                <div class="d-flex flex-column" style="height: 100%">
                  <v-card-title
                    class="headline pl-0 pr-0 pt-0 pb-3 d-flex align-self-start"
                    style="flex-wrap: nowrap"
                  >
                    {{ customer | name }}

                    <v-icon
                      size="16"
                      color="grey"
                      @click="$refs.DialogCustomerInfo.open(customer)"
                      class="ml-2 align-self-end"
                      style="margin-bottom: 4px"
                      >mdi-pencil</v-icon
                    >
                  </v-card-title>
                  <v-card-text class="pa-0">
                    <div
                      data-private
                      class="d-flex align-center"
                      style="white-space: nowrap"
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
                      style="
                        margin-top: -2px;
                        font-size: 0.875rem;
                        font-weight: 400;
                      "
                    >
                      <span
                        ><a :href="'mailto:' + customer.email">
                          {{ customer.email }}</a
                        ></span
                      ><span
                        class="text-sep"
                        style="margin-top: -6px"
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
                    <!-- Tagging -->
                    <div
                      class="mt-4 d-flex"
                      :class="
                        $vuetify.breakpoint.smAndUp
                          ? 'mb-7'
                          : $vuetify.breakpoint.xs
                          ? 'mb-5'
                          : ''
                      "
                    >
                      <v-icon
                        color="grey"
                        size="18"
                        style="margin-top: 0.2em"
                        v-if="!selectedTags.length"
                        >mdi-tag</v-icon
                      >
                      <tags-input
                        class="pt-0"
                        element-id="tags"
                        v-model="selectedTags"
                        :existing-tags="tags"
                        :typeahead="true"
                        id-field="id"
                        text-field="tag_name"
                        @tag-added="onTagAdded"
                        @tag-removed="onTagRemoved"
                        typeahead-hide-discard
                        placeholder="add tag"
                        :delete-on-backspace="false"
                        @keyup="lowercase"
                        ref="tagsInput"
                      >
                      </tags-input>
                    </div>
                  </v-card-text>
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
                :class="
                  $vuetify.breakpoint.smAndUp ? 'justify-end' : 'ml-n2 mb-5'
                "
              >
                <div class="d-flex flex-column">
                  <div>
                    <v-card-subtitle class="ml-3 caps pa-0">
                      Permission Visibility
                    </v-card-subtitle>
                    <div style="width: 280px">
                      <v-select
                        dense
                        color="grey darken-4"
                        v-model="selectedAssignee"
                        :label="assignLabel"
                        :items="users"
                        item-text="name"
                        :menu-props="{
                          offsetY: true,
                          transition: 'slide-y-transition',
                          nudgeBottom: 2,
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
                              color="grey lighten-2"
                              class="ml-n1 mr-2"
                              style="cursor: pointer"
                              small
                            >
                              {{ item.name }}</v-chip
                            >
                            <v-chip
                              v-if="index === 1"
                              color="grey lighten-2"
                              class="ml-n1 mr-2"
                              style="cursor: pointer"
                              small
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
                  <div class="mt-5" v-if="isMultiStoreEnabled">
                    <v-card-subtitle class="ml-3 caps pa-0">
                      Origin Store
                    </v-card-subtitle>
                    <div style="width: 280px">
                      <v-select
                        v-model="originStoreLocationId"
                        @change="changeOriginLocation"
                        :items="locations"
                        item-text="location"
                        item-value="id"
                        dense
                        color="grey darken-4"
                        :menu-props="{
                          offsetY: true,
                          transition: 'slide-y-transition',
                          nudgeBottom: 2,
                        }"
                        class="assign-input px-0"
                        solo
                        flat
                        :append-icon="
                          $vuetify.breakpoint.xsAndDown ? '' : 'mdi-menu-down'
                        "
                        hide-details
                      >
                        <!-- append-icon="" -->
                      </v-select>
                    </div>
                  </div>
                </div>
              </v-card-text>
            </v-col>
          </v-row>
        </div>
      </v-card>
    </v-container>
    <div>
      <!-- Tabs -->
      <v-tabs ref="tabs" v-model="tab" class="horizontal">
        <v-tab href="#orders" :ripple="false"> Orders </v-tab>
        <v-tab href="#measurements" :ripple="false"> Measurements </v-tab>
        <v-tab href="#alterations" v-if="isAltsEnabled" :ripple="false">
          Alterations
        </v-tab>
        <v-tab href="#wardrobe" :ripple="false">
          <!-- <v-icon v-if="$vuetify.breakpoint.smAndUp" left class="pr-1" size="23"
            >mdi-select-inverse</v-icon
          > -->
          Wardrobe
        </v-tab>
        <v-tab href="#details"> Contact Details </v-tab>

        <v-tabs-items :value="tab">
          <!--Orders-->
          <v-tab-item value="orders" :transition="false">
            <v-container class="py-0">
              <CustomerOrdersListTable
                :customer="customerOrder"
                :loadingCOLT="loadingCOLT"
              />
              <v-spacer class="pb-10"></v-spacer>
            </v-container>
          </v-tab-item>

          <!--Measurements-->
          <v-tab-item value="measurements" :transition="false">
            <v-container class="py-0">
              <CustomerMeasurementsListTable
                @updateOngoingCustomer="getCustomer()"
                :garmentTypes="garmentTypes"
                :tblData="cmlt"
              />
              <v-spacer class="pb-10"></v-spacer>
            </v-container>
          </v-tab-item>

          <!--Alterations-->
          <v-tab-item
            value="alterations"
            :transition="false"
            v-if="isAltsEnabled"
          >
            <v-container class="py-0">
              <CustomerAlterations
                :customer="customer"
                :garments="garments"
                :alterationTickets="alterationTickets"
                @fetch-tickets="getAlterationData"
              />
              <v-spacer class="pb-10"></v-spacer>
            </v-container>
          </v-tab-item>

          <!--Wardrobe-->
          <v-tab-item value="wardrobe" :transition="false">
            <v-container class="py-0">
              <CustomerWardrobe :customerWardobe="customerWardobe" />
              <v-spacer class="pb-10"></v-spacer>
            </v-container>
          </v-tab-item>

          <!--Details-->
          <v-tab-item value="details" :transition="false">
            <v-container class="py-0">
              <v-card flat>
                <v-card-title class="pt-6">
                  <v-row class="align-center">
                    <v-col
                      class="col-12 col-sm-4 col-md-12 mr-auto pb-0 mobile-pad-title"
                    >
                      <v-btn
                        :large="$vuetify.breakpoint.xs"
                        :block="$vuetify.breakpoint.xs"
                        @click="$refs.DialogCustomerInfo.open(customer)"
                        color="primary"
                        depressed
                      >
                        <v-icon left size="15">mdi-pencil</v-icon>Edit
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
                            <v-col class="cols-12 col-md-5 col-xs-12">
                              <b>Email</b>
                            </v-col>
                            <v-col class="cols-12 col-md-7 col-xs-12">
                              <a :href="'mailto:' + customer.email">
                                {{ customer.email }}
                              </a>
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
                          <!-- <span v-if="customer.dob" class="d-block mt-3">
                            Birthday:{{ customer.dob }}
                          </span> -->
                          <p v-html="customer.notes"></p> </v-card-text
                      ></v-card>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </v-container>
          </v-tab-item>
        </v-tabs-items>
      </v-tabs>
    </div>
    <DialogCustomerInfo
      ref="DialogCustomerInfo"
      @customerSaved="updateCustomer"
      @measurement="tab = 'measurements'"
    />
  </div>
</template>

<script>
import { openSupportSite } from "@/utils/supportSite";
import DialogCustomerInfo from "@/components/store/DialogCustomerInfo";
import CustomerOrdersListTable from "@/components/store/customer-detail/CustomerOrdersListTable";
import CustomerAlterations from "@/components/store/customer-detail/CustomerAlterations";
import CustomerMeasurementsListTable from "@/components/store/customer-detail/CustomerMeasurementsListTable";
import CustomerWardrobe from "@/components/store/customer-detail/CustomerWardrobe";
import { mapActions, mapGetters, mapMutations } from "vuex";
import { isNullish, updateDisplayName } from "@/utils/utils";
import { filters } from "@/utils/filters";

export default {
  name: "CustomerDetails",
  components: {
    DialogCustomerInfo,
    CustomerOrdersListTable,
    CustomerMeasurementsListTable,
    CustomerAlterations,
    CustomerWardrobe,
  },
  props: {
    id: {
      type: String,
    },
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
      assignLabel: "Unassigned",
      selectedTags: [],
      tags: [],
      garments: [],
      alterationTickets: [],
      locations: [],
      loadingCustomer: false,
      originStoreLocationId: null,
    };
  },
  mounted() {
    if (!this.$auth.isStoreUser) {
      this.getStoreUsers();
    }
    this.getStoreLocations();
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 900);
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
        } else if (tab == "alterations") {
          this.getAlterationData();
        } else if (tab === "wardrobe") {
          this.getCustomerWardobe();
        }
        this.$router.replace({ query: { ...this.$route.query, tab } });
      },
      get() {
        return this.$route.query.tab;
      },
    },
    ...mapGetters({
      storeId: "storeId",
      customer: "customer/getCustomer",
      garmentTypes: "customer/getGarmentTypes",
      ongoingCustomer: "ongoingCustomer",
      isAltsEnabled: "isAltsEnabled",
      isMultiStoreEnabled: "isMultiStoreEnabled",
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
    },
  },
  async created() {
    await this.init();
    this.$root.$on("fetch-order", () => {
      this.getCustomerOrder();
    });
  },

  methods: {
    openSupportSite,
    async init() {
      await this.fetchStoreTags();
      if (this.tab === "orders") {
        this.getCustomerOrder();
        this.getCustomer();
      } else if (this.tab === "wardrobe") {
        this.getCustomer();
        this.getCustomerWardobe();
      } else if (this.tab == "measurements") {
        await this.getCustomer();
        await this.fetchGarmentType();
        this.getCustomerOrder();
        this.setCMLT();
      } else if (this.tab == "alterations") {
        await this.getCustomer();
        await this.getAlterationData();
      } else {
        this.getCustomer();
      }
    },
    UpdateAvatarURL(url) {
      const dynamicWidth =
        "c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
    assignCustomer() {
      const obj = {
        message: `CustomerName is now assigned to SelectedUserName`,
        color: "success",
      };
      this.$root.openSnackbar(obj);
    },
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomerWithNoLoading", // will setOngoingCustomer
      fetchGarmentType: "customer/fetchGarmentType",
      setOpenMeasurement: "setOpenMeasurement",
    }),
    ...mapMutations({
      updateCustomerToStore: "customer/SET_CUSTOMER",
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
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
        vm.$refs.removeuser.cancel();
        vm.$router.push("/customers");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
      }
    },
    async getCustomer() {
      const vm = this;
      vm.loadingCOLT = true;
      vm.loadingCustomer = true;
      const resp = await vm.fetchCustomer({ customerId: vm.id });
      if (vm.customer.originStoreLocation) {
        vm.originStoreLocationId = vm.customer.originStoreLocation.id;
      } else {
        vm.originStoreLocationId = null;
      }
      vm.updateTags();
      setTimeout(() => {
        vm.loadingCustomer = false;
      }, 300);
      if (resp.status >= 200 && resp.status < 400) {
        vm.setCMLT();
        vm.loadingCOLT = false;
        if (resp.status >= 200 && resp.status < 400) {
          return;
        } else {
          const obj = {
            message: `${resp.response.status}: ${resp.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
      }
    },
    updateTags() {
      const data = [];
      this.ongoingCustomer.tags.forEach((tag) => {
        let obj = this.tags.find((t) => t.id == tag.tagId);
        if (obj) {
          data.push(obj);
        }
      });

      this.selectedTags = data;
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
          color: "error",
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
          // resp.data = resp.data.filter((el) => el.gtfs.value);
          let uniqueData = resp.data.reduce((acc, curr) => {
            if (curr.parentGarmentType) {
              let te = acc.findIndex(
                (t) =>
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
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
      resp.data.forEach((ele) => {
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
      data.forEach(function (item) {
        let existing = output.filter(function (v, i) {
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
      output.forEach((el) => {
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
      output.sort(function (a, b) {
        if (a.garmentTypeName < b.garmentTypeName) {
          return -1;
        }
        if (a.garmentTypeName > b.garmentTypeName) {
          return 1;
        }
        return 0;
      });
      vm.customerWardobe = output;
      vm.garments = [];
      const preGarments = [];
      output.forEach((group) => {
        preGarments.push(...group.garments);
      });
      preGarments.forEach((garment, index) => {
        let obj = {};
        vm.updateGarment(obj, garment, index);
        vm.garments.push(obj);
      });
      vm.garments.sort((a, b) => {
        if (a.created == null) {
          return 1;
        }
        if (b.created == null) {
          return -1;
        }
        return b.created.getTime() - a.created.getTime();
      });
    },
    async getStoreUsers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/stores/users/${this.storeId}?custId=${this.id}`
        );
        let filteredData = [];
        resp.data.forEach((el) => {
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
          color: "error",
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
          color: "error",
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchStoreTags() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
        vm.tags = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async onTagAdded(item) {
      if (this.loadingCustomer) {
        return;
      }
      const vm = this;
      try {
        if (item.id) {
          const resp = await this.$http.post(
            `/customers/tag/${vm.ongoingCustomer.id}`,
            { tagId: item.id }
          );
        } else {
          const resp = await vm.$http.post(
            `/stores/tags/${this.storeId}`,
            item
          );
          if (resp.data == "failed") {
            const obj = {
              message: "Cannot add tag",
              color: "error",
            };
            vm.$root.openSnackbar(obj);
            return;
          }
          item.id = resp.data.id;
          await this.$http.post(`/customers/tag/${vm.ongoingCustomer.id}`, {
            tagId: item.id,
          });
          await this.fetchStoreTags();
        }
        const obj = {
          message: "Tag added",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async onTagRemoved(item) {
      const vm = this;
      try {
        const resp = await this.$http.delete(
          `/customers/tag/${vm.ongoingCustomer.id}/${item.id}`
        );
        const obj = {
          message: "Tag removed",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    lowercase(e) {
      this.$refs.tagsInput.input = (
        this.$refs.tagsInput.input || ""
      ).toLowerCase();
    },
    updateGarment(obj, item, index) {
      obj.id = item.id;
      obj.order = item.order;
      if (item.order.orderDate) {
        obj.created = new Date(item.order.orderDate);
      } else {
        obj.created = null;
      }
      obj.created_org = item.order.orderDate;
      obj.garmentId = item.id;
      obj.submittedUser = item.submittedUser;
      obj.status = item.statusWorkflow;
      // obj.statuses = this.garmentStatuses.find(
      //   (o) => o.name.toUpperCase() === item.statusWorkflow.toUpperCase()
      // );
      obj.fabricName = item.fabric_source;
      obj.fabricSourceId = item.fabric_source_id;
      obj.fabricNumber = item.fabric_number;
      obj.fabric = { fabricImage: item.garmentImage };
      obj.garmentNumber = item.garmentNumber ? item.garmentNumber : "";
      obj.customer_id = item.order.customer.id;
      if (item.expected_by) {
        obj.expectedBy = new Date(item.expected_by);
      } else {
        obj.expectedBy = null;
      }
      obj.garmentType = item.form
        ? item.form.garmentType
          ? item.form.garmentType.name
          : item.form.compositeGarmentType.name
        : item.garmentTypeName;
      obj.customer =
        item.order.customer.firstName + " " + item.order.customer.lastName;
      obj.customerObj = item.order.customer;
      obj.storeUserId = item.order ? item.order.storeUserId : "";
      obj.createdBy = item.storeUserPicture;
      obj.createdByName =
        item.storeUserFirstName + " " + item.storeUserLastName;
      obj.garmentStatus = item.garmentStatus;
      obj.priority = item.priority;
      obj.productionStatus = item.productionStatus;
      obj.form = item.form;
      obj.status_date = item.status_date;
      obj.showName = item.showName;
      obj.storeUserFirstName = item.storeUserFirstName;
      obj.isShow = index < 5;
      updateDisplayName(obj, this.storeId);
    },
    async getAlterationData() {
      await this.getCustomerWardobe();
      await this.fetchAlterationTickets();
    },
    async fetchAlterationTickets() {
      const vm = this;
      vm.isLoadingAlterationTickets = true;
      try {
        const resp = await vm.$http.get(
          `/alteration-lists/get-tickets/${vm.customer.id}`
        );

        resp.data.forEach((item) => {
          item.createdDate = new Date(item.createdDate);
          item.garmentObj = vm.garments.find(
            (garment) => garment.id == item.garment.id
          );
        });

        vm.alterationTickets = resp.data;
        vm.isLoadingAlterationTickets = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        vm.isLoadingAlterationTickets = false;
      }
    },
    async getStoreLocations() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/stores/store-location/${this.storeId}`
        );
        this.locations = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async changeOriginLocation() {
      const vm = this;
      if (!vm.originStoreLocationId) {
        return;
      }
      const payload = {
        locationId: vm.originStoreLocationId,
      };
      try {
        await vm.$http.put(`/customers/origin-location/${vm.id}`, payload);

        const obj = {
          message: "Origin location updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        await vm.fetchCustomer({ customerId: vm.id });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
  watch: {
    selectedAssignee(newVal, oldVal) {
      if (newVal && newVal.length) {
        this.assignLabel = "Assign to";
      } else {
        this.assignLabel = "Unassigned";
      }
      if (newVal.length < oldVal.length) {
        const removedAssignee = oldVal.filter((i) => !newVal.includes(i));
        const getID = this.users.filter((i) => i.name === removedAssignee[0]);
        this.deleteAsignee(getID[0].id);
      } else if (newVal.length > oldVal.length) {
        const addedAssignee = newVal.filter((i) => !oldVal.includes(i));
        const getID = this.users.filter((i) => i.name === addedAssignee[0]);
        this.putAssignee(getID[0].id);
      }
    },
    async "$route.params.id"() {
      await this.init();
      this.setOpenMeasurement(true);
    },
  },
  filters,
};
</script>

<style scoped lang="scss">
.tags-input-root::v-deep {
  .tags-input-wrapper-default {
    background: none;
    padding: 0;
    border: none;
    border-radius: inherit;
    box-shadow: none;
  }
  .typeahead-badges {
    margin-bottom: 0;
    position: absolute;
    width: max-content;
    max-width: 500px;
    overflow: hidden;
    white-space: nowrap;
    margin-top: 0;
  }
  .tags-input-badge {
    position: relative;
    display: inline-block;
    padding: 4px 8px 5px;
    font-size: 0.82rem;
    font-weight: 400;
    border-radius: 5px;
    background: #ede7f0;
    color: #000;
    margin-bottom: 4px;
  }
  .tags-input-badge-selected-default {
    padding: 4px 20px 5px 8px;
  }
  .tags-input-badge-selected-default,
  .tags-input-typeahead-item-highlighted-default {
    background: #504156 !important; //purple 504156
    color: #fff;
    a {
      border-bottom: none;
    }
  }
  .tags-input-remove:before,
  .tags-input-remove:after {
    width: 10px;
    background: rgba(255, 255, 255, 0.6);
    margin-top: 0;
    height: 1px !important;
  }
  input[type="text"] {
    font-size: 0.875rem;
    padding-left: 6px;
    &::placeholder {
      color: rgb(179, 179, 179);
      transition: color 0.3s ease;
    }
    // &:hover:not(:focus) {
    //   &::placeholder {
    //     color: black;
    //   }
    // }
  }
}
.v-tabs::v-deep {
  .v-slide-group__wrapper {
    width: 100%;
    margin-right: auto;
    margin-left: auto;
  }
  // .v-slide-group__content {
  //   margin-left: 25px !important;
  // }
}
@media (min-width: 1904px) {
  .v-tabs::v-deep {
    .v-slide-group__wrapper {
      max-width: 1260px !important;
    }
  }
}
@media (min-width: 960px) {
  .v-tabs::v-deep .v-slide-group__wrapper {
    max-width: 1260px;
  }
}
.v-chip::v-deep.v-size--default {
  height: 30px;
}
.top-sep {
  border-color: rgba(0, 0, 0, 0.06);
}
.v-tabs-items {
  min-height: 580px;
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
