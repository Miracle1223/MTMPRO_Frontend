<template>
  <div>
    <v-card flat>
      <v-card-title class="headline">Purchase Orders</v-card-title>
      <!-- promotional text -->
      <v-card-text
        class="pa-3 mx-6 mt-3 mb-8"
        style="background: #eff9ff; border-bottom: #4b9ed6 2px solid"
        v-if="!isPOEnabled"
      >
        <div>
          <v-btn
            dark
            color="#4b9ed6"
            depressed
            class="mb-1"
            @click="$refs.upgradeModal.open()"
          >
            <v-icon size="18" left>mdi-arrow-up-bold-circle</v-icon>
            Upgrade
          </v-btn>
        </div>
        <div class="mt-3">
          <ul class="pr-6">
            <li>
              Automatically generate and send fabric purchase orders by email to
              your existing mills and distributors
            </li>
            <li>
              Order substitute fabrics with one click, and MTMPRO
              automatically...
              <ol>
                <li>Updates the original garment order</li>
                <li>Notifies the manufacturer of the change</li>
                <li>Orders the new fabric</li>
              </ol>
            </li>
            <li>
              Fabric can be ordered any time with one click, and no other action
              is required
            </li>
            <li>Indicators show when fabric orders have been received</li>
          </ul>
          <!-- <div class="mt-3">
            <router-link :to="'/help/3'">Learn more</router-link>
          </div> -->
        </div>
      </v-card-text>

      <v-card flat :disabled="!isPOEnabled">
        <v-tabs ref="tabs">
          <v-tab href="#shipping_info">
            <v-icon class="mr-2">mdi-map-marker-multiple-outline</v-icon>
            Shipping Addresses
            <v-icon
              v-if="isAddressMissingValue"
              class="ml-2 tab-alert"
              color="error"
            >
              mdi-alert-circle-outline
            </v-icon>
          </v-tab>
          <v-tab href="#supplier_emails">
            <v-icon class="mr-2">mdi-email-fast-outline</v-icon>
            Email Recipients
            <v-icon
              v-if="isEmailMissingValue"
              class="ml-2 tab-alert"
              color="error"
            >
              mdi-alert-circle-outline
            </v-icon>
          </v-tab>
          <v-tab href="#auto_sending" id="auto_sending">
            <v-icon class="mr-2">mdi-clock-check-outline</v-icon>
            Automatic Scheduling
          </v-tab>

          <!-- Shipping Info Table -->
          <v-tab-item value="shipping_info" class="mb-10" :transition="false">
            <v-card flat>
              <div class="mt-2 mb-4 px-6" v-if="isAddressMissingValue">
                <v-card-text class="notice-error error--text">
                  There is missing shipment information for one or more
                  manufacuturers. Shipping information must be complete to
                  submit purchase orders through MTMPRO.
                </v-card-text>
              </div>
              <v-card-title class="pb-2">
                Manufacturer Shipping Addresses
              </v-card-title>
              <v-card-text class="pb-7">
                This information will appear an purchase orders sent through
                MTMPRO. Be sure to include the manufacturer's shipping address,
                email, or other information that needs to be incuded. Purchase
                orders cannot be submitted if no address is provided.
              </v-card-text>
              <v-card-text class="pt-0 pb-8">
                <v-data-table
                  :headers="headers"
                  :items="filteredManufacturers ? filteredManufacturers : []"
                  :items-per-page="-1"
                  sort-by="name"
                  :loading="manufacturers === null"
                  no-data-text="No manufacturer shipping info available. Please add order forms to get started."
                  :mobile-breakpoint="200"
                  :search="search"
                  hide-default-footer
                >
                  <template v-slot:[`item.mfrName`]="{ item }">
                    <div class="d-flex h-100 align-start pt-1">
                      {{ item.name }}
                    </div>
                  </template>
                  <template v-slot:[`item.shippingAddress`]="{ item }">
                    <div
                      class="show-note"
                      v-if="item.shippingAddress"
                      v-html="item.shippingAddress"
                    ></div>
                    <div v-else class="d-flex flex-row align-center">
                      <v-icon class="mr-2" color="error">
                        mdi-alert-circle
                      </v-icon>
                      No address
                    </div>
                  </template>
                  <template v-slot:[`item.action`]="{ item }">
                    <div class="d-flex h-100 align-start justify-end">
                      <v-btn
                        small
                        elevation="1"
                        id="manage-manufacturer-displayName"
                        @click="editShippingAddress(item)"
                      >
                        <v-icon size="14" left>mdi-pencil</v-icon>
                        Edit
                      </v-btn>
                    </div>
                  </template>
                </v-data-table>
              </v-card-text>
              <v-divider class="ml-6"></v-divider>

              <!-- Special Shipping Address -->
              <v-card-title class="pt-8 pb-2">
                Special Shipping Address
              </v-card-title>
              <v-card-text>
                <div>
                  Special shipping addresses can be added for fabric suppliers
                  that ship their fabrics to a unique destination. For example,
                  a fabric supplier may ship to a shipping hub in Hong Kong
                  before forwarding the shipment to a manufacturer in mainland
                  China. Addresses added here will override any of the general
                  shipping addresses above.
                </div>

                <v-btn
                  elevation="1"
                  @click="$refs.addSpecialShippingAddressModal.open()"
                  class="mt-8 mb-5"
                >
                  <v-icon size="17" left>mdi-plus</v-icon>
                  Add Address
                </v-btn>

                <v-data-table
                  :headers="headers1"
                  :items="groupedFabricShippings"
                  :items-per-page="-1"
                  sort-by="name"
                  :loading="fabricShippings === null"
                  no-data-text="No manufacturer shipping info available. Please add order forms to get started."
                  :mobile-breakpoint="200"
                  :search="search"
                  hide-default-footer
                >
                  <template v-slot:[`item.mfrName`]="{ item }">
                    <div class="d-flex h-100 align-center pt-1">
                      {{ item.manu && item.manu.name }}
                    </div>
                  </template>
                  <template v-slot:[`item.fabricSourceName`]="{ item }">
                    <div class="d-flex h-100 align-start pt-1">
                      <ul
                        v-if="item.groupedItems.length > 1"
                        style="
                          list-style-type: disc;
                          padding-left: 15px;
                          margin-bottom: 0;
                        "
                      >
                        <li
                          v-for="groupedItem in item.groupedItems"
                          :key="groupedItem.id"
                        >
                          {{ groupedItem.fabricSource?.name }}
                        </li>
                      </ul>

                      <!-- when not grouped -->
                      <div v-else>
                        {{ item.groupedItems[0].fabricSource?.name }}
                      </div>
                    </div>
                  </template>
                  <template v-slot:[`item.shippingAddress`]="{ item }">
                    <div class="show-note" v-html="item.shippingAddress"></div>
                  </template>
                  <template v-slot:[`item.action`]="{ item }">
                    <div class="d-flex h-100 align-start justify-end">
                      <v-btn
                        small
                        elevation="1"
                        id="manage-manufacturer-displayName"
                        @click="editSpecialShippingAddress(item)"
                        class="mr-2"
                      >
                        <v-icon size="14" left>mdi-pencil</v-icon>
                        Edit
                      </v-btn>
                      <v-btn
                        small
                        @click="showDeleteSpecialShipping(item)"
                        color="error"
                        icon
                      >
                        <v-icon size="15">mdi-trash-can-outline</v-icon>
                      </v-btn>
                    </div>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-tab-item>

          <!--  Emails -->
          <v-tab-item value="supplier_emails" class="mb-10" :transition="false">
            <v-card flat>
              <div class="mt-2 mb-4 mx-6" v-if="isEmailMissingValue">
                <v-card-text class="notice-error error--text">
                  Please ensure that each supplier has at least one email
                  recipient.
                </v-card-text>
              </div>
              <v-card-title class="pb-2">Email Recipients</v-card-title>
              <v-card-text class="pt-0 pb-14">
                <div class="pb-6">
                  Enter the email addresses where you would like to send your
                  purchase orders for each supplier. Suppliers with no email
                  address cannot be sent through the system.
                </div>
                <v-expansion-panels style="max-width: 600px">
                  <v-expansion-panel
                    v-for="(fabricSource, index) in fabricSources"
                    :key="fabricSource.id"
                  >
                    <v-expansion-panel-header>
                      <div class="flex-row d-flex align-center">
                        <div style="min-width: 250px">
                          {{ fabricSource.name }}
                        </div>
                        <div v-if="fabricSource.count === 0">
                          <v-icon
                            class="mr-2 absolute"
                            color="white"
                            style="
                              font-size: 17px !important;
                              margin-top: 1px;
                              margin-left: 1px;
                            "
                          >
                            mdi-circle
                          </v-icon>
                          <v-icon class="mr-2 alert-icon">
                            mdi-alert-circle
                          </v-icon>
                          No recipients
                        </div>
                        <div v-else>{{ fabricSource.count }} recipients</div>
                      </div>
                    </v-expansion-panel-header>
                    <v-expansion-panel-content>
                      <v-card-text class="pt-8 pb-4 px-2">
                        <form autocomplete="off">
                          <v-text-field
                            outlined
                            v-model="fabricSource.fixedMail"
                            @input.native="
                              fabricSource.fixedMail = (
                                $event.target.value || ''
                              )
                                .replace(/\s+/g, '')
                                .trim()
                            "
                            placeholder="Recipient Email"
                            v-on:keydown.enter.prevent
                            :rules="[rules.email]"
                            style="max-width: 250px"
                          ></v-text-field>

                          <!-- Additional Recipient Field -->
                          <div
                            v-for="(email, indexE) in fabricSource.emails"
                            :key="email + indexE"
                            class="d-flex align-start"
                          >
                            <v-text-field
                              :autofocus="
                                indexE === fabricSource.emails.length - 1 &&
                                addNewEmail
                              "
                              outlined
                              v-on:keydown.enter.prevent
                              v-model="email.email"
                              @input.native="
                                email.email = ($event.target.value || '')
                                  .replace(/\s+/g, '')
                                  .trim()
                              "
                              class="mt-n1 primary--text"
                              placeholder="Recipient Email"
                              :rules="[rules.email]"
                              style="max-width: 250px"
                            ></v-text-field>
                            <v-btn
                              class="mt-1 ml-2"
                              icon
                              small
                              color="error"
                              @click="deleteEmailField(email, index, indexE)"
                            >
                              <v-icon size="15">mdi-trash-can-outline</v-icon>
                            </v-btn>
                          </div>
                        </form>
                        <v-btn
                          elevation="1"
                          @click="addEmailField(index)"
                          class="mt-n2"
                        >
                          <v-icon size="18" left class="mr-2">
                            mdi-account-plus-outline
                          </v-icon>
                          CC Additional Recipient
                        </v-btn>
                        <div class="mt-12">
                          <v-btn depressed @click="saveEmails(fabricSource)">
                            Save {{ fabricSource.name }}
                          </v-btn>
                        </div>
                      </v-card-text>
                    </v-expansion-panel-content>
                  </v-expansion-panel>
                </v-expansion-panels>
              </v-card-text>
              <v-divider class="ml-6"></v-divider>
              <v-row class="pt-5 pb-7">
                <v-col class="col-md-5">
                  <v-card-title class="pt-6 pb-2">Reply Email</v-card-title>
                  <v-card-text class="pt-0 pb-10">
                    Enter an email address that all fabric suppliers will be
                    instructed to reply to. This email address will be the same
                    for all purchase orders sent through MTMPRO.
                  </v-card-text>
                </v-col>
                <v-col class="col-md-7">
                  <v-card-text class="pt-8 pb-10">
                    <form autocomplete="v-input--selection-controls__inputoff">
                      <v-text-field
                        v-model="replyEmail"
                        style="width: 250px !important"
                        outlined
                        name="name"
                        placeholder="reply@mycompany.com"
                        :rules="[rules.email]"
                        v-on:keydown.enter.prevent
                      ></v-text-field>
                    </form>
                    <v-btn depressed @click="saveReplyEmail">Save</v-btn>
                  </v-card-text>
                </v-col>
              </v-row>
            </v-card>
          </v-tab-item>

          <!-- Auto Schedule -->
          <v-tab-item value="auto_sending" class="mb-10" :transition="false">
            <v-card flat>
              <v-card-title class="pb-2">Order Sending Schedule</v-card-title>
              <v-card-text class="pt-0">
                <div class="pb-0">
                  Select times when fabric orders will automatically be sent
                  from MTMPRO. If no schedule is selected, fabric orders can be
                  sent manually from the Fabric Orders screen.
                </div>
                <v-form
                  ref="form"
                  autocomplete="off"
                  v-model="valid"
                  lazy-validation
                >
                  <div class="pt-0 ml-n3">
                    <v-list max-width="480">
                      <!-- Timezone -->
                      <div class="pt-3 pb-7 pl-0 pr-2">
                        <v-select
                          label="Timezone"
                          outlined
                          :items="timezones"
                          item-text="timezone"
                          item-value="value"
                          v-model="timezone"
                          autocomplete
                          hide-details
                          :menu-props="{ offsetY: true }"
                          class="mx-2 mt-4"
                          :rules="[rules.required]"
                        ></v-select>
                      </div>
                      <!-- Day of Week Item -->
                      <v-list-item
                        class="d-flex align-center ml-n2"
                        v-for="(week, i) in weeks"
                        :key="i"
                      >
                        <v-list-item-content class="py-0">
                          <v-switch
                            inset
                            dense
                            class="my-1 pa-0 mr-n2 ml-1"
                            hide-details
                            v-model="week.enabled"
                            color="primary darken-1"
                          ></v-switch>
                          {{ week.day }}
                        </v-list-item-content>
                        <v-list-item-content class="d-flex align-center py-0">
                          <!-- Time -->
                          <v-select
                            v-if="week.enabled"
                            outlined
                            :items="times"
                            item-text="time"
                            item-value="value"
                            v-model="week.time"
                            autocomplete
                            placeholder="Select Time"
                            hide-details
                            dense
                            :menu-props="{ offsetY: true }"
                            :rules="[rules.required]"
                            :disabled="!week.enabled"
                          ></v-select>
                          <v-select
                            v-else
                            outlined
                            :items="times"
                            item-text="time"
                            item-value="value"
                            v-model="week.time"
                            autocomplete
                            placeholder="Select Time"
                            hide-details
                            dense
                            clearable
                            :menu-props="{ offsetY: true }"
                            :disabled="!week.enabled"
                          ></v-select>
                        </v-list-item-content>
                        <v-list-item-content
                          class="d-flex align-center py-0 am-dropdown ml-2"
                        >
                          <!-- AM/PM Dropdown -->
                          <v-select
                            outlined
                            :items="am_pm"
                            item-text="text"
                            item-value="value"
                            v-model="weeks[i].am"
                            autocomplete
                            placeholder=""
                            hide-details
                            dense
                            :menu-props="{ offsetY: true }"
                            :disabled="!week.enabled"
                          ></v-select>
                        </v-list-item-content>
                      </v-list-item>
                    </v-list>
                  </div>
                  <div class="mt-4 mb-8">
                    <v-btn depressed @click="saveSchedule()">
                      Save Schedule
                    </v-btn>
                  </div>
                </v-form>
              </v-card-text>
            </v-card>
          </v-tab-item>
        </v-tabs>
      </v-card>
    </v-card>

    <edit-shipping-modal ref="editShippingModal" />
    <edit-special-shipping-modal
      ref="editSpecialShippingModal"
      @address-updated="fetchSpecialShippingAddresses"
    />
    <upgrade-modal ref="upgradeModal" />
    <add-special-shipping-address-modal
      ref="addSpecialShippingAddressModal"
      @added="fetchSpecialShippingAddresses"
    />
    <dialog-delete-item
      :item="'shipping address'"
      :isLoading="loadingRemove"
      @remove="removeSpecialShippingAddress()"
      ref="removeModal"
    />
  </div>
</template>

<script>
  import { mapActions, mapGetters } from 'vuex';
  import { formInputRules, times, am_pm, timezones } from '@/utils/utils';
  import EditShippingModal from '@/components/store/admin-settings/fabric-pos/EditShippingModal';
  import EditSpecialShippingModal from '@/components/store/admin-settings/fabric-pos/EditSpecialShippingModal';
  import AddSpecialShippingAddressModal from '@/components/store/admin-settings/fabric-pos/AddSpecialShippingAddressModal.vue';
  import UpgradeModal from '@/components/store/UpgradeModal';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';

  export default {
    components: {
      EditShippingModal,
      EditSpecialShippingModal,
      UpgradeModal,
      AddSpecialShippingAddressModal,
      DialogDeleteItem,
    },
    mounted() {
      this.init();
    },
    data() {
      return {
        manufacturers: [],
        prefixes: [],
        fabricShippings: null,
        headers: [
          { text: 'Manufacturer', value: 'mfrName' },
          { text: 'Shipping Address', value: 'shippingAddress' },
          { value: 'action', align: 'right', sortable: false },
        ],
        headers1: [
          { text: 'Fabric Suppliers', value: 'fabricSourceName' },
          { text: 'Manufacturer', value: 'mfrName' },
          { text: 'Shipping Address', value: 'shippingAddress' },
          { value: 'action', align: 'right', sortable: false },
        ],
        fabricSources: [],
        isEmailMissing: false,
        previousIsEmailMissing: false, //compares to adjust slider
        previousIsAddressMissing: false, //compares to adjust slider
        times,
        am_pm,
        timezones,
        timezone: -5,
        search: '',
        loadingRemove: false,
        btnloader: false,
        curFabricSource: null,
        curDefaultQuantity: null,
        forms: [],
        items: [],
        addNewEmail: false,
        toDeleteIds: [],
        replyEmail: '',
        tempManuf: [],
        rules: formInputRules,
        valid: true,
        specialAddressToDelete: null,
        weeks: [
          { enabled: false, day: 'Sunday', time: null, am: 'AM' },
          { enabled: false, day: 'Monday', time: null, am: 'AM' },
          { enabled: false, day: 'Tuesday', time: null, am: 'AM' },
          { enabled: false, day: 'Wednesday', time: null, am: 'AM' },
          { enabled: false, day: 'Thursday', time: null, am: 'AM' },
          { enabled: false, day: 'Friday', time: null, am: 'AM' },
          { enabled: false, day: 'Saturday', time: null, am: 'AM' },
        ],
        isLoading: false,
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isPOEnabled', 'updateTrigger']),
      // NEW COMPUTED PROPERTY: Groups items by Manufacturer + Shipping Address
      groupedFabricShippings() {
        if (!this.fabricShippings) return [];

        // Group by manu + shippingAddress
        const map = {};

        this.fabricShippings.forEach((item) => {
          const manuName = item.manu?.name || '';
          const shipping = item.shippingAddress || '';

          const key = manuName + '___' + shipping;

          if (!map[key]) {
            map[key] = {
              manu: item.manu,
              shippingAddress: item.shippingAddress,
              groupedItems: [],
            };
          }

          map[key].groupedItems.push(item);
        });

        // Convert to array
        return Object.values(map);
      },
      isAddressMissingValue() {
        if (
          this.filteredManufacturers &&
          this.filteredManufacturers.length > 0
        ) {
          for (const item of this.filteredManufacturers) {
            if (!item.shippingAddress || item.shippingAddress.trim() === '') {
              return true; // Return true if any item has a null or empty address
            }
          }
        }
        return false; // Return false if all addresses are present or there are no manufacturers
      },
      isEmailMissingValue() {
        return this.fabricSources.some(
          (fabricSource) => fabricSource.count === 0
        );
      },
      filteredManufacturers() {
        return this.manufacturers.filter(
          (el) => el.option != 1 && el.hasCMTFabrics
        );
      },
    },
    watch: {
      isAddressMissingValue(newVal) {
        if (newVal !== this.previousIsAddressMissing) {
          this.previousIsAddressMissing = newVal;
          if (this.$refs.tabs) {
            this.$nextTick(() => {
              this.$refs.tabs.callSlider();
            });
          }
        }
        this.emitMissingFabricPosInfo();
      },
      isEmailMissingValue(newVal) {
        if (newVal !== this.previousIsEmailMissing) {
          this.previousIsEmailMissing = newVal;
          if (this.$refs.tabs) {
            this.$nextTick(() => {
              this.$refs.tabs.callSlider();
            });
          }
        }
        this.emitMissingFabricPosInfo();
      },
      updateTrigger() {
        this.init();
      },
    },
    methods: {
      ...mapActions(['setLoading']),
      async init() {
        this.isLoading = true;
        await this.getManufacturers();
        await this.getManufacturerPrefixes();
        this.fetchScheduleData();
        this.fetchReplyEmail();
        await this.fetchSelectedFabricSources();
        await this.fetchSelectedFabricSourceEmails();
        await this.fetchSpecialShippingAddresses();
        this.initializeEmailCounts();
        this.isLoading = false;
        this.emitMissingFabricPosInfo();
      },
      async fetchSelectedFabricSources() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/select-for-unit/${this.storeId}`
          );
          resp.data.forEach((fabricSource) => {
            fabricSource.carbonType = 'cc';
            fabricSource.fixedMail = '';
            fabricSource.fixedMailId = 0;
            fabricSource.emails = [];
          });
          this.fabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${this.storeId}`
          );
          const respShows = await vm.$http.get(
            `/manufacturers/show/${vm.storeId}`
          );
          resp.data.forEach((manu) => {
            const manuShow = respShows.data.find(
              (show) => show.manu.id == manu.id
            );
            if (manuShow) {
              manu.active = manuShow.isShow;
            } else {
              manu.active = true;
            }
            manu.option = 0;
          });
          resp.data.forEach((el) => {
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el['showName'] = ele.displayName ? ele.displayName : null;
                }
              });
            } else {
              el['showName'] = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
            el.shippingAddress = '';
            el.shippingId = 0;
          });
          vm.manufacturers = resp.data.filter((el) => el.active);
          await vm.fetchShippingAddresses(
            vm.manufacturers.map((manu) => manu.id)
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturerPrefixes() {
        const vm = this;

        try {
          const manuIds = vm.manufacturers.map((el) => el.id);
          const resp = await vm.$http.post(
            `/manufacturers/prefix/${vm.storeId}`,
            { manuIds }
          );
          vm.prefixes = resp.data;
          vm.manufacturers.forEach((manu) => {
            const prefix = vm.prefixes.find((el) => el.manuId == manu.id);
            if (prefix) {
              manu.option = prefix.option;
              manu.hasCMTFabrics = prefix.hasCMTFabrics;
            } else {
              manu.option = 0;
              manu.hasCMTFabrics = true;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        return null;
      },
      async fetchShippingAddresses(manuIds) {
        try {
          const resp = await this.$http.post(
            `/manufacturers/shipping-address?storeId=${this.storeId}`,
            {
              manuIds,
            }
          );
          this.manufacturers.forEach((manufacturer) => {
            const manuShipping = resp.data.find(
              (item) => item.manu.id == manufacturer.id
            );

            if (manuShipping) {
              manufacturer.shippingAddress = manuShipping.shippingAddress;
              manufacturer.shippingId = manuShipping.id;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      editShippingAddress(item) {
        this.$refs.editShippingModal.open(item);
      },
      editSpecialShippingAddress(item) {
        this.$refs.editSpecialShippingModal.open({
          isGroup: item.groupedItems.length > 1,
          manu: item.manu,
          shippingAddress: item.shippingAddress,
          fabricSourceNames: item.groupedItems.map((i) => i.fabricSource.name),
          ids: item.groupedItems.map((i) => i.id),
        });
      },
      async fetchSelectedFabricSourceEmails() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/email/${this.storeId}`
          );

          this.fabricSources.forEach((fabricSource) => {
            let fsEmails = resp.data.filter((fsEmail) => {
              return (
                fsEmail.fs2storeSelected.fabricSource.id == fabricSource.id
              );
            });
            if (fsEmails.length) {
              fabricSource.fixedMail = fsEmails[0].email;
              fabricSource.fixedMailId = fsEmails[0].id;
              fabricSource.emails = fsEmails.slice(1);
              fabricSource.carbonType = fsEmails[0].carbonType;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      addEmailField(index) {
        this.fabricSources[index].emails.push({ id: null, email: '' });
        this.addNewEmail = true;
      },
      async deleteEmailField(data, index, indexE) {
        this.fabricSources[index].emails.splice(indexE, 1);
        try {
          if (data && data.id) {
            await this.$http.delete(`/fabric-sources/email/${data.id}`);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      // save Emails
      async saveEmails(item) {
        item.emails = item.emails.filter((el) => el.email);
        const emails = [...item.emails];
        emails.unshift({
          id: item.fixedMailId,
          email: item.fixedMail,
        });
        const payload = {
          emails: emails,
          carbonType: item.carbonType,
          fs2storeSelected: item.fabricSourceToStoreId,
        };
        try {
          await this.$http.post(
            `/fabric-sources/email/create/${this.storeId}`,
            payload
          );
          const obj = {
            message: 'Fabric supplier email updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);

          item.count = this.calculateEmailCount(item); // Update the email count
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      // show email on page load
      initializeEmailCounts() {
        this.fabricSources.forEach((fabricSource) => {
          fabricSource.count = this.calculateEmailCount(fabricSource);
        });
      },
      // calculate number of saved emails
      calculateEmailCount(fabricSource) {
        let count = fabricSource.emails.length;
        if (fabricSource.fixedMail) {
          count++;
        }
        return count;
      },
      async saveSchedule() {
        if (!this.$refs.form.validate()) {
          return;
        }
        const payload = {
          timezone: this.timezone,
          weeks: this.weeks,
        };
        try {
          await this.$http.post(`/fabric-po/time/${this.storeId}`, payload);
          const obj = {
            message: 'Fabric order schedule updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchScheduleData() {
        try {
          const resp = await this.$http.get(`/fabric-po/time/${this.storeId}`);
          const { fabricPOTimezone, fabricPOSchedules } = resp.data;
          if (fabricPOTimezone) {
            this.timezone = fabricPOTimezone.timeOffset;
          }

          if (!fabricPOSchedules) {
            return;
          }

          fabricPOSchedules.forEach((fabricPOSchedule) => {
            const dayData = this.weeks[fabricPOSchedule.day];
            if (dayData) {
              dayData.enabled = true;
              if (fabricPOSchedule.time >= 720) {
                dayData.am = 'PM';
                fabricPOSchedule.time -= 720;
              }

              dayData.time = fabricPOSchedule.time
                ? fabricPOSchedule.time
                : `${fabricPOSchedule.time}`;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchReplyEmail() {
        try {
          const resp = await this.$http.get(
            `/stores/reply-email/${this.storeId}`
          );
          this.replyEmail = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async saveReplyEmail() {
        try {
          const resp = await this.$http.post(
            `/stores/reply-email/${this.storeId}`,
            {
              email: this.replyEmail,
            }
          );

          if (resp.data == 'success') {
            const obj = {
              message: 'Reply email updated',
              color: 'success',
            };
            this.$root.openSnackbar(obj);
          } else {
            const obj = {
              message: 'Failed to save reply email.',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchSpecialShippingAddresses() {
        const vm = this;
        vm.fabricShippings = null;
        try {
          const resp = await vm.$http.get(
            `/fabric-sources/special-shipping/${vm.storeId}`
          );
          vm.fabricShippings = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      showDeleteSpecialShipping(item) {
        if (item.groupedItems && item.groupedItems.length > 0) {
          this.toDeleteIds = item.groupedItems.map((x) => x.id);
        } else {
          this.toDeleteIds = [];
        }
        this.$refs.removeModal.open();
      },
      async removeSpecialShippingAddress() {
        const vm = this;
        if (!vm.toDeleteIds.length) return;
        vm.loadingRemove = true;
        try {
          await vm.$http.delete('/fabric-sources/special-shipping/multiple', {
            data: { ids: vm.toDeleteIds },
          });
          const obj = {
            message: 'Shipping address deleted',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.removeModal.cancel();
          vm.fetchSpecialShippingAddresses();
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.loadingRemove = false;
      },
      emitMissingFabricPosInfo() {
        if (this.isLoading) {
          return;
        }
        const missingInfo =
          this.isAddressMissingValue || this.isEmailMissingValue;
        this.$emit('missing-fabric-pos-info', missingInfo);
      },
    },
  };
</script>

<style scoped lang="scss">
  ::v-deep .v-tabs-bar {
    margin-left: 24px;
    margin-right: 24px;
  }
  .v-tab::v-deep i {
    margin-bottom: -2px;
  }
  .v-expansion-panel-header::v-deep {
    .alert-icon {
      color: var(--v-error-base);
    }
    &.v-expansion-panel-header--active .alert-icon {
      color: var(--v-error-lighten1) !important;
    }
  }
  .v-data-table::v-deep {
    td {
      padding-top: 12px !important;
      padding-bottom: 12px !important;
    }
  }
  @media only screen and (max-width: 600px) {
    .theme--light.v-data-table
      > .v-data-table__wrapper
      > table
      > tbody
      > tr:not(:last-child)
      > td:last-child {
      display: none;
    }
    .v-data-table::v-deep {
      > .v-data-table__wrapper .v-data-table__mobile-row:last-child {
        padding: 24px 0 22px;
        margin-bottom: 0px;
      }
    }
  }
  .show-note {
    white-space: pre;
  }
  .am-dropdown {
    max-width: 80px;
  }
</style>
