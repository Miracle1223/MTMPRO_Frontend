<template>
  <div>
    <!-- <v-container fluid class="pa-0 breadcrumb">
      <v-container class="py-0" v-if="customer">
        <v-card-text class="py-2 justify-center">
          <router-link class="customer-name text--link" :to="'../../customers'"
            >Customers</router-link
          >
          <v-icon size="16" class="mx-1" color="grey lighten-2"
            >mdi-slash-forward</v-icon
          >
          <router-link
            class="customer-name text--link"
            :to="'../../customers/' + customer.id + '?tab=orders'"
            >{{ customer | name }}</router-link
          >
          <v-icon size="16" class="mx-1" color="grey lighten-2"
            >mdi-slash-forward</v-icon
          >
          <span>Order</span>
          <v-tooltip bottom>
            <template v-slot:activator="{ on }">
              <v-icon
                v-on="on"
                size="15"
                class="ml-2"
                color="grey darken-1"
                style="margin-top: -2px"
                @click="copyLink"
                >mdi-link-variant</v-icon
              >
            </template>
            <span>Copy order link</span>
          </v-tooltip>
        </v-card-text>
      </v-container>
    </v-container>
    <v-divider class="grey lighten-4"></v-divider> -->
    <v-container>
      <v-card flat>
        <v-card-text>
          <v-card-title class="px-0 pt-0 pb-2 headline">Order</v-card-title>
          <v-row>
            <v-col class="col-12 col-md-4 col-sm-4 col-xs-12">
              <v-list dense class="list-table">
                <v-list-item>
                  <v-list-item-content class="font-weight-bold"
                    >Customer</v-list-item-content
                  >
                  <v-list-item-content>
                    <div>
                      <router-link
                        class="hover-link"
                        :to="'../../customers/' + customer.id"
                        >{{ customer | name }}</router-link
                      >
                    </div></v-list-item-content
                  >
                </v-list-item>

                <v-list-item>
                  <v-list-item-content class="font-weight-bold"
                    >Order #</v-list-item-content
                  >
                  <v-list-item-content
                    ><div class="d-flex flex-row align-center">
                      <div>2569</div>
                      <v-btn icon small class="ml-3" @click="copyLink">
                        <v-icon size="18" class="" color="grey"
                          >mdi-link</v-icon
                        >
                      </v-btn>
                    </div></v-list-item-content
                  >
                </v-list-item>
                <!-- Date -->
                <v-list-item>
                  <v-list-item-content class="font-weight-bold"
                    >Date</v-list-item-content
                  >
                  <v-list-item-content class="hover-div cursor-pointer">
                    <div class="d-flex flex-row align-center">
                      <v-icon size="20">mdi-menu-down</v-icon>
                      <div class="ml-2">
                        {{ order.createdDate | filteredDate1 }}
                      </div>
                      <!-- <v-icon size="16" class="ml-auto">mdi-pencil</v-icon> -->
                    </div></v-list-item-content
                  >
                </v-list-item>
                <v-list-item>
                  <v-list-item-content class="font-weight-bold"
                    ><div class="d-flex flex-row align-center">
                      Sales Rep
                      <v-icon class="ml-2" size="15" color="grey lighten-1"
                        >mdi-information-outline</v-icon
                      >
                    </div></v-list-item-content
                  >
                  <v-list-item-content>
                    <div class="d-flex flex-row align-center">
                      <v-icon size="20" class="mr-2">mdi-menu-down</v-icon>
                      <v-avatar
                        v-if="$vuetify.breakpoint.smAndUp"
                        size="24"
                        :class="{ primary: !order.storeUserNickName }"
                        ><img
                          v-if="order.storeUserPicture"
                          :src="order.storeUserPicture"
                          class="img-optimize"
                        />
                      </v-avatar>
                      <div class="ml-2">
                        {{ order.storeUserFirstName }}
                        <!-- {{ order.storeUserLastName }} -->
                      </div>
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content class="font-weight-bold"
                    >Order Type</v-list-item-content
                  >
                  <v-list-item-content class="hover-div cursor-pointer">
                    <div class="d-flex flex-row align-center">
                      <v-icon size="20">mdi-menu-down</v-icon>
                      <div class="ml-2">In Person</div>
                    </div>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
              <!-- Multi-store Location -->
              <!-- <div class="mt-0 mb-5" v-if="isMultiStoreEnabled">
                <span v-if="storeLocation"
                  ><v-icon style="margin-right: 2px">mdi-map-marker</v-icon>
                  <span style="margin-right: 2px"><b>Ship To:</b></span>
                  <span>
                    {{ storeLocation.location }}
                  </span>
                </span>
                <span v-else>
                  <v-icon color="error" style="margin-right: 4px"
                    >mdi-alert</v-icon
                  >
                  <span class="grey--text">No Shipping Location Selected</span>
                </span>
                <a class="ml-2" >Change</a>
              </div> -->
            </v-col>
            <v-col class="col-12 col-md-4 col-sm-4 col-xs-12">
              <v-list dense class="list-table">
                <v-list-item>
                  <v-list-item-content class="font-weight-bold"
                    >Origin Store</v-list-item-content
                  >
                  <v-list-item-content class="hover-div cursor-pointer">
                    <div class="d-flex flex-row align-center">
                      <v-icon size="20">mdi-menu-down</v-icon>
                      <div class="ml-2">In Person</div>
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content class="font-weight-bold"
                    >Ship To</v-list-item-content
                  >
                  <v-menu
                    offset-y
                    open-on-hover
                    transition="slide-y-transition"
                  >
                    <template v-slot:activator="{ on }">
                      <v-list-item-content
                        class="hover-div cursor-pointer"
                        @click="changeStoreLocation"
                        v-on="on"
                      >
                        <div class="d-flex flex-row align-center">
                          <v-icon size="20">mdi-menu-down</v-icon>
                          <div class="ml-2">{{ storeLocation.location }}</div>
                        </div>
                      </v-list-item-content>
                    </template>
                    <v-card>
                      <store-location-modal
                        ref="storeLocationModal"
                        :locations="locations"
                        @updated="updateStoreLocation"
                      ></store-location-modal
                    ></v-card>
                  </v-menu>
                </v-list-item>
              </v-list>
            </v-col>
            <v-col class="col-12 col-md-4 col-sm-4 col-xs-12">
              <v-card
                :outlined="!isFocused"
                :flat="isFocused"
                :class="
                  ($vuetify.breakpoint.mdAndUp
                    ? 'ml-4'
                    : $vuetify.breakpoint.sm
                    ? 'ml-0'
                    : '') && !isFocused
                    ? 'hover-card-outline'
                    : ''
                "
                height="100%"
                ><div
                  @click="focusNotes()"
                  class="notes-text"
                  style="height: 100%"
                  v-show="!isFocused"
                >
                  <v-card-text>
                    <span v-html="notes ? notes : 'Internal Notes'"></span>
                  </v-card-text>
                </div>
                <div v-show="isFocused">
                  <tiptap-vuetify
                    :card-props="{ flat: true }"
                    ref="tipTap"
                    placeholder=""
                    :extensions="extensions"
                    :class="{ 'tiptap-focus': isFocused }"
                    v-model="notes"
                    @blur="saveNotes"
                  >
                    <!-- <template #toolbar="{ buttons, commands, isActive }">
                      <pre>{{ buttons }}</pre>
                    </template> -->
                  </tiptap-vuetify>
                  <!-- @blur="saveNotes()" -->
                  <!-- v-click-outside="saveNotes()" -->
                  <div style="position: absolute; bottom: 10px; left: 12px">
                    <v-btn small depressed color="primary" @click="saveNotes">
                      Save</v-btn
                    >
                  </div>
                </div>
              </v-card>
            </v-col>

            <!-- <v-col class="col-12 col-md-12 col-sm-12 col-xs-12">
            Sending orders through MTMPRO is temporarily unavailable. This
            feature will be available shortly.
          </v-col> -->
          </v-row>
        </v-card-text></v-card
      ></v-container
    >
    <v-divider />
    <v-container class="py-0" style="position: sticky; top: 0; z-index: 2">
      <v-card flat>
        <v-card-text>
          <div :class="$vuetify.breakpoint.xs ? 'd-block' : 'd-flex'">
            <v-btn
              class="primary"
              :class="
                $vuetify.breakpoint.xs
                  ? 'd-block mb-3 w-100'
                  : $vuetify.breakpoint.sm
                  ? 'mr-2'
                  : 'mr-3'
              "
              @click="$refs.addGarmentModal.open()"
              elevation="0"
            >
              <v-icon left size="17">mdi-plus</v-icon>
              <span v-if="!$vuetify.breakpoint.sm">Add&nbsp;</span>Garments
            </v-btn>
            <v-btn
              v-if="garForMeasurement.length"
              @click="$refs.addOrderMeasurements.open()"
              depressed
              class="primary--text"
              :class="
                $vuetify.breakpoint.xs
                  ? 'd-block mb-3 w-100'
                  : $vuetify.breakpoint.sm
                  ? 'mr-2'
                  : 'mr-3'
              "
            >
              <v-icon left size="16">mdi-calculator</v-icon>
              Measure All
              <!-- <span v-if="$vuetify.breakpoint.mdAndUp">&nbsp;Garments</span> -->
            </v-btn>

            <!--Delete Button-->
            <v-btn
              v-if="!garmentCards.length"
              :small="$vuetify.breakpoint.xs"
              class="responsive-button error--text"
              :class="$vuetify.breakpoint.smAndUp ? 'ml-0' : ''"
              @click="removeItem()"
              outlined
            >
              <v-icon left color="error" size="17"
                >mdi-trash-can-outline</v-icon
              >
              <span v-if="$vuetify.breakpoint.smAndUp">Delete Order</span
              ><span v-else>Delete</span>
            </v-btn>

            <!-- Send for Review -->
            <v-btn
              :loading="loadingsubmitOrderModal"
              depressed
              class="primary--text ml-auto mr-2"
              @click="openSOModal"
              :block="$vuetify.breakpoint.xs"
            >
              <!-- :disabled="!$auth.isGlobalAdmin" -->
              <v-icon size="18" color="primary" left
                >mdi-clipboard-check-outline</v-icon
              >
              Mark for Review
            </v-btn>

            <!-- Send to Production -->
            <v-btn
              v-if="
                garmentCards.length &&
                ($auth.isGlobalAdmin ||
                  $auth.isStoreOwner ||
                  $auth.isStoreAdmin ||
                  order.isOrderSubmission)
              "
              :loading="loadingsubmitOrderModal"
              depressed
              class="primary--text"
              @click="openSOModal"
              :block="$vuetify.breakpoint.xs"
              id="submit-garments"
            >
              <!-- :disabled="!$auth.isGlobalAdmin" -->
              <v-icon size="18" left>mdi-progress-check</v-icon>
              Submit
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </v-container>
    <v-divider style="display: sticky; top: 0; z-index: 2" />
    <v-container
      fluid
      class="pt-0 px-0"
      style="background: #fbfbfb; min-height: calc(100vh - 347px)"
    >
      <v-container>
        <v-card flat style="background: #fbfbfb">
          <v-card-text style="padding-left: 20px; padding-right: 20px">
            <div class="card-container" style="margin-bottom: 70px">
              <!-- Empty card -->
              <v-col
                class=""
                sm="6"
                md="4"
                v-if="!loadCards && !garmentCards.length"
              >
                <v-card
                  flat
                  class="empty-card d-flex align-center justify-center"
                  @click="$refs.addGarmentModal.open()"
                  :ripple="{ class: 'black--text' }"
                  style="margin-left: -4px"
                >
                  <div class="d-block text-center">
                    <v-icon size="40" color="primary lighten-3"
                      >mdi-plus</v-icon
                    >
                    <v-card-text class="pt-0 primary--text"
                      >Add Garments</v-card-text
                    >
                  </div>
                </v-card>
              </v-col>
              <!-- tag="v-layout" -->
              <draggable
                v-model="garmentCards"
                class="row wrap"
                style="margin: -16px"
                @change="changedOrder"
                animation="200"
                @start="drag = true"
                @end="drag = false"
                handle=".handle"
                force-fallback="true"
              >
                <v-col
                  class="col-md-4 col-sm-6 col-xs-12"
                  style="padding: 22px"
                  v-for="garment in garmentCards"
                  :key="garment.id"
                >
                  <order-card
                    :garment="garment"
                    :order="order"
                    :customerName="customerFullName"
                    :fabricSources="fabricSources"
                    :measurementSavedData="measurementSavedData"
                    @delete="deleteCard"
                    @closeEditDesign="fetchAllDetails"
                    @updateCard="updateCard"
                    @updateCards="updateCards"
                    @reviewed="handleReviewed"
                    @updateOngoingCustomer="handleUpdateOngoingCustomer"
                    @softreset="softreset"
                  />
                  <div class="ghost-bg" style="height: calc(100% - 10px)"></div>
                </v-col>
                <!-- <v-col class="d-flex justify-center" v-if="loadCards">
                  <v-progress-circular
                    :size="50"
                    color="primary"
                    indeterminate
                  ></v-progress-circular>
                </v-col> -->
              </draggable>
            </div>
          </v-card-text>
        </v-card>

        <!-- <v-card>
          <v-card-text>
            <v-data-table :headers="headers" :items="items"> </v-data-table>
          </v-card-text>
        </v-card> -->
      </v-container>
      <!-- submit orders modal -->
      <SubmitOrderModal
        :submitOrderData="submitOrderData"
        :customer="customer"
        :orderId="orderId"
        @updateCard="updateCard"
        ref="submitOrderModal"
      />
      <AddGarmentModal
        @garments="addToGarments"
        ref="addGarmentModal"
        :order="order"
      />
      <!-- dialogue / modal for selecting garment-type -->
      <AddOrderMeasurementsModal
        :itemsForMeasurements="garForMeasurement"
        :preselect="true"
        @continue="openEMModal"
        ref="addOrderMeasurements"
      />
      <!-- full screen dialog for editing Master Measurements -->
      <edit-measurement-modal
        :loading="loadingEMModal"
        :garment="childFields"
        :customerName="customerFullName"
        @done="editMasterMeasurements"
        @beforeExit="saveIndividual"
        :linearLoading="linearLoading"
        :templates="measurementTemplates"
        @linked-applied="openEMModal(curSel, 'master-set', true)"
        ref="addMeasurementsModal"
      />
    </v-container>
  </div>
</template>

<script>
import draggable from "vuedraggable";
import _ from "lodash";
import OrderCard from "@/components/store/order/GarmentCard.vue";
import AddGarmentModal from "@/components/store/order/DialogAddGarments.vue";
import AddOrderMeasurementsModal from "@/components/store/DialogAddMeasurements.vue";
import EditMeasurementModal from "@/components/store/edit-form/DialogEditMeasurements";
import { mapActions, mapGetters } from "vuex";
import { filters, convertMeasurementTemplates } from "@/utils/utils";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
import mixin from "@/utils/mixin";
import { openSupportSite } from "@/utils/supportSite";
import SubmitOrderModal from "@/components/store/order/DialogSelectForProduction.vue";
import StoreLocationModal from "@/components/store/order/DialogStoreLocation.vue";
import {
  TiptapVuetify,
  Heading,
  Bold,
  Italic,
  Strike,
  Underline,
  Code,
  Paragraph,
  BulletList,
  OrderedList,
  ListItem,
  Link,
  Blockquote,
  HardBreak,
  HorizontalRule,
  History,
} from "tiptap-vuetify";

export default {
  name: "OrderDetail",
  mixins: [mixin],
  components: {
    OrderCard,
    AddGarmentModal,
    AddOrderMeasurementsModal,
    EditMeasurementModal,
    draggable,
    SubmitOrderModal,
    TiptapVuetify,
    StoreLocationModal,
  },
  created() {
    this.fetchAllDetails();
  },
  mounted() {
    window.scroll(0, 0);
  },
  data() {
    return {
      headers: [
        { text: "Garment", value: "created" },
        { text: "Production", value: "manf" },
        { text: "Order #", value: "garmentNumber" },
        { text: "Fabric Source", value: "fabricName" },
        { text: "Fabric #", value: "fabricNumber" },
        { text: "Fabric", value: "fabric" },
        { text: "Status", value: "status" },
        { text: "Created by", value: "createdBy" },
        { text: false, value: "action", sortable: false },
      ],
      notes: null,
      customerFullName: null,
      customer: null,
      order: {},
      storeLocation: null,
      garmentCards: [],
      submitOrderData: [],
      garForMeasurement: [],
      childFields: [],
      measurementSavedData: [],
      loadingEMModal: false,
      loadingsubmitOrderModal: false,
      hardreload: true,
      linearLoading: 0,
      loadCards: false,
      isFocused: false,
      lockedData: {
        garmentTypeName: null,
        manufacturerDisplayName: null,
        manufacturerName: null,
      },
      extensions: [
        Link,
        Bold,
        Underline,
        Strike,
        ListItem,
        BulletList,
        OrderedList,
      ],
      orderId: null,
      fabricSources: [],
      measurementTemplates: [],
      curSel: [],
      locations: [],
    };
  },
  computed: {
    ...mapGetters(["ongoingCustomer", "storeId", "isMultiStoreEnabled"]),
  },
  methods: {
    openSupportSite,
    ...mapActions({
      setLoading: "setLoading",
      fetchCustomer: "customer/fetchCustomer",
      fetchGarmentType: "customer/fetchGarmentType",
      handleImgUpload: "measurement/handleImgUpload",
    }),
    copyLink() {
      const el = document.createElement("textarea");
      const snack = {
        message: "Link copied to clipboard",
        color: "info",
      };
      el.value = window.location.href;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      const selected =
        document.getSelection().rangeCount > 0
          ? document.getSelection().getRangeAt(0)
          : false;
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      if (selected) {
        document.getSelection().removeAllRanges();
        document.getSelection().addRange(selected);
      }
      this.$root.openSnackbar(snack);
    },
    focusNotes() {
      this.isFocused = true;
      setTimeout(() => {
        const el = this.$refs.tipTap.$el.querySelector(".ProseMirror");
        // el.classList.add("ProseMirror-focused");
        el.focus();
      }, 100);
    },
    async changedOrder(param) {
      const vm = this;
      let movingStatus;
      if (param.moved.oldIndex < param.moved.newIndex) {
        movingStatus = "DOWN";
      } else {
        movingStatus = "UP";
      }
      try {
        const payload = {
          garmentId: param.moved.element.id,
          movingStatus: movingStatus,
          cardOrder: param.moved.newIndex,
          orderId: vm.orderId,
        };
        const resp = await vm.$http.post("/garment/change/order", payload);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchOrders() {
      const vm = this;
      vm.loadCards = true;

      // const orderId = parseInt(localStorage.getItem("orderId"));
      try {
        const resp = await vm.$http.get(
          `/orders/alias/${vm.$route.params.aliasid}/${vm.storeId}`
        );
        vm.customer = resp.data.customer;
        vm.customerFullName =
          vm.customer.firstName + " " + vm.customer.lastName;
        vm.order = resp.data;
        if (vm.order.storeLocation) {
          vm.storeLocation = vm.order.storeLocation;
        } else {
          vm.storeLocation = null;
        }
        vm.orderId = vm.order.id;
        vm.notes = vm.order.note;
        vm.loadCards = false;
        return true;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        vm.loadCards = false;
        return false;
      }
    },
    async fetchGarmentCards() {
      const vm = this;
      vm.loadCards = true;
      try {
        await vm.fetchMeasurementSavedData();
        const resp = await vm.$http.get(
          `/garment/details/${this.storeId}/${vm.order.id}`
        );
        vm.garmentCards = resp.data;
        vm.garmentCards.forEach((el) => {
          el.createdBy = el.storeUserPicture;
          // el.customer =
          //   el.order.customer.firstName + " " + el.order.customer.lastName;
          el.garmentType = el.form
            ? el.form.garmentType
              ? el.form.garmentType.name
              : el.form.compositeGarmentType.name
            : el.garmentTypeName;

          if (
            el.form &&
            el.form.manufacturer.displayName &&
            el.form.manufacturer.displayName.length
          ) {
            el.form.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el.form.manufacturer["showName"] = ele.displayName;
              }
            });
          } else if (el.form && el.form.manufacturer) {
            el.form.manufacturer["showName"] = el.form.manufacturer.name;
          }
          if (el.form && !el.form.manufacturer.showName) {
            el.form.manufacturer["showName"] = el.form.manufacturer.name;
          }
          if (el.garmentStatus === "locked" && el.manufacturerDisplayName) {
            el["lockedData"] = this.lockedData;
            el.lockedData.garmentTypeName = el.garmentTypeName;
            el.lockedData.manufacturerDisplayName = el.manufacturerDisplayName;
            el.lockedData.manufacturerName = el.manufacturerName;
          } else if (el.garmentStatus === "locked") {
            el["lockedData"] = this.lockedData;
            el.lockedData.garmentTypeName = el.garmentTypeName;
            el.lockedData.manufacturerName = el.manufacturerName;
          }
        });
        vm.setAvailableMM();
        vm.setGarForMeasurements();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadCards = false;
    },
    async deleteCard(id) {
      if (id) {
        this.loadCards = true;
        await this.fetchGarmentCards();
      }
      this.loadCards = false;
    },
    async addToGarments(items) {
      if (items) {
        this.loadCards = true;
        await this.fetchGarmentCards();
      }
      this.loadCards = false;
    },
    async updateCard() {
      this.loadCards = true;
      await this.fetchGarmentCards();
      this.loadCards = false;
    },
    async updateCards() {
      this.loadCards = true;
      await this.fetchAllDetails();
      this.loadCards = false;
    },
    async fetchAllDetails() {
      this.setLoading(true);
      await this.fetchSelectedFabricSources();
      const shouldContinue = await this.fetchOrders();
      await this.fetchMeasurementSavedData();
      if (shouldContinue) {
        await this.fetchGarmentCards();
      }
      await this.getStoreLocations();
      this.setLoading(false);
    },
    async setAvailableMM() {
      const vm = this;
      vm.hardreload = false;
      let availableMMBookend = [];
      if (!vm.ongoingCustomer && vm.customer) {
        await vm.fetchCustomer({ customerId: vm.customer.id });
      }
      try {
        const resp = await vm.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        if (vm.garmentCards && vm.garmentCards.length) {
          vm.garmentCards.forEach((gCardEl) => {
            if (
              gCardEl.garmentStatus !== "locked" &&
              gCardEl.form.garmentType
            ) {
              resp.data.forEach((ogCustEl) => {
                if (
                  ogCustEl.parentGarmentType !== null &&
                  ogCustEl.manufacturer !== null &&
                  ogCustEl.parentGarmentType.name.toLowerCase() ===
                    gCardEl.form.garmentType.name.toLowerCase() &&
                  ogCustEl.manufacturer.name === gCardEl.form.manufacturer.name
                ) {
                  gCardEl["availableMM"] = ogCustEl;
                } else if (
                  !ogCustEl.parentGarmentType &&
                  !ogCustEl.manufacturer
                ) {
                  availableMMBookend.push(ogCustEl);
                  const uniqueData = availableMMBookend.filter(
                    (elem, index, self) =>
                      self.findIndex((t) => t.id == elem.id) === index
                  );
                  gCardEl["availableMMBookend"] = uniqueData;
                }
              });
            }
            // composite garment
            if (
              gCardEl.garmentStatus !== "locked" &&
              gCardEl.form.compositeGarmentType
            ) {
              gCardEl.form.compositeGarmentType.garmentTypeData.forEach(
                (iterator) => {
                  resp.data.forEach((ogCustEl) => {
                    if (
                      ogCustEl.parentGarmentType &&
                      ogCustEl.manufacturer &&
                      ogCustEl.parentGarmentType.name.toLowerCase() ===
                        iterator.name.toLowerCase() &&
                      ogCustEl.manufacturer.name ===
                        gCardEl.form.manufacturer.name
                    ) {
                      iterator["availableMM"] = ogCustEl;
                    } else if (
                      !ogCustEl.parentGarmentType &&
                      !ogCustEl.manufacturer
                    ) {
                      availableMMBookend.push(ogCustEl);
                      const uniqueData = availableMMBookend.filter(
                        (elem, index, self) =>
                          self.findIndex((t) => t.id == elem.id) === index
                      );
                      iterator["availableMMBookend"] = uniqueData;
                    }
                  });
                }
              );
            }
          });
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      setTimeout(() => {
        vm.hardreload = true;
      }, 100);
    },
    async setGarForMeasurements() {
      if (this.garmentCards && this.garmentCards.length) {
        const res = this.garmentCards
          .filter((el) => el.garmentStatus === "unlocked")
          .reduce((a, c, i, array) => {
            if (c.form && c.form.garmentType) {
              let te = a.findIndex(
                (el) =>
                  el.form.manufacturer.name === c.form.manufacturer.name &&
                  el.form.garmentType.name === c.form.garmentType.name
              );
              if (te >= 0) {
                return a;
              } else {
                let obj = {};
                const { name } = c.form.manufacturer || {};
                obj.value = [name];
                array[i].value = [name];
                (obj.id = c.form.garmentType.id), (obj["action"] = false);
                obj.name = c.form.garmentType.name;
                obj.form = {};
                obj["form"]["garmentType"] = { ...c.form.garmentType };
                obj["form"]["manufacturer"] = { ...c.form.manufacturer };
                obj["form"]["id"] = c.form.id;
                (obj.manufacturer = { ...c.form.manufacturer }),
                  (obj.garmentId = c.id),
                  (obj.garmentType = { ...c.form.garmentType });
                a.push(obj);
                return a;
              }
            } else {
              c.form.compositeGarmentType.garmentTypeData.forEach((element) => {
                let obj = {};
                const { name } = c.form.manufacturer || {};
                (obj.id = element.garmentType
                  ? element.garmentType.id
                  : element.id),
                  (obj["action"] = false);
                obj.value = [name];
                obj.name = element.name;
                element.value = [name];
                obj.form = {};
                obj["form"]["garmentType"] = { ...element };
                obj["form"]["manufacturer"] = { ...c.form.manufacturer };
                obj["form"]["id"] = c.form.id;
                (obj.manufacturer = { ...c.form.manufacturer }),
                  (obj.garmentId = c.id),
                  (obj.garmentType = { ...element });
                a.push(obj);
                return a;
              });
              return a;
            }
          }, []);
        const finalres = res.reduce((a, c) => {
          let te = a.findIndex(
            (el) =>
              el.form.manufacturer.name === c.form.manufacturer.name &&
              el.form.garmentType.name === c.form.garmentType.name
          );
          if (te >= 0) {
            return a;
          } else {
            a.push(c);
            return a;
          }
        }, []);
        return (this.garForMeasurement = finalres);
      } else {
        return (this.garForMeasurement = []);
      }
    },
    async openEMModal(item, emFor, bLinked = false) {
      const vm = this;
      let formIds = [];
      let childfieldsData = [];
      let manuIds = [];
      if (bLinked) {
        item = vm.curSel;
      }
      vm.curSel = _.cloneDeep(item);
      try {
        const resp = await vm.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        if (item.length) {
          let childfieldsData = await vm.$http.get(
            `/forms?storeId=${vm.storeId}`
          );
          childfieldsData.data.forEach((el) => {
            for (let val of item) {
              if (el.garmentType && el.manufacturer && val.form.garmentType) {
                if (
                  el.garmentType.id == val.form.garmentType.id &&
                  val.manufacturer.id == el.manufacturer.id
                ) {
                  formIds.push(el.id);
                  manuIds.push(el.manufacturer.id);
                  val["garmentType"] = { id: el.garmentType.id };
                }
              }
            }
          });
        }
        const payload = {
          storeId: JSON.stringify(this.storeId),
          formIds: formIds,
        };
        childfieldsData = await vm.$http.post("forms/particular", payload);
        childfieldsData.data.forEach((el) => {
          for (const data of item) {
            if (
              el.garmentType.id == data.id &&
              data.manufacturer.id == el.manufacturer.id
            ) {
              data.form = el.garmentType.childFields;
            }
          }
        });
        const mastermeasurement = resp.data;
        if (item && item.length) {
          item.forEach((element) => {
            element.form = element.form
              .filter((el) => el.type === "MEASUREMENT")
              .map((ele) => {
                const item = mastermeasurement.find(
                  (elem) =>
                    elem.gtfs.fieldId === ele.id &&
                    elem.manufacturer.name === element.manufacturer.name
                );
                if (item) {
                  const { inputType } = item.field;
                  if (inputType === "MULTI_SELECT") {
                    ele.selected = vm.setValueMultiselect(item);
                    ele.gtfsId = item.gtfs.id;
                  } else if (inputType === "SINGLE_SELECT") {
                    ele.selected = vm.setValueSingleselect(item);
                    ele.gtfsId = item.gtfs.id;
                  } else {
                    ele.selected = item.gtfs.value;
                    ele.gtfsId = item.gtfs.id;
                  }
                  ele.isReadonlyField = item.gtfs.isReadonlyField;
                }
                return ele;
              });
          });
          vm.childFields = item.filter((el) => el); // removes any empty value
          mBookendTop.forEach((el) => {
            el.form.map((mapel) => {
              const { type, inputType, name } = mapel;
              const item = mastermeasurement.find(
                (elem) =>
                  elem.field.type === type &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
                mapel["gtfsId"] = item.gtfs.id;
                mapel["fieldId"] = item.field.id;
                mapel["garmentType"] = item.garmentType;
              } else {
                mapel.selected = "";
              }
              return mapel;
            });
          });
          mBookendBottom.forEach((el) => {
            el.form.map((mapel) => {
              const { type, inputType, name } = mapel;
              const item = mastermeasurement.find(
                (elem) =>
                  elem.field.type === type &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
                mapel["gtfsId"] = item.gtfs.id;
                mapel["fieldId"] = item.field.id;
                mapel["garmentType"] = item.garmentType;
              } else {
                mapel.selected = "";
              }
              return mapel;
            });
          });
          vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
          manuIds = [...new Set(manuIds)];
          await vm.fetchMeasurementTemplatesByManuIds(manuIds);
          if (!bLinked) {
            vm.$refs.addMeasurementsModal.open();
          }
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchMeasurementTemplatesByManuIds(manuIds) {
      const vm = this;
      if (!manuIds.length) {
        return;
      }
      try {
        const resp = await this.$http.get(
          `/measurement-template/details/${vm.storeId}?manuIds=${manuIds.join(
            ","
          )}`
        );
        vm.measurementTemplates = convertMeasurementTemplates(resp.data);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    closeEMModal() {
      const vm = this;
      vm.$refs.addMeasurementsModal.close();
    },
    async handleUpdateOngoingCustomer() {
      const customerId = this.ongoingCustomer.id;
      await this.fetchCustomer({ customerId });
      await this.fetchGarmentType();
      this.setAvailableMM();
      this.setGarForMeasurements();
    },
    softreset() {
      const customerId = this.ongoingCustomer.id;
      this.fetchCustomer({ customerId });
    },
    async handleReviewed() {
      this.setLoading(true);
      const customerId = this.ongoingCustomer.id;
      await this.fetchCustomer({ customerId });
      await this.fetchGarmentType();
      // await this.fetchOrders();
      await this.fetchGarmentCards();
      this.setLoading(false);
      this.setAvailableMM();
      this.setGarForMeasurements();
    },
    async saveIndividual(item) {
      const vm = this;
      const formEl = item.val;
      const itemEl = item.res;
      vm.linearLoading++;
      let payload = [];
      const garmentTypeId = itemEl.garmentType ? itemEl.garmentType.id : null;
      const manufactureId = itemEl.manufacturer ? itemEl.manufacturer.id : null;
      const gtfsId = formEl.gtfsId ? formEl.gtfsId : null;
      const customerId = this.ongoingCustomer.id;
      const typeOF = typeof formEl.selected;
      let obj = { isReadonlyField: formEl.isReadonlyField };
      if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (Object.keys(obj).length) {
        const pair = {
          customerId: customerId,
          manufactureId: manufactureId ? manufactureId : null,
          garmentTypeId: garmentTypeId ? garmentTypeId : null,
          gtfsId: gtfsId ? gtfsId : null,
        };
        payload.push({ ...pair, ...obj });
      }
      if (payload && payload.length) {
        const param = {
          customerId: payload[0].customerId,
          update: [],
          create: [],
        };
        if (payload[0].gtfsId) {
          param.update[0] = {
            gtfsId: payload[0].gtfsId,
            value: payload[0].value,
          };
        } else {
          param.create[0] = {
            manufactureId: payload[0].manufactureId,
            garmentTypeId: payload[0].garmentTypeId,
            fieldId: payload[0].fieldId,
            value: payload[0].value,
          };
        }
        try {
          const resp = await vm.$http.post("measurement/master/solo", param);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
      }
      if (vm.linearLoading > 0) {
        vm.linearLoading--;
      }
    },
    async editMasterMeasurements(item, bSave = false) {
      const vm = this;
      if (!bSave) {
        vm.loadingEMModal = true;
      }
      let payload = [];
      for (const itemEl of item) {
        const garmentTypeId = itemEl.garmentType ? itemEl.garmentType.id : null;
        const manufactureId = itemEl.manufacturer
          ? itemEl.manufacturer.id
          : null;
        const customerId = this.ongoingCustomer.id;
        for (const formEl of itemEl.form) {
          const typeOF = typeof formEl.selected;
          let obj = {};
          if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
            if (formEl.inputType === "MULTI_SELECT") {
              let selectedItem = formEl.selected;
              if (formEl.gtfsId) {
                obj["gtfsId"] = formEl.gtfsId;
              }
              obj["fieldId"] = formEl.id;
              obj["value"] = selectedItem.toString();
            } else {
              if (formEl.gtfsId) {
                obj["gtfsId"] = formEl.gtfsId;
              }
              obj["fieldId"] = formEl.id;
              obj["value"] = formEl.selected.toString();
            }
          } else if (typeOF !== "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF !== "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["value"] = "";
            obj["fieldId"] = formEl.id;
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["value"] = "";
            obj["fieldId"] = formEl.id;
          }
          if (
            formEl.inputType === "SINGLE_SELECT" &&
            (formEl.selected || formEl.selected === 0)
          ) {
            obj.value = formEl.options[formEl.selected].mfCode
              ? `${formEl.options[formEl.selected].value}->${
                  formEl.options[formEl.selected].mfCode
                }`
              : formEl.options[formEl.selected].value.toString();
          } else if (
            formEl.inputType === "MULTI_SELECT" &&
            formEl.selected &&
            formEl.selected.length
          ) {
            let value;
            let selectedItem = [];
            for (let i of formEl.selected) {
              if (formEl.options[i] && formEl.options[i].mfCode) {
                value = `${formEl.options[i].value}->${formEl.options[i].mfCode}`;
              } else {
                value = formEl.options[i] ? formEl.options[i].value : "";
              }
              selectedItem.push(value);
            }
            obj["value"] = selectedItem.toString();
          }
          if (Object.keys(obj).length) {
            const pair = {
              customerId: customerId,
              manufactureId: manufactureId,
              garmentTypeId: garmentTypeId,
            };
            payload.push({ ...pair, ...obj });
          }
        }
      }
      if (payload && payload.length) {
        const param = {
          status: "AVAILABLE",
          customerId: payload[0].customerId,
          update: [],
          create: [],
        };
        param.create = payload.filter(
          (el) => el.gtfsId == null && el.gtfsId == undefined
        );
        param.update = payload.filter((el) => el.gtfsId || el.gtfsId === "");
        try {
          const resp = await vm.$http.post("measurement/master", param);
          if (!bSave) {
            const obj = {
              message: "Measurements updated",
              color: "info",
            };
            vm.$root.openSnackbar(obj);
            vm.handleUpdateOngoingCustomer();
            vm.loadingEMModal = false;
            vm.closeEMModal();
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          vm.loadingEMModal = false;
        }
      } else {
        const obj = {
          message: "Form is empty",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.handleUpdateOngoingCustomer();
        vm.loadingEMModal = false;
        vm.closeEMModal();
      }
      this.loadCards = true;
      await this.fetchGarmentCards();
      this.loadCards = false;
    },
    async removeItem() {
      const vm = this;
      this.setLoading(true);
      // const orderId = parseInt(localStorage.getItem("orderId"));
      try {
        const resp = await vm.$http.delete(
          `/orders/alias/${vm.$route.params.aliasid}/${vm.storeId}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.$router.push(`/customers/${vm.customer.id}?tab=orders`);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      } finally {
        this.setLoading(false);
      }
    },
    async openSOModal() {
      this.loadingsubmitOrderModal = true;
      await this.fetchSubmitOrderModalData();
      this.loadingsubmitOrderModal = false;
      this.$refs.submitOrderModal.open();
    },
    async fetchSubmitOrderModalData() {
      const vm = this;
      vm.submitOrderData = [];
      try {
        const resp = await vm.$http.get(
          `/garment/details/${this.storeId}/${vm.order.id}`
        );
        resp.data.forEach((el) => {
          let obj = {};
          if (el.form) {
            obj["garmentTypeName"] = el.form.garmentType
              ? el.form.garmentType.name
              : el.form.compositeGarmentType.name;
          } else {
            obj["garmentTypeName"] = el.garmentTypeName;
          }
          if (el.form) {
            obj["manufacturer"] = el.form.manufacturer;
          } else {
            obj["manufacturer"] = {
              name: el.manufacturerName,
              id: el.manufacturerId,
              showDisplayName: el.manufacturerDisplayName,
            };
          }
          obj["id"] = el.id;
          obj["garmentNumber"] = el.garmentNumber;
          obj["fabric_source"] = el.fabric_source;
          obj["fabric_source_id"] = el.fabric_source_id;
          obj["fabric_number"] = el.fabric_number;
          obj["fabric_length"] = el.fabric_length;

          obj["fabric_source2"] = el.fabric_source2;
          obj["fabric_source_id2"] = el.fabric_source_id2;
          obj["fabric_number2"] = el.fabric_number2;
          obj["fabric_length2"] = el.fabric_length;

          obj["garmentImage"] = el.garmentImage;
          obj["garmentStatus"] = el.garmentStatus;
          obj["needBy"] = el.expected_by;
          obj["priority"] = el.priority;
          obj["action"] = false;
          obj["action_po"] = false;
          obj["submittedDate"] = el.submittedDate;

          obj["is_stock_1"] = this.fabricSources.some(
            (fs) => fs.isStockFabric && fs.id == el.fabric_source_id
          );
          obj["is_stock_2"] = this.fabricSources.some(
            (fs) => fs.isStockFabric && fs.id == el.fabric_source_id2
          );
          this.submitOrderData.push(obj);
        });
        this.submitOrderData.forEach((el) => {
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el.manufacturer["showDisplayName"] = ele.displayName
                  ? ele.displayName
                  : null;
              }
            });
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async saveNotes(e) {
      if (e.relatedTarget) {
        const toolbar = this.$refs.tipTap.$el.querySelector(
          ".v-toolbar__content>div"
        );
        if (toolbar == e.relatedTarget.parentElement) {
          return;
        }
      }
      const vm = this;
      vm.isFocused = false;
      if (vm.notes && vm.notes === "<p></p>") {
        vm.notes = null;
      }
      const payload = {
        orderId: vm.order.id,
        note: vm.notes,
      };
      try {
        // if (this.notesChange) {
        const resp = await vm.$http.post("/orders/note", payload);
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        // }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchSelectedFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select/${this.storeId}`
        );
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchMeasurementSavedData() {
      try {
        const resp = await this.$http.get(
          `/measurement/master/get-measurement-saved/${this.customer.id}`
        );
        this.measurementSavedData = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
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
    changeStoreLocation() {
      this.$refs.storeLocationModal.open(this.storeLocation, this.order.id);
    },
    updateStoreLocation(storeLocation) {
      this.order.storeLocation = storeLocation;
      this.storeLocation = storeLocation;
    },
    // callMultipleLock(ids) {
    //   this.lockMultipleIds = ids;
    // },
  },
  filters,
};
</script>

<style scoped lang="scss">
.v-list.list-table::v-deep {
  .v-list-item {
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    padding-left: 0;
    padding-right: 0;
  }
}
.hover-div {
  &:hover {
    background: $hover-row-background-color;
  }
}
.tiptap-vuetify-editor::v-deep {
  header {
    padding-top: 2px;
    padding-bottom: 2px;
  }

  .v-toolbar__content button i {
    font-size: 21px;
  }

  .ProseMirror {
    min-height: 100% !important; //90
    margin: 6px 12px 42px !important;
  }
}

.notes-text {
  cursor: pointer;
  height: 100% !important;
  max-height: inherit;
}

.sm-progress::v-deep {
  padding: 0px !important;
  min-width: 40px !important;
}

.md-progress::v-deep {
  @media screen and (max-width: 960px) {
    padding: 0px !important;
    min-width: 40px !important;

    span.prog-text {
      display: none;
    }

    i {
      margin-left: inherit !important;
      margin-right: inherit !important;
    }
  }
}

// .v-card__subtitle::v-deep a.customer-name {
//   color: rgba(0, 0, 0, 0.6);
//   text-decoration: none;
//   &:hover {
//     text-decoration: underline;
//   }
// }
.sortable-drag,
.sortable-chosen {
  opacity: 1 !important;
  // background: #f9f9f9 !important;
  z-index: 999;

  > .v-card {
    -webkit-box-shadow: 0px 8px 20px -1px rgba(0, 0, 0, 0.3);
    box-shadow: 0px 8px 20px -1px rgba(0, 0, 0, 0.3) !important;
    // border: 1px solid var(--v-primary-base);
  }
}

.ghost-bg {
  display: none;
}

.sortable-ghost {
  box-shadow: 0 !important;
  border-bottom: none !important;

  > .v-card {
    display: none !important;
  }

  > .ghost-bg {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 260px;
    border-radius: $border-radius-root;
    padding: 12px;
  }
}

.empty-card {
  height: 260px;
  border: 2px dashed rgba(0, 0, 0, 0.107);
  stroke-dashoffset: 2px;
  border-radius: 6px;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.014);
  transition: all 0.2s ease;

  // .v-icon {
  // color: rgba(0,0,0,.014);
  //   transition: all 0.3s ease;
  // }
  // div {
  //   color: #999;
  // }

  &:hover {
    // border-color: hsla(0, 0%, 0%, 0.2);
    background: rgba(0, 0, 0, 0.04);

    // .v-icon {
    //   color: rgba(0,0,0,.1);
    // }
    // div {
    //   color: #888;
    // }
  }

  // &:hover i {
  //   transform: scale(1.2);
  // }
}
</style>
