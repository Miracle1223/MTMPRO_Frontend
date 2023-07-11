<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-10">Purchase Orders</v-card-title>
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
            <v-icon size="18" left>mdi-arrow-up-bold-circle</v-icon>Upgrade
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
        <v-tabs ref="tabs"
          ><v-tab href="#shipping_info">
            <v-icon class="mr-2">mdi-map-marker-multiple-outline</v-icon
            >Shipping Addresses
            <v-icon
              v-if="isAddressMissingValue"
              class="ml-2 tab-alert"
              color="error"
              >mdi-alert-circle</v-icon
            >
          </v-tab>
          <v-tab href="#supplier_emails"
            ><v-icon class="mr-2">mdi-email-outline</v-icon> Email Recipients
            <v-icon
              v-if="isEmailMissingValue"
              class="ml-2 tab-alert"
              color="error"
              >mdi-alert-circle</v-icon
            >
          </v-tab>
          <v-tab href="#auto_sending" id="auto_sending">
            <v-icon class="mr-2">mdi-clock-star-four-points-outline</v-icon
            >Automatic Scheduling
          </v-tab>
          <!-- <div class="v-tabs-slider" :style="{ width: sliderWidth }"></div> -->

          <!-- Sending -->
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
              </v-card-text></v-card
            >
          </v-tab-item>
          <!--  Emails -->
          <v-tab-item value="supplier_emails" class="mb-10" :transition="false">
            <v-card flat>
              <v-card-title class="pb-2">Email Recipients</v-card-title>
              <v-card-text class="pt-0 pb-14">
                <div class="pb-6">
                  Enter the email addresses where you would like to send your
                  purchase orders for each supplier. Suppliers with no email
                  address cannot be sent through the system.
                </div>
                <v-expansion-panels style="max-width: 700px">
                  <v-expansion-panel
                    v-for="(fabricSource, index) in fabricSources"
                    :key="fabricSource.id"
                  >
                    <v-expansion-panel-header>
                      <div class="flex-row d-flex align-center">
                        <div style="min-width: 280px">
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
                            >mdi-circle</v-icon
                          ><v-icon class="mr-2 alert-icon"
                            >mdi-alert-circle</v-icon
                          >No recipients
                        </div>
                        <div v-else>{{ fabricSource.count }} recipients</div>
                      </div>
                    </v-expansion-panel-header>
                    <v-expansion-panel-content>
                      <div class="my-4">
                        <v-row class="py-3">
                          <v-col class="col-12 col-md-7">
                            <v-card-text class="pl-0 pt-0">
                              <form autocomplete="off">
                                <v-text-field
                                  outlined
                                  v-model="fabricSource.fixedMail"
                                  placeholder="Recipient Email"
                                  v-on:keydown.enter.prevent
                                  :rules="[rules.email]"
                                  dense
                                  style="width: calc(350px - 40px)"
                                ></v-text-field>
                                <v-text-field
                                  :autofocus="
                                    indexE === fabricSource.emails.length - 1 &&
                                    addNewEmail
                                  "
                                  :ref="'newField'"
                                  dense
                                  outlined
                                  v-for="(email, indexE) in fabricSource.emails"
                                  v-on:keydown.enter.prevent
                                  :key="email + indexE"
                                  v-model="email.email"
                                  class="recipient-email"
                                  placeholder="name@example.com"
                                  append-outer-icon="mdi-trash-can-outline"
                                  @click:append-outer="
                                    deleteEmailField(email, index, indexE)
                                  "
                                  :rules="[rules.email]"
                                >
                                  <template v-slot:append-outer>
                                    <v-btn
                                      icon
                                      small
                                      @click="
                                        deleteEmailField(email, index, indexE)
                                      "
                                    >
                                      <v-icon color="error" size="16"
                                        >mdi-trash-can-outline</v-icon
                                      >
                                    </v-btn>
                                  </template></v-text-field
                                >
                              </form>
                              <v-btn
                                depressed
                                @click="addEmailField(index)"
                                class="mt-n2 primary--text"
                              >
                                <v-icon size="18" left>mdi-email-plus</v-icon>
                                Add Additional Recipient
                              </v-btn>
                            </v-card-text>
                          </v-col>
                          <v-divider vertical></v-divider>
                          <v-col class="col-12 col-md-5">
                            <div class="pl-5">
                              <v-radio-group
                                v-model="fabricSource.carbonType"
                                dense
                                hide-details
                                class="mt-0 pt-0"
                              >
                                <v-radio :value="'cc'" label="CC"> </v-radio>
                                <v-card-text class="pa-0 explainer mb-5"
                                  >All recipients are included on one email and
                                  can see other recipients</v-card-text
                                >
                                <v-radio :value="'bcc'" label="BCC"></v-radio>
                                <v-card-text class="pa-0 explainer"
                                  >Each recipient receives a separate email and
                                  cannot see other recipients</v-card-text
                                >
                              </v-radio-group>
                            </div>
                          </v-col>
                        </v-row>
                        <v-card-actions class="px-0 pb-0 mb-n3">
                          <v-btn
                            color="primary"
                            @click="saveEmails(fabricSource)"
                            elevation="0"
                            class="px-4"
                          >
                            Save {{ fabricSource.name }}
                          </v-btn>
                        </v-card-actions>
                      </div>
                    </v-expansion-panel-content>
                  </v-expansion-panel>
                </v-expansion-panels>
              </v-card-text>
              <v-divider></v-divider>
              <v-card-title class="mt-8 pb-2">Reply Email</v-card-title>
              <v-card-text class="pt-0 pb-8">
                <div class="pb-6">
                  Enter an email address that all fabric suppliers will be
                  instructed to reply to. This email address will be the same
                  for all purchase orders sent through MTMPRO.
                </div>
                <div class="d-flex align-start">
                  <form autocomplete="off">
                    <v-text-field
                      v-model="replyEmail"
                      style="width: 250px !important"
                      outlined
                      name="name"
                      placeholder="reply@mycompany.com"
                      :rules="[rules.email]"
                      clearable
                      v-on:keydown.enter.prevent
                    ></v-text-field>
                  </form>
                  <v-btn
                    depressed
                    @click="saveReplyEmail"
                    elevation="0"
                    class="ml-3 primary--text"
                    style="margin-top: 5px"
                  >
                    Save
                  </v-btn>
                </div>
              </v-card-text>
            </v-card>
          </v-tab-item>
          <!-- Shipping Info Table -->
          <v-tab-item value="shipping_info" class="mb-10" :transition="false">
            <v-card flat>
              <v-card-title class="pb-2"
                >Manufacturer Shipping Addresses</v-card-title
              >
              <v-card-text class="pb-7">
                This information will appear an purchase orders sent through
                MTMPRO. Be sure to include the manufacturer's shipping address,
                email, or other information that needs to be incuded. Purchase
                orders cannot be submitted if no address is provided.
              </v-card-text>
              <v-card-text class="pt-0 pb-8">
                <v-data-table
                  :headers="headers"
                  :items="manufacturers ? manufacturers : []"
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
                      <v-icon class="mr-2" color="error"
                        >mdi-alert-circle</v-icon
                      >No address
                    </div>
                  </template>
                  <template v-slot:[`item.action`]="{ item }">
                    <div class="d-flex h-100 align-start justify-end">
                      <!-- <v-btn
                        v-if="!item.shippingAddress"
                        small
                        elevation="1"
                        id="manage-manufacturer-displayName"
                        @click="editShippingAddress(item)"
                      >
                        <v-icon size="17" left>mdi-plus</v-icon>
                        Add
                      </v-btn> -->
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
              <v-divider></v-divider>
              <!-- Special Shipping Address -->
              <v-card-title class="pt-8 pb-2"
                >Special Shipping Address</v-card-title
              ><v-card-text>
                <div>
                  Special shipping addresses can be added for fabric suppliers
                  that ship their fabrics to a unique destination. For example,
                  a fabric supplier may ship to a shipping hub in Hong Kong
                  before forwarding the shipment to a manufacturer in mainland
                  China. Addresses added here will override any of the general
                  shipping addresses above.
                </div>
                <div class="mt-6 mb-5">
                  <v-btn
                    depressed
                    color="primary"
                    @click="$refs.addSpecialShippingAddressModal.open()"
                  >
                    <v-icon size="17" left>mdi-plus</v-icon>
                    Add Address
                  </v-btn>
                </div>
                <div>
                  <v-data-table
                    :headers="headers1"
                    :items="fabricShippings ? fabricShippings : []"
                    :items-per-page="-1"
                    sort-by="name"
                    :loading="fabricShippings === null"
                    no-data-text="No manufacturer shipping info available. Please add order forms to get started."
                    :mobile-breakpoint="200"
                    :search="search"
                    hide-default-footer
                  >
                    <template v-slot:[`item.mfrName`]="{ item }">
                      <div class="d-flex h-100 align-start pt-1">
                        {{ item.manu && item.manu.name }}
                      </div>
                    </template>
                    <template v-slot:[`item.fabricSourceName`]="{ item }">
                      <div class="d-flex h-100 align-start pt-1">
                        {{ item.fabricSource && item.fabricSource.name }}
                      </div>
                    </template>
                    <template v-slot:[`item.shippingAddress`]="{ item }">
                      <div
                        class="show-note"
                        v-html="item.shippingAddress"
                      ></div>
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
                </div>
              </v-card-text>
            </v-card>
          </v-tab-item>
        </v-tabs>
      </v-card>
    </v-card>

    <edit-shipping-modal ref="editShippingModal" />
    <edit-special-shipping-modal ref="editSpecialShippingModal" />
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
import { mapActions, mapGetters } from "vuex";
import { formInputRules, times, am_pm, timezones } from "@/utils/utils";
import EditShippingModal from "@/components/store/admin-settings/fabric-pos/EditShippingModal";
import EditSpecialShippingModal from "@/components/store/admin-settings/fabric-pos/EditSpecialShippingModal";
import AddSpecialShippingAddressModal from "@/components/store/admin-settings/fabric-pos/AddSpecialShippingAddressModal.vue";
import UpgradeModal from "@/components/store/UpgradeModal";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";

export default {
  components: {
    EditShippingModal,
    EditSpecialShippingModal,
    UpgradeModal,
    AddSpecialShippingAddressModal,
    DialogDeleteItem,
  },
  async mounted() {
    this.getManufacturers();
    this.fetchScheduleData();
    this.fetchReplyEmail();
    await this.fetchSelectedFabricSources();
    await this.fetchSelectedFabricSourceEmails();
    await this.fetchSpecialShippingAddresses();
    this.initializeEmailCounts();
  },
  data() {
    return {
      manufacturers: [],
      fabricShippings: null,
      headers: [
        { text: "Manufacturer", value: "mfrName" },
        { text: "Shipping Address", value: "shippingAddress" },
        { value: "action", align: "right", sortable: false },
      ],
      headers1: [
        { text: "Fabric Supplier", value: "fabricSourceName" },
        { text: "Manufacturer", value: "mfrName" },
        { text: "Shipping Address", value: "shippingAddress" },
        { value: "action", align: "right", sortable: false },
      ],
      fabricSources: [],
      isEmailMissing: false,
      previousIsEmailMissing: false, //compares to adjust slider
      previousIsAddressMissing: false, //compares to adjust slider
      times,
      am_pm,
      timezones,
      timezone: -5,
      search: "",
      loadingRemove: false,
      btnloader: false,
      curFabricSource: null,
      curDefaultQuantity: null,
      forms: [],
      items: [],
      addNewEmail: false,
      replyEmail: "",
      tempManuf: [],
      rules: formInputRules,
      valid: true,
      specialAddressToDelete: null,
      weeks: [
        { enabled: false, day: "Sunday", time: null, am: "AM" },
        { enabled: false, day: "Monday", time: null, am: "AM" },
        { enabled: false, day: "Tuesday", time: null, am: "AM" },
        { enabled: false, day: "Wednesday", time: null, am: "AM" },
        { enabled: false, day: "Thursday", time: null, am: "AM" },
        { enabled: false, day: "Friday", time: null, am: "AM" },
        { enabled: false, day: "Saturday", time: null, am: "AM" },
      ],
    };
  },
  computed: {
    ...mapGetters(["storeId", "isPOEnabled"]),
    isAddressMissingValue() {
      if (this.manufacturers && this.manufacturers.length > 0) {
        for (const item of this.manufacturers) {
          if (!item.shippingAddress || item.shippingAddress.trim() === "") {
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
  },
  methods: {
    ...mapActions(["setLoading"]),
    // async init() {
    //   this.getManufacturers();
    //   this.fetchScheduleData();
    //   this.fetchReplyEmail();
    //   await this.fetchSelectedFabricSources();
    //   await this.fetchSelectedFabricSourceEmails();
    //   await this.fetchSpecialShippingAddresses();
    // },
    async fetchSelectedFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select-for-unit/${this.storeId}`
        );
        resp.data.forEach((fabricSource) => {
          fabricSource.carbonType = "cc";
          fabricSource.fixedMail = "";
          fabricSource.fixedMailId = 0;
          fabricSource.emails = [];
        });
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
        });
        resp.data.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
          el.shippingAddress = "";
          el.shippingId = 0;
        });
        vm.manufacturers = resp.data.filter((el) => el.active);
        await vm.fetchShippingAddresses(
          vm.manufacturers.map((manu) => manu.id)
        );
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    editShippingAddress(item) {
      this.$refs.editShippingModal.open(item);
    },
    editSpecialShippingAddress(item) {
      this.$refs.editSpecialShippingModal.open(item);
    },
    async fetchSelectedFabricSourceEmails() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/email/${this.storeId}`
        );

        this.fabricSources.forEach((fabricSource) => {
          let fsEmails = resp.data.filter((fsEmail) => {
            return fsEmail.fs2storeSelected.fabricSource.id == fabricSource.id;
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    addEmailField(index) {
      this.fabricSources[index].emails.push({ id: null, email: "" });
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    // save Emails
    async saveEmails(item) {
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
          message: "Fabric supplier email updated",
          color: "success",
        };
        this.$root.openSnackbar(obj);

        item.count = this.calculateEmailCount(item); // Update the email count
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
          message: "Fabric order schedule updated",
          color: "success",
        };
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
              dayData.am = "PM";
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
          color: "error",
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async saveReplyEmail() {
      try {
        const resp = await this.$http.post(
          `/stores/reply-email/${this.storeId}`,
          { email: this.replyEmail }
        );

        if (resp.data == "success") {
          const obj = {
            message: "Reply email updated",
            color: "success",
          };
          this.$root.openSnackbar(obj);
        } else {
          const obj = {
            message: "Failed to save reply email.",
            color: "error",
          };
          this.$root.openSnackbar(obj);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    showDeleteSpecialShipping(param) {
      this.specialAddressToDelete = param;
      this.$refs.removeModal.open();
    },
    async removeSpecialShippingAddress() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        console.log(vm.specialAddressToDelete);
        const specialShippingId = vm.specialAddressToDelete.id;
        await vm.$http.delete(
          `/fabric-sources/special-shipping/${specialShippingId}`
        );
        const obj = {
          message: "Shipping address deleted",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.removeModal.cancel();
        vm.fetchSpecialShippingAddresses();
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
    },
    emitMissingFabricPosInfo() {
      const missingInfo =
        this.isAddressMissingValue || this.isEmailMissingValue;
      this.$emit("missing-fabric-pos-info", missingInfo);
    },
  },
};
</script>

<style scoped lang="scss">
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
