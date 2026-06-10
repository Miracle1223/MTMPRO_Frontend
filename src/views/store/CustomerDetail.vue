<template>
  <div>
    <v-container>
      <v-card flat>
        <!--Heading-->
        <v-card-text>
          <!-- Return to Customers -->
          <div class="relative mb-2">
            <router-link to="/customers" class="back-link">
              <v-icon>mdi-chevron-left</v-icon>
              <span>Customers</span>
            </router-link>
          </div>
          <v-row>
            <v-col
              class="col-md-4"
              :class="
                $vuetify.breakpoint.lgAndUp
                  ? 'pr-4'
                  : $vuetify.breakpoint.mdOnly
                  ? 'pr-0'
                  : ''
              "
            >
              <v-card
                class="panel-shadow"
                :style="
                  $vuetify.breakpoint.smOnly
                    ? 'max-width: 420px; margin: 0 auto 20px auto;'
                    : ''
                "
              >
                <!-- Avatar -->
                <div class="pt-8 px-6 text-center">
                  <v-avatar
                    size="90"
                    class="customer-avatar"
                    v-if="customer.profilePicUrl"
                  >
                    <img :src="UpdateAvatarURL(customer.profilePicUrl)" />
                  </v-avatar>
                  <v-icon
                    v-else
                    size="76"
                    class="d-flex"
                    color="grey lighten-2"
                    style="margin-top: -1px; margin-left: -4px"
                  >
                    mdi-account-circle
                  </v-icon>
                </div>
                <v-card-title class="headline justify-center text-center">
                  {{ customer | name }}
                </v-card-title>
                <v-card-text v-if="customer.pronouns" class="text-center">
                  {{ getPronoun(customer.pronouns) }}
                </v-card-text>
                <v-card-text class="pb-6">
                  <!-- Group Tagging -->
                  <div class="mx-auto mt-1 mb-4" style="min-height: 28px">
                    <div v-if="tagsActive" class="d-flex justify-center">
                      <tags-input
                        class="pt-0"
                        :class="
                          !selectedTags.length
                            ? 'tag-input-active-type'
                            : 'tag-input-active-add'
                        "
                        element-id="tags"
                        v-model="selectedTags"
                        :existing-tags="tags"
                        :typeahead="true"
                        id-field="id"
                        text-field="tag_name"
                        @tag-added="onTagAdded"
                        @tag-removed="onTagRemoved"
                        typeahead-hide-discard
                        :delete-on-backspace="false"
                        ref="tagsInput"
                        :placeholder="
                          !selectedTags.length
                            ? 'search or create a group'
                            : 'add to group'
                        "
                      ></tags-input>
                      <v-icon
                        @click="clearTags"
                        size="16"
                        style="margin-top: 4px"
                      >
                        mdi-close
                      </v-icon>
                    </div>
                    <div v-else class="d-flex justify-center">
                      <tags-input
                        v-show="selectedTags.length"
                        class="pt-0 tag-input-inactive"
                        element-id="tags"
                        v-model="selectedTags"
                        :existing-tags="tags"
                        :typeahead="true"
                        id-field="id"
                        text-field="tag_name"
                        @tag-added="onTagAdded"
                        @tag-removed="onTagRemoved"
                        typeahead-hide-discard
                        :delete-on-backspace="false"
                        ref="tagsInput"
                      ></tags-input>

                      <v-btn
                        v-if="!selectedTags.length"
                        @click="tagsActive = true"
                        plain
                        x-small
                      >
                        <v-icon color="grey" size="19" left class="mr-2">
                          mdi-account-multiple-plus
                        </v-icon>
                        add to group
                      </v-btn>
                      <v-btn
                        v-else
                        @click="tagsActive = true"
                        icon
                        plain
                        x-small
                        class="mt-1"
                      >
                        <v-icon color="grey" size="16">mdi-plus</v-icon>
                      </v-btn>
                    </div>
                  </div>
                  <!-- Data List -->
                  <v-list dense class="list-table mb-2">
                    <!-- Assigned Users -->
                    <v-list-item
                      v-if="!$auth.isStoreUser"
                      :style="selectedAssignee.length > 1 ? 'height: auto' : ''"
                    >
                      <v-list-item-content class="font-weight-bold">
                        <div class="d-flex flex-row align-center">
                          Assigned Users
                          <v-tooltip bottom max-width="200">
                            <template v-slot:activator="{ on, attrs }">
                              <v-icon
                                class="ml-1"
                                size="14"
                                color="grey lighten-1"
                                v-on="on"
                                v-bind="attrs"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            Select the users that are assigned to this customer.
                            <span>
                              Permissions can be set so that Associates can only
                              view customers they are assigned to.
                            </span>
                          </v-tooltip>
                        </div>
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-select
                          dense
                          color="grey darken-4"
                          v-model="selectedAssignee"
                          :label="assignLabel"
                          :items="users"
                          item-text="name"
                          item-value="id"
                          return-object
                          :menu-props="{
                            offsetY: true,
                            transition: 'slide-y-transition',
                            nudgeBottom: 2,
                          }"
                          multiple
                          class="assign-input inline-select px-0"
                          solo
                          flat
                          hide-details
                        >
                          <template v-slot:selection="{ item, index }">
                            <div style="display: block; width: 100%">
                              {{ item.name }}
                            </div>
                          </template>
                        </v-select>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Lcocation -->
                    <v-list-item v-if="isMultiStoreEnabled">
                      <v-list-item-content>
                        <v-list-item-title>
                          <div
                            class="d-flex flex-row align-center font-weight-bold"
                          >
                            Location
                            <v-tooltip bottom max-width="200">
                              <template v-slot:activator="{ on, attrs }">
                                <v-icon
                                  class="ml-1"
                                  size="14"
                                  color="grey lighten-1"
                                  v-on="on"
                                  v-bind="attrs"
                                >
                                  mdi-information-outline
                                </v-icon>
                              </template>
                              Default location for this customer.
                            </v-tooltip>
                          </div>
                        </v-list-item-title>
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-list-item-title>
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
                            class="inline-select px-0"
                            solo
                            flat
                            :append-icon="
                              $vuetify.breakpoint.xsAndDown
                                ? ''
                                : 'mdi-menu-down'
                            "
                            hide-details
                          ></v-select>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>

                  <v-list dense class="list-table">
                    <v-list-item v-if="customer.company || customer.title">
                      <v-list-item-content>
                        <v-list-item-title>
                          <span class="font-weight-bold">Title</span>
                        </v-list-item-title>
                      </v-list-item-content>
                      <v-list-item-content>
                        <div>
                          <span>{{ customer.title }}</span>
                          <span
                            v-if="customer.company"
                            style="line-height: 1.7rem"
                          >
                            <span v-if="customer.title && customer.company">
                              &nbsp;at&nbsp;
                            </span>
                            {{ customer.company }}
                          </span>
                        </div>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Email -->
                    <v-list-item v-if="customer.email">
                      <v-list-item-content class="font-weight-bold">
                        Email
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-list-item-title>
                          <a
                            :href="'mailto:' + customer.email"
                            class="underline"
                          >
                            {{ customer.email }}
                          </a>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Phone 1 -->
                    <v-list-item v-if="customer.phonePrimary">
                      <v-list-item-content class="font-weight-bold">
                        Phone
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-list-item-title
                          class="d-flex align-center flex-wrap justify-space-between"
                        >
                          <div style="white-space: nowrap">
                            {{ customer.phonePrimary }}
                          </div>
                          <v-chip
                            v-if="customer.phonePrimaryType"
                            color="grey lighten-4"
                            label
                            x-small
                            class="phone-chip"
                          >
                            <span
                              style="text-transform: lowercase"
                              class="grey--text text--darken-1"
                            >
                              {{ customer.phonePrimaryType }}
                            </span>
                          </v-chip>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Phone 2 -->
                    <v-list-item v-if="customer.phoneSecondary">
                      <v-list-item-content class="font-weight-bold">
                        Phone 2
                      </v-list-item-content>
                      <v-list-item-content>
                        <v-list-item-title
                          class="d-flex align-center flex-wrap justify-space-between"
                        >
                          <div style="white-space: nowrap">
                            {{ customer.phoneSecondary }}
                          </div>
                          <v-chip
                            v-if="customer.phoneSecondaryType"
                            color="grey lighten-4"
                            label
                            x-small
                            class="phone-chip"
                          >
                            <span
                              style="text-transform: lowercase"
                              class="grey--text text--darken-1"
                            >
                              {{ customer.phoneSecondaryType }}
                            </span>
                          </v-chip>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Notes -->
                    <v-list-item
                      style="min-height: 32px; height: auto"
                      v-if="customer.notes"
                    >
                      <div class="d-flex flex-column">
                        <div class="d-flex flex-row">
                          <div
                            class="text-left justify-start font-weight-bold"
                            style="margin-top: 6px"
                          >
                            Notes
                          </div>
                        </div>
                        <div
                          v-html="customer.notes"
                          class="mt-2 formatted-notes"
                        ></div>
                      </div>
                    </v-list-item>
                  </v-list>
                  <!-- Edit Button -->
                  <v-btn small @click="$refs.DialogCustomerInfo.open(customer)">
                    <v-icon size="15" left>mdi-pencil</v-icon>
                    Edit Customer
                  </v-btn>
                </v-card-text>
              </v-card>
            </v-col>

            <v-col
              cols="12"
              class="col-md-8"
              :class="$vuetify.breakpoint.smAndUp ? 'pl-10' : ''"
            >
              <v-tabs
                ref="tabs"
                v-model="tab"
                :fixed-tabs="$vuetify.breakpoint.smOnly"
              >
                <!-- <v-tab href="#fabrics" v-if="isAltsEnabled" :ripple="false">
                  Activity
                </v-tab> -->
                <v-tab href="#orders" :ripple="false">Orders</v-tab>
                <v-tab href="#measurements" :ripple="false">Measurements</v-tab>
                <!-- <v-tab href="#fabrics" v-if="isAltsEnabled" :ripple="false">
                  Fabric
                </v-tab> -->
                <v-tab href="#alterations" :ripple="false">Alterations</v-tab>
                <v-tab href="#wardrobe" :ripple="false">Wardrobe</v-tab>
                <v-tab href="#details">Details</v-tab>

                <v-tabs-items :value="tab">
                  <!--Orders-->
                  <v-tab-item value="orders">
                    <CustomerOrdersListTable
                      :customer="customerOrder"
                      :loadingCOLT="loadingCOLT"
                    />
                  </v-tab-item>

                  <!--Measurements-->
                  <v-tab-item value="measurements">
                    <CustomerMeasurementsListTable
                      @updateOngoingCustomer="getCustomer()"
                      :garmentTypes="garmentTypes"
                      :tblData="cmlt"
                      :id="id"
                    />
                    <v-spacer class="mb-12"></v-spacer>
                  </v-tab-item>

                  <!--Alterations-->
                  <v-tab-item value="alterations" v-if="isAltsEnabled">
                    <CustomerAlterations
                      :customer="customer"
                      :garments="garments"
                      :alterationTickets="alterationTickets"
                      @fetch-tickets="getAlterationData"
                    />
                  </v-tab-item>

                  <!--Wardrobe-->
                  <v-tab-item value="wardrobe">
                    <CustomerWardrobe :customerWardobe="customerWardobe" />
                  </v-tab-item>

                  <!--Details-->
                  <v-tab-item value="details">
                    <v-btn
                      :large="$vuetify.breakpoint.xs"
                      :block="$vuetify.breakpoint.xs"
                      @click="$refs.DialogCustomerInfo.open(customer)"
                      color="primary"
                      class="mb-9"
                    >
                      <v-icon left size="14">mdi-pencil</v-icon>
                      Edit
                    </v-btn>

                    <v-row>
                      <!--Second Column-->
                      <v-col class="col-12 col-md-6 col-sm-12 col-xs-12">
                        <v-card outlined class="contact-card-height">
                          <v-card-title>Address</v-card-title>
                          <v-card-text class="px-0">
                            <v-row no-gutters class="py-2 px-6">
                              <v-col cols="5">
                                <b>Street</b>
                              </v-col>
                              <v-col cols="7">
                                {{ customer.streetl1 }}
                              </v-col>
                            </v-row>

                            <v-row no-gutters class="py-2 px-6">
                              <v-col cols="5">
                                <b>Street</b>
                              </v-col>
                              <v-col cols="7">
                                {{ customer.streetl2 }}
                              </v-col>
                            </v-row>

                            <v-row no-gutters class="py-2 px-6">
                              <v-col cols="5">
                                <b>City</b>
                              </v-col>
                              <v-col cols="7">
                                {{ customer.city }}
                              </v-col>
                            </v-row>

                            <v-row no-gutters class="py-2 px-6">
                              <v-col cols="5">
                                <b>State</b>
                              </v-col>
                              <v-col cols="7">
                                {{ customer.state }}
                              </v-col>
                            </v-row>

                            <v-row no-gutters class="py-2 px-6">
                              <v-col cols="5">
                                <b>Zipcode</b>
                              </v-col>
                              <v-col cols="7">
                                {{ customer.zip }}
                              </v-col>
                            </v-row>
                          </v-card-text>
                        </v-card>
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
                            <p v-html="customer.notes"></p>
                          </v-card-text>
                        </v-card>
                      </v-col>
                    </v-row>
                  </v-tab-item>
                </v-tabs-items>
              </v-tabs>
            </v-col>
          </v-row>

          <!-- tabs -->
        </v-card-text>
      </v-card>

      <!-- Tabs -->
    </v-container>
    <DialogCustomerInfo
      ref="DialogCustomerInfo"
      @customerSaved="updateCustomer"
      @measurement="tab = 'measurements'"
    />
  </div>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import DialogCustomerInfo from '@/components/store/DialogCustomerInfo';
  import CustomerOrdersListTable from '@/components/store/customer-detail/CustomerOrdersListTable';
  import CustomerAlterations from '@/components/store/customer-detail/CustomerAlterations';
  import CustomerMeasurementsListTable from '@/components/store/customer-detail/CustomerMeasurementsListTable';
  import CustomerWardrobe from '@/components/store/customer-detail/CustomerWardrobe';
  import { mapActions, mapGetters, mapMutations } from 'vuex';
  import { isNullish, updateDisplayName, getPronoun } from '@/utils/utils';
  import { filters } from '@/utils/filters';

  export default {
    name: 'CustomerDetails',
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
        headerText: 'Delete customer',
        bodyText:
          'Are you sure you want to delete this customer? This cannot be undone.',
        loadingCOLT: false,
        cmlt: [],
        customerOrder: {},
        customerWardobe: [],
        selectedAssignee: [],
        assignLabel: 'Unassigned',
        selectedTags: [],
        tags: [],
        garments: [],
        alterationTickets: [],
        locations: [],
        preloadedTagIds: new Set(),
        originStoreLocationId: null,
        tagsActive: false,
      };
    },
    mounted() {
      if (!this.$auth.isStoreUser) {
        this.getStoreUsers();
      }
      this.getStoreLocations();
    },
    computed: {
      tab: {
        set(tab) {
          if (
            tab === 'orders' &&
            Object.keys(this.customerOrder).length === 0
          ) {
            this.getCustomerOrder();
          } else if (tab === 'measurements') {
            this.getCustomerOrder();
            this.fetchGarmentType();
            this.setCMLT();
          } else if (tab === 'alterations') {
            this.getAlterationData();
          } else if (tab === 'wardrobe') {
            this.getCustomerWardobe();
          }
          this.$router.replace({ query: { ...this.$route.query, tab } });
        },
        get() {
          return this.$route.query.tab;
        },
      },
      ...mapGetters({
        storeId: 'storeId',
        customer: 'customer/getCustomer',
        garmentTypes: 'customer/getGarmentTypes',
        ongoingCustomer: 'ongoingCustomer',
        isAltsEnabled: 'isAltsEnabled',
        isMultiStoreEnabled: 'isMultiStoreEnabled',
        isMeasurementProfileEnabled: 'isMeasurementProfileEnabled',
      }),
      address() {
        const vm = this;
        return isNullish(vm.customer.address) &&
          isNullish(vm.city) &&
          isNullish(vm.state) &&
          isNullish(vm.zip)
          ? '--'
          : `${vm.customer.address} ${vm.customer.city}${
              vm.customer.city ? ', ' : ''
            }${vm.customer.state} ${vm.customer.zip}`;
      },
    },
    async created() {
      await this.init(true);
      this.$root.$on('fetch-order', () => {
        this.getCustomerOrder();
      });
    },

    methods: {
      getPronoun,
      async init(loading = false) {
        if (loading) {
          this.setLoading(true);
        }
        await this.fetchStoreTags();
        if (this.tab === 'orders') {
          await this.getCustomerOrder();
          await this.getCustomer();
        } else if (this.tab === 'wardrobe') {
          await this.getCustomer();
          this.getCustomerWardobe();
        } else if (this.tab === 'measurements') {
          await this.getCustomer();
          await this.fetchGarmentType();
          this.getCustomerOrder();
          this.setCMLT();
        } else if (this.tab === 'alterations') {
          await this.getCustomer();
          await this.getAlterationData();
        } else {
          await this.getCustomer();
        }
        if (loading) {
          this.setLoading(false);
        }
      },
      UpdateAvatarURL(url) {
        const dynamicWidth =
          'c_thumb,g_face,z_0.8,h_175,w_175,e_fill_light,e_auto_color/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      clearTags() {
        this.tagsActive = false;
        this.$nextTick(() => {
          const input = this.$refs.tagsInput.$el.querySelector('input');
          if (input) {
            input.value = '';
          }
        });
      },
      assignCustomer() {
        const obj = {
          message: `CustomerName is now assigned to SelectedUserName`,
          color: 'success',
        };
        this.$root.openSnackbar(obj);
      },
      ...mapActions({
        setLoading: 'setLoading',
        fetchCustomer: 'customer/fetchCustomerWithNoLoading', // will setOngoingCustomer
        fetchGarmentType: 'customer/fetchGarmentType',
        setOpenMeasurement: 'setOpenMeasurement',
        addRecentCustomer: 'addRecentCustomer',
      }),
      recordRecentCustomerVisit() {
        // Permissions are already enforced server-side by /customers/api/...
        // above, so a restricted Associate who can't access this customer
        // never reaches this point and the visit isn't recorded.
        if (!this.customer || !this.customer.id || !this.storeId) return;
        if (!this.$auth || !this.$auth.user || !this.$auth.user.sub) return;
        this.addRecentCustomer({
          userId: this.$auth.user.sub,
          storeId: this.storeId,
          customer: {
            id: this.customer.id,
            firstName: this.customer.firstName,
            lastName: this.customer.lastName,
          },
        });
      },
      ...mapMutations({
        updateCustomerToStore: 'customer/SET_CUSTOMER',
      }),
      updateCustomer(cust) {
        if (!cust.orderCount) {
          cust['orderCount'] = this.customer.orderCount;
        }
        this.updateCustomerToStore(cust);
      },
      async removeUser() {
        const vm = this;
        vm.loading = true;
        try {
          const resp = await vm.$http.delete('/customers/' + vm.id);
          const obj = {
            message: `Customer deleted`,
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.loading = false;
          vm.$refs.removeuser.cancel();
          vm.$router.push('/customers');
        } catch (error) {
          globalErrorShow(vm, error);
          vm.loading = false;
        }
      },
      async getCustomer() {
        const vm = this;
        vm.loadingCOLT = true;
        const resp = await vm.fetchCustomer({ customerId: vm.id });
        if (vm.customer.originStoreLocation) {
          vm.originStoreLocationId = vm.customer.originStoreLocation.id;
        } else {
          vm.originStoreLocationId = null;
        }
        vm.updateTags();
        if (resp.status >= 200 && resp.status < 400) {
          vm.setCMLT();
          vm.loadingCOLT = false;
          // Record this customer profile visit for the Recents menu.
          vm.recordRecentCustomerVisit();
          if (resp.status >= 200 && resp.status < 400) {
            return;
          } else {
            const obj = {
              message: `${resp?.response?.status}: ${
                resp?.response?.statusText || 'An error occurred'
              }`,
              color: 'error',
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
        // Track which tag IDs are preloaded from the customer so we can ignore
        // the tag-added events the child component emits when v-model is set
        // programmatically. Without this, every page load triggers a spurious
        // "Customer added to group" snackbar (and POST request) for each
        // existing tag.
        this.preloadedTagIds = new Set(data.map((t) => t.id));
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
            message: `${resp?.response?.status}: ${
              resp?.response?.statusText || 'An error occurred'
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async setCMLT() {
        try {
          const resp = await this.$http.get(
            `measurement/master/all/${this.ongoingCustomer.id}/${this.storeId}`
          );
          if (resp && resp.data) {
            if (!this.isMeasurementProfileEnabled) {
              resp.data = resp.data.filter((el) => !el.customerProfile);
            }
            this.cmlt = resp.data.reduce((acc, curr) => {
              if (curr.parentGarmentType) {
                let te = acc.findIndex(
                  (t) =>
                    t.parentGarmentType.name === curr.parentGarmentType.name &&
                    t.manufacturer.name === curr.manufacturer.name &&
                    ((t.customerProfile === null &&
                      curr.customerProfile === null) ||
                      (t.customerProfile &&
                        curr.customerProfile &&
                        t.customerProfile.id === curr.customerProfile.id))
                );
                if (te < 0) {
                  acc.push(curr);
                }
                return acc;
              } else {
                return acc;
              }
            }, []);
          }
        } catch (error) {
          console.log(error);
          globalErrorShow(this, error);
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
            obj['garmentTypeName'] = ele.form.garmentType
              ? ele.form.garmentType.name
              : ele.form.compositeGarmentType.name;
          } else {
            obj['garmentTypeName'] = ele.garmentTypeName;
          }
          obj['garments'] = [ele];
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
              obj['name'] =
                el.user_metadata.firstName + ' ' + el.user_metadata.lastName;
              obj['id'] = el.user_id;
              obj['role'] = el.app_metadata.roles[0];
              filteredData.push(obj);
              if (el.checked) {
                this.selectedAssignee.push(obj);
              }
            }
          });
          this.users = filteredData;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async putAssignee(param) {
        try {
          await this.$http.post(
            `customers/user/${this.ongoingCustomer.id}/${param.id}`
          );
          this.$root.openSnackbar({
            message: `${param.name} has been assigned to customer ${this.ongoingCustomer.firstName} ${this.ongoingCustomer.lastName}`,
            color: 'success',
          });
        } catch (error) {
          globalErrorShow(this, error);
        }
      },
      async deleteAsignee(param) {
        try {
          await this.$http.delete(
            `customers/user/${this.ongoingCustomer.id}/${param}`
          );
        } catch (error) {
          globalErrorShow(this, error);
        }
      },
      async fetchStoreTags() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
          vm.tags = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      // Wraps fetch with auth headers + keepalive:true so the request survives
      // page refreshes and tab closes (unlike XHR/axios which are cancelled on unload).
      keepaliveFetch(path, { body, ...options } = {}) {
        return fetch(`${process.env.VUE_APP_BASE_API_URL}/${path}`, {
          ...options,
          keepalive: true,
          headers: {
            Authorization: `Bearer ${this.$auth.accessToken}`,
            'X-Device-ID': localStorage.getItem('deviceId') || '',
            'Content-Type': 'application/json',
          },
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        }).then((res) => {
          if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
          return res;
        });
      },
      async onTagAdded(item) {
        this.tagsActive = false;
        // Skip the tag-added events the child emits while initializing
        // v-model from the customer's existing tags. Each preloaded tag is
        // consumed exactly once so re-adding the same tag after a removal
        // still goes through normally.
        if (item && item.id && this.preloadedTagIds.has(item.id)) {
          this.preloadedTagIds.delete(item.id);
          return;
        }
        try {
          if (item.id) {
            await this.addExistingTagToCustomer(item.id);
          } else {
            const newTagId = await this.createNewTagAndAddToCustomer(item);
            if (!newTagId) {
              this.notify('Cannot add group', 'error');
              return;
            }
            item.id = newTagId;
            await this.fetchStoreTags();
          }
          this.notify('Customer added to group', 'success');
        } catch (error) {
          this.notify(error.message || 'Could not add group', 'error');
        }
      },

      async addExistingTagToCustomer(tagId) {
        await this.keepaliveFetch(`customers/tag/${this.ongoingCustomer.id}`, {
          method: 'POST',
          body: { tagId },
        });
      },

      async createNewTagAndAddToCustomer(item) {
        const resp = await this.keepaliveFetch(`stores/tags/${this.storeId}`, {
          method: 'POST',
          body: item,
        });
        const data = await resp.json();
        if (data === 'failed') return null;
        await this.keepaliveFetch(`customers/tag/${this.ongoingCustomer.id}`, {
          method: 'POST',
          body: { tagId: data.id },
        });
        return data.id;
      },
      notify(message, color) {
        this.$root.openSnackbar({ message, color });
      },
      async onTagRemoved(item) {
        const vm = this;
        try {
          const resp = await this.$http.delete(
            `/customers/tag/${vm.ongoingCustomer.id}/${item.id}`
          );
          const obj = {
            message: 'Tag removed',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      lowercase(e) {
        this.$refs.tagsInput.input = (
          this.$refs.tagsInput.input || ''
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
        obj.garmentNumber = item.garmentNumber ? item.garmentNumber : '';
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
          item.order.customer.firstName + ' ' + item.order.customer.lastName;
        obj.customerObj = item.order.customer;
        obj.storeUserId = item.order ? item.order.storeUserId : '';
        obj.createdBy = item.storeUserPicture;
        obj.createdByName =
          item.storeUserFirstName + ' ' + item.storeUserLastName;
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
          globalErrorShow(vm, error);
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
          globalErrorShow(vm, error);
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
            message: 'Origin location updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          await vm.fetchCustomer({ customerId: vm.id });
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
    },
    watch: {
      selectedAssignee(newVal, oldVal) {
        if (newVal && newVal.length) {
          this.assignLabel = 'Assign to';
        } else {
          this.assignLabel = 'Unassigned';
        }
        if (newVal.length < oldVal.length) {
          const removedAssignee = oldVal.filter(
            (o) => !newVal.find((n) => n.id === o.id)
          );
          this.deleteAsignee(removedAssignee[0].id);
        } else if (newVal.length > oldVal.length) {
          const addedAssignee = newVal.filter(
            (n) => !oldVal.find((o) => n.id === o.id)
          );
          this.putAssignee(addedAssignee[0]);
        }
      },
      async '$route.params.id'() {
        await this.init();
        this.setOpenMeasurement(true);
      },
      //autoselect active tag
      tagsActive(newValue) {
        if (newValue) {
          this.$nextTick(() => {
            // Assuming the input is the first input element within the tags-input component
            const input = this.$refs.tagsInput.$el.querySelector('input');
            if (input) {
              input.focus();
            }
          });
        }
      },
    },
    filters,
  };
</script>

<style scoped lang="scss">
  .customer-avatar {
    filter: brightness(1.04) saturate(0.8);
    // outline: 1px solid rgba(0, 0, 0, 0.06);
    // outline-offset: 8px;
  }
  .formatted-notes::v-deep p {
    margin-top: 2px !important;
    margin-bottom: 2px !important;
  }
  .v-tabs-items::v-deep {
    overflow: visible;
  }
  .v-input.assign-input::v-deep .v-select__selections {
    input {
      display: none;
    }
  }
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
      > span {
        margin-top: 0;
      }
    }
    .tags-input-badge {
      position: relative;
      display: inline-block;
      padding: 6px 8px 6px 10px !important;
      font-size: 0.82rem;
      font-weight: 400;
      border-radius: 16px;
      margin-bottom: 4px;
      height: 24px !important;
    }

    .tags-input-badge-selected-default,
    .tags-input-typeahead-item-highlighted-default {
      background: #f2f2f9 !important; //purple 504156
      color: #2d4274 !important;
      a {
        border-bottom: none;
      }
    }
    .tags-input-typeahead-item-default {
      color: #2d4274;
      background-color: #fff;
    }
    a.tags-input-remove {
      margin-left: 4px;
      margin-top: -4px;
      margin-right: -4px;
      margin-bottom: 1px;
      position: relative;
      border-bottom: none !important;
    }
    .tags-input-remove:before,
    .tags-input-remove:after {
      background: #2d4274;
      opacity: 0.5;
      height: 1px !important;
    }
    .tags-input-remove:hover::before,
    .tags-input-remove:hover::after {
      text-decoration: none !important;
      opacity: 0.8;
    }
    input[type='text'] {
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
  .tag-input-inactive::v-deep input {
    display: none;
  }
  .tag-input-active-type::v-deep input {
    width: 162px;
  }
  .tag-input-active-add::v-deep input {
    max-width: 120px;
  }
  .v-chip.phone-chip::v-deep {
    float: right;
    padding-left: 8px;
    padding-right: 8px;
  }
  .v-tabs-items {
    min-height: 580px;
  }
  .contact-card-height {
    min-height: 300px;
  }
  .list-table::v-deep .v-list-item:last-of-type {
    border-bottom: none;
  }
</style>
