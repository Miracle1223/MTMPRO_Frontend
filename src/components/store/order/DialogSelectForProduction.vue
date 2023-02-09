<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="650"
    scrollable
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card>
      <v-card-title class="title justify-space-between"
        >Select Garments for Production
        <v-btn icon @click="cancel" small class="ml-3 grey lighten-4">
          <v-icon size="22">mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <!-- Errors -->
      <div>
        <v-card-text class="py-0 my-0 mb-2" v-if="hasError">
          <div class="rounded pt-3 pb-0 px-5 d-flex notice-alert">
            <div>
              <v-icon size="17" class="mr-3">mdi-alert-circle</v-icon>
            </div>
            <div>
              <p
                v-if="
                  !companyMails ||
                  submitOrderData.some(
                    (item) =>
                      !availableManufMails.includes(item.manufacturer.name)
                  )
                "
              >
                Email recipient(s) for garment orders need to be added in
                Manufacturer settings.
              </p>
              <p v-if="isPOEnabled && !storeReplyEmail">Missing reply email</p>
              <p
                v-if="
                  isPOEnabled &&
                  !submitOrderData.every((item) =>
                    hasShippingInfo(item.manufacturer.id)
                  )
                "
              >
                Shipping information for the manufacturer needs to be added in
                the Fabric Order settings.
                <!-- Add shipping information -->
              </p>
              <p
                v-if="
                  isPOEnabled &&
                  !submitOrderData.every((item) => hasFabricInfo(item))
                "
              >
                Missing fabric information. <b>Fabric Source</b>,
                <b>Fabric #</b>, and <b>Quantity</b> are required.
              </p>
              <p v-if="!companyMails">
                To enable this feature, an administrator must enter a return
                email address for submitted orders.
              </p>
            </div>
          </div>
        </v-card-text>
      </div>
      <!-- End Errors -->

      <v-card-text class="scrollable pt-0 px-7 custom-scroll">
        <div
          class="w-100 d-flex justify-end pr-1 align-end"
          style="margin-bottom: -18px"
        >
          <div
            style="
              max-width: 64px;
              margin-right: 6px;
              font-size: 0.8rem;
              line-height: 1.1rem;
              text-align: center;
              color: #333;
              margin-bottom: -6px;
            "
          >
            Submit Garment
          </div>
          <div
            v-if="isPOEnabled"
            style="
              max-width: 64px;
              font-size: 0.8rem;
              line-height: 1.1rem;
              text-align: center;
              color: #333;
              margin-bottom: -6px;
            "
          >
            Order Fabric
          </div>
        </div>
        <v-data-table
          hide-default-header
          :mobile-breakpoint="200"
          class="action-icon"
          :headers="headers"
          :items="submitOrderData"
          :sort-desc="[false, false]"
          :sort-by="['manufacturer.name', 'garmentTypeName']"
          multi-sort
          :loading="false"
          no-data-text="There are no garments on this order. To get started, click 'Add Garments' on your order."
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          @click:row="(item) => selectItemBoth(item, 'Table')"
        >
          <!-- Table Headers -->
          <template v-slot:[`group.header`]="{ group, items }">
            <td colspan="7">
              <v-card-subtitle
                class="pa-0 pl-1 caps d-flex justify-space-between"
              >
                <div style="position: relative; bottom: -16px">
                  <span v-if="items[0].manufacturer.showDisplayName">{{
                    items[0].manufacturer.showDisplayName
                  }}</span>
                  <span v-else>{{ group }}</span>
                </div>

                <!-- Check All Checkboxes -->
                <div
                  class="d-flex align-center justify-space-between"
                  style="position: relative; bottom: -16px"
                >
                  <div style="width: 68px">
                    <v-checkbox
                      v-model="headerCheckbox"
                      color="grey darken-3"
                      :value="group"
                      hide-details
                      :ripple="false"
                      :on-icon="'mdi-checkbox-multiple-marked'"
                      :off-icon="'mdi-checkbox-multiple-blank-outline'"
                      :disabled="
                        !companyMails || !availableManufMails.includes(group)
                      "
                    ></v-checkbox>
                  </div>
                  <template v-if="isPOEnabled">
                    <div style="width: 42px">
                      <v-checkbox
                        v-model="headerCheckboxPO"
                        color="grey darken-3"
                        :value="group"
                        hide-details
                        :ripple="false"
                        :on-icon="'mdi-checkbox-multiple-marked'"
                        :off-icon="'mdi-checkbox-multiple-blank-outline'"
                        :disabled="
                          !companyMails ||
                          !availableManufMails.includes(group) ||
                          items.every((item) => !hasEmails(item)) ||
                          items.every(
                            (item) => !hasShippingInfo(item.manufacturer.id)
                          ) ||
                          items.every((item) => !hasFabricInfo(item)) ||
                          !storeReplyEmail
                        "
                      ></v-checkbox>
                    </div>
                  </template>
                </div>
              </v-card-subtitle>
            </td>
          </template>
          <!-- Fabric Image -->
          <template v-slot:[`item.fabricImage`]="{ item }">
            <td>
              <v-avatar
                tile
                size="50"
                color="grey"
                class="pr-1 swatch"
                style="margin: 1px 0"
              >
                <img
                  v-if="!item.garmentImage"
                  src="../../../assets/imgs/fabric_bg.png"
                  class="img_placeholder"
                />
                <img v-else :src="Image(item.garmentImage)" />
                <v-icon size="24" class="no-image" v-if="!item.garmentImage"
                  >mdi-image-remove</v-icon
                ></v-avatar
              >
            </td>
          </template>

          <template v-slot:[`item.garmentNumber`]="{ item }">
            <span>{{ item.garmentNumber }}</span>
          </template>

          <!-- Fabrics Info -->
          <template v-slot:[`item.fabricDetails`]="{ item }">
            <div class="d-flex flex-column">
              <div>
                <span> {{ item.fabric_source }}</span>
                <span v-if="item.fabric_number" class="ml-1"
                  >#{{ item.fabric_number }}</span
                ><span>{{ item.fabric_quantity }}</span>
              </div>
              <div v-if="item.fabric_source2">
                <span> {{ item.fabric_source2 }}</span>
                <span v-if="item.fabric_number2" class="ml-1"
                  >#{{ item.fabric_number2 }}</span
                >
              </div>
            </div>
          </template>

          <!-- Check Boxes -->
          <template v-slot:[`item.action`]="{ item }">
            <div class="d-flex align-center justify-end">
              <div class="d-flex" style="margin-right: 20px">
                <v-icon
                  color="error"
                  size="20"
                  style="margin-right: 28px"
                  v-if="
                    !companyMails ||
                    !availableManufMails.includes(item.manufacturer.name)
                  "
                >
                  mdi-alert-circle
                </v-icon>
                <v-simple-checkbox
                  v-model="item.action"
                  style="margin-right: 16px"
                  color="grey darken-3"
                  value
                  hide-details
                  :ripple="false"
                  @click="selectItem(item, 'Checkbox')"
                  v-else
                ></v-simple-checkbox>
              </div>
              <div class="d-flex" style="margin-right: 2px" v-if="isPOEnabled">
                <div
                  v-if="isInStock(item)"
                  style="margin: 0 4px 0 -10px"
                  class="font-italic grey--text grey--darken-1"
                >
                  In-Stock
                </div>
                <div v-else-if="!hasShippingInfo(item.manufacturer.id)">
                  <v-icon color="error" size="20" style="margin-right: 20px"
                    >mdi-alert-circle</v-icon
                  >
                </div>
                <div v-else>
                  <v-tooltip bottom nudge-top="10" v-if="!hasEmails(item)">
                    <template v-slot:activator="{ on: onTooltip }">
                      <v-simple-checkbox
                        v-model="item.action_po"
                        color="grey darken-3"
                        value
                        hide-details
                        :ripple="false"
                        @click.prevent="selectItemPO(item, 'Checkbox')"
                        v-on="{ ...onTooltip }"
                        :disabled="true"
                        style="margin-right: 8px"
                      ></v-simple-checkbox>
                    </template>
                    <span>Missing Fabric Source Email</span>
                  </v-tooltip>
                  <v-simple-checkbox
                    style="margin-right: 8px"
                    v-model="item.action_po"
                    color="grey darken-3"
                    value
                    hide-details
                    :ripple="false"
                    @click.prevent="selectItemPO(item, 'Checkbox')"
                    :disabled="
                      !companyMails ||
                      !availableManufMails.includes(item.manufacturer.name) ||
                      !hasShippingInfo(item.manufacturer.id) ||
                      !storeReplyEmail ||
                      !hasFabricInfo(item)
                    "
                    v-else
                  ></v-simple-checkbox>
                </div>
              </div>
            </div>
          </template>
        </v-data-table>
      </v-card-text>
      <!-- <v-divider></v-divider> -->
      <!-- Lower Section -->
      <!-- <v-sheet class="px-6 pt-5 pb-5">
        <v-checkbox
          class="confirm-checkbox"
          hide-details
          :disabled="!selectedCount && !selectedCountPO"
          v-model="toggleBtn"
          color="success"
          label="The selected garments are ready for production"
        ></v-checkbox>
      </v-sheet> -->
      <v-card-actions class="pt-5 pb-7">
        <v-spacer></v-spacer>
        <v-btn
          class="px-3 submit-button"
          :class="$vuetify.breakpoint.xsOnly ? 'mobile' : ''"
          color="success"
          @click="continueSending()"
          :disabled="!selectedCount && !selectedCountPO"
          block
          large
          depressed
          style="transition: all 0.5s ease"
        >
          <div
            :class="
              $vuetify.breakpoint.xsOnly
                ? 'd-flex flex-column'
                : 'd-flex flex-row'
            "
          >
            <!-- :disabled="disableBtn" -->
            <div
              class="d-flex align-center"
              :class="$vuetify.breakpoint.xsOnly ? 'justify-center' : ''"
            >
              Submit garments for production
              <span class="item-count d-flex">{{ selectedCount }}</span>
            </div>

            <template v-if="isPOEnabled">
              <div
                class="d-flex align-center"
                :class="$vuetify.breakpoint.xsOnly ? 'justify-center py-1' : ''"
              >
                <v-icon class="px-5" size="17">mdi-plus</v-icon>
              </div>

              <div
                class="d-flex align-center"
                :class="$vuetify.breakpoint.xsOnly ? 'x justify-center' : ''"
              >
                Add fabrics to fabric orders
                <span class="item-count d-flex">{{ selectedCountPO }}</span>
              </div>
            </template>
          </div>
        </v-btn>
      </v-card-actions>
    </v-card>
    <order-confirmation-modal ref="orderConfirmation" />
  </v-dialog>
</template>

<script>
import OrderConfirmationModal from "./DialogOrderConfirmation.vue";
import { mapGetters } from "vuex";
import { filters, isNotNullish } from "@/utils/utils";

export default {
  components: { OrderConfirmationModal },
  props: {
    activator: String,
    orderId: Number,
    submitOrderData: {
      type: Array,
      default: () => [],
    },
    customer: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      isOpen: false,
      isLoading: false,
      disableBtn: true,
      headers: [
        {
          text: "",
          value: "fabricImage",
          sortable: false,
        },
        {
          text: "",
          value: "garmentTypeName",
          sortable: false,
        },
        {
          text: "",
          value: "garmentNumber",
          sortable: false,
        },
        {
          text: "",
          value: "fabricDetails",
          sortable: false,
        },
        // {
        //   text: "",
        //   value: "fabric_source",
        //   sortable: false,
        //   align: " d-none d-sm-table-cell",
        // },
        // {
        //   text: "",
        //   value: "fabric_number",
        //   sortable: false,
        //   align: " d-none d-sm-table-cell",
        // },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
        },
      ],
      headerCheckbox: [],
      headerCheckboxPO: [],
      toggleBtn: false,
      booleanForHeaderWatch: true,
      booleanForHeaderPOWatch: true,
      companyMails: null,
      manufMails: null,
      carbonType: null,
      storeName: localStorage.getItem("storeName") || "",
      availableManufMails: [],
      availableManufIds: [],
      fabricSourceEmails: [],
      shippingAddresses: [],
    };
  },
  methods: {
    async open() {
      await this.getEmails();
      await this.fetchSelectedFabricSourceEmails();
      await this.fetchShippingAddresses(
        this.submitOrderData.map((item) => item.manufacturer.id)
      );
      this.isOpen = true;
      this.headerCheckbox = [];
      this.headerCheckboxPO = [];
      this.booleanForHeaderWatch = true;
      this.booleanForHeaderPOWatch = true;
      this.toggleBtn = false;
    },
    cancel() {
      this.isOpen = false;
    },
    Image(val) {
      let img = require("../../../assets/imgs/fabric_bg.png");
      if (val) {
        img = val;
      }
      return img;
    },
    selectItemBoth(param, call) {
      this.selectItem(param, call);
      this.selectItemPO(param, call);
    },
    selectItem(param, call) {
      if (
        this.companyMails &&
        this.availableManufMails.includes(param.manufacturer.name)
      ) {
        if (call === "Table") {
          this.submitOrderData.forEach((el) => {
            if (el.id === param.id) {
              el.action = !param.action;
              this.checkHeaderBox(el);
            }
          });
        } else {
          this.checkHeaderBox(param);
        }
      }
    },
    selectItemPO(param, call) {
      if (
        this.companyMails &&
        this.availableManufMails.includes(param.manufacturer.name)
      ) {
        if (call === "Table") {
          this.submitOrderData.forEach((el) => {
            if (el.id === param.id) {
              if (param.action_po == false && !this.getPOEnabled(el)) {
                return;
              }
              el.action_po = !param.action_po;
              this.checkHeaderBoxPO(el);
            }
          });
        } else {
          this.checkHeaderBoxPO(param);
        }
      }
    },
    async continueSending() {
      try {
        if (this.selectedCountPO) {
          await this.sendToFabricPO();
          this.cancel();
        }
        if (!this.selectedCount) {
          return;
        }
        this.$refs.orderConfirmation.open();
        this.cancel();
        const filteredArray = this.submitOrderData.filter((el) => el.action);
        let garments = [];
        let toEmails = [];
        let lockGarmentIds = [];
        filteredArray.forEach((el) => {
          let obj = {};
          obj["garmentId"] = el.id ? el.id : "--";
          obj["garmentName"] = el.garmentTypeName ? el.garmentTypeName : "--";
          obj["priority"] = el.priority ? el.priority : "--";
          obj["needBy"] = el.needBy ? filters.twoformatyear(el.needBy) : "--";
          obj["garmentNumber"] = el.garmentNumber ? el.garmentNumber : "--";
          obj["fabricSource"] = el.fabric_source ? el.fabric_source : "--";
          obj["fabricNumber"] = el.fabric_number ? el.fabric_number : "--";
          obj["fabricQty"] = el.fabric_quantity ? el.fabric_quantity : "--";
          obj["manufacturerID"] = el.manufacturer.id
            ? el.manufacturer.id
            : "--";
          // send only unlocked garment to lock
          if (el.garmentStatus !== "locked") {
            lockGarmentIds.push(obj.garmentId);
          }
          garments.push(obj);
          const hasPortal =
            el.manufacturer.portals && el.manufacturer.portals.length;
          if (hasPortal && el.submittedDate) {
            return;
          }
          const getEmail = this.manufMails.filter(
            (ele) => ele.manu.id === el.manufacturer.id
          );
          if (getEmail && getEmail.length) {
            getEmail.forEach((mail) => {
              if (
                !toEmails.find(
                  (element) =>
                    element.manufId === mail.manu.id &&
                    element.email === mail.email
                )
              ) {
                toEmails.push({
                  email: mail.email,
                  manufId: mail.manu.id,
                  carbonType: mail.carbonType,
                  hasPortal,
                });
              }
            });
          }
        });
        const customerName =
          this.customer.firstName + " " + this.customer.lastName;
        const currentDate = new Date().toISOString().substr(0, 10);

        try {
          if (lockGarmentIds.length) {
            await this.$http.post(`garment/lock-multiple`, {
              custId: this.customer.id,
              storeId: this.storeId,
              garments: lockGarmentIds,
              createdBy: this.$auth.user.picture,
            });
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          this.$root.openSnackbar(obj);
        }

        const uniqueManu = [...new Set(toEmails.map((item) => item.manufId))]; // [ 'A', 'B']

        for (const data of uniqueManu) {
          const isPortalManufacturer = toEmails.some(
            (el) => el.manufId == data && el.hasPortal
          );
          let filteredGarments = [];
          garments.forEach((garment) => {
            if (garment.manufacturerID === data) {
              filteredGarments.push(garment);
            }
          });
          let filteredToEmails = [];
          let filteredOnlyEmails = [];
          toEmails.forEach((mail) => {
            if (mail.manufId === data) {
              filteredToEmails.push(mail);
              filteredOnlyEmails.push(mail.email);
            }
          });

          const checkBCC = (obj) => obj.carbonType === "bcc";

          if (filteredToEmails.some(checkBCC)) this.carbonType = "bcc";
          else this.carbonType = "cc";

          let hasMeasurements = false;
          if (filteredGarments.length) {
            const garmentId =
              filteredGarments[filteredGarments.length - 1].garmentId;
            const resp1 = await this.$http.get(
              `garment/check-image-pdf-data/${this.storeId}/${garmentId}`
            );
            hasMeasurements = resp1.data;
          }

          const payload = {
            location: window.location.origin,
            to: filteredOnlyEmails,
            carbonType: this.carbonType,
            adminEmail: this.companyMails ? this.companyMails.email : "--",
            storeId: this.storeId,
            storeName: this.storeName,
            customerName: customerName,
            date: filters.filteredDate(currentDate),
            garments: filteredGarments, //,
            hasMeasurements,
            clothier:
              this.$auth.user["https://api.mtmpro.com/firstName"] +
              " " +
              this.$auth.user["https://api.mtmpro.com/lastName"],
            //token: "Bearer " + this.$auth.accessToken,
            //apiUrl: `${process.env.VUE_APP_BASE_API_URL}`
          };
          const headers = {
            "Content-Type": "application/json",
            Authorization: "Bearer " + this.$auth.accessToken,
          };
          try {
            this.updateGarmentStatus(garments);

            if (!isPortalManufacturer) {
              await this.$http.post(
                `${process.env.VUE_APP_PDF_GEN_BASE_URL}/email-garment-orders`,
                payload,
                { headers: headers }
              );
            }
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: "error",
            };
            this.$root.openSnackbar(obj);
          }
        }
      } catch (error) {
        console.log(error);
      }
    },
    checkHeaderBox(param) {
      this.booleanForHeaderWatch = false;
      if (param.action) {
        const filteredArray = this.submitOrderData.filter(
          (el) => param.manufacturer.id === el.manufacturer.id && !el.action
        );
        if (!filteredArray.length) {
          this.headerCheckbox.push(param.manufacturer.name);
        }
      } else {
        const filteredArray = this.headerCheckbox.filter(
          (el) => param.manufacturer.name === el
        );
        if (filteredArray.length) {
          const resultArray = this.headerCheckbox.filter(
            (el) => param.manufacturer.name !== el
          );
          this.headerCheckbox = resultArray;
        }
      }
      setTimeout(() => {
        this.booleanForHeaderWatch = true;
      }, 1000);
    },
    checkHeaderBoxPO(param) {
      this.booleanForHeaderPOWatch = false;
      if (param.action_po) {
        const filteredArray = this.submitOrderData.filter(
          (el) => param.manufacturer.id === el.manufacturer.id && !el.action_po
        );
        if (!filteredArray.length) {
          this.headerCheckboxPO.push(param.manufacturer.name);
        }
      } else {
        const filteredArray = this.headerCheckboxPO.filter(
          (el) => param.manufacturer.name === el
        );
        if (filteredArray.length) {
          const resultArray = this.headerCheckboxPO.filter(
            (el) => param.manufacturer.name !== el
          );
          this.headerCheckboxPO = resultArray;
        }
      }
      setTimeout(() => {
        this.booleanForHeaderPOWatch = true;
      }, 1000);
    },
    async getEmails() {
      try {
        const resp = await this.$http.get(`/stores/email/${this.storeId}`);
        const respo = await this.$http.get(
          `/manufacturers/email/${this.storeId}`
        );

        this.companyMails = resp.data.length ? resp.data[0] : null;
        this.manufMails = respo.data.emails;
        if (!this.storeName) {
          this.storeName = respo.data.storeData[0].name;
        }
        this.manufMails.forEach((el) => {
          if (!this.availableManufMails.includes(el.manu.name)) {
            this.availableManufMails.push(el.manu.name);
          }
          if (!this.availableManufIds.includes(el.manu.id)) {
            this.availableManufIds.push(el.manu.id);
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
    async updateGarmentStatus(param) {
      let idArray = [];
      param.forEach((el) => {
        idArray.push(el.garmentId);
      });
      try {
        const payload = {
          productionStatus: "Submitted",
          submittedUser: this.$auth.user.sub,
          submittedDate: new Date(),
          ids: idArray,
        };
        await this.$http.post("/garment/prodStatus", payload);
        this.$emit("updateCard");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async sendToFabricPO() {
      try {
        this.isLoading = true;
        const filteredArray = this.submitOrderData
          .filter((el) => el.action_po)
          .map((el) => {
            const obj = {
              garmentId: el.id,
              manuId: el.manufacturer.id,
            };
            return obj;
          });
        const payload = {
          storeId: this.storeId,
          poList: filteredArray,
        };
        const resp = await this.$http.post("/fabric-po/create", payload);

        if (resp.data) {
          const { message, purchasedFabrics } = resp.data;
          const msgs = [];
          purchasedFabrics.forEach((pf) => {
            const garment = this.submitOrderData.find(
              (garment) => garment.id == pf.garmentId
            );

            if (garment) {
              msgs.push(
                garment.fabric_source +
                  " " +
                  garment.fabric_number +
                  " was already sent in PO #" +
                  pf.fabricPO.aliasId +
                  " on " +
                  filters.twoformatyear1(new Date(pf.fabricPO.createdDate))
              );
            }
          });

          msgs.forEach((msg) => {
            const obj = {
              message: msg,
              color: "error",
            };
            this.$root.openSnackbar(obj);
          });
        }
        this.isLoading = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchSelectedFabricSourceEmails() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/email/${this.storeId}`
        );

        this.fabricSourceEmails = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    hasEmails(item) {
      let hasEmail1 = this.fabricSourceEmails.some((sourceEmail) => {
        return (
          sourceEmail.fs2storeSelected.fabricSource.id == item.fabric_source_id
        );
      });
      let hasEmail2 = this.fabricSourceEmails.some((sourceEmail) => {
        return (
          sourceEmail.fs2storeSelected.fabricSource.id == item.fabric_source_id2
        );
      });

      // in case of one fabric
      if (!item.fabric_source_id2) {
        if (item.is_stock_1) {
          return true;
        }
        return hasEmail1;
      }

      if (item.is_stock_1 && item.is_stock_2) {
        return false;
      }
      if (!item.is_stock_1 && !hasEmail1) {
        return false;
      }
      if (!item.is_stock_2 && !hasEmail2) {
        return false;
      }
      return true;
    },
    async fetchShippingAddresses(manuIds) {
      try {
        const resp = await this.$http.post(
          `/manufacturers/shipping-address?storeId=${this.storeId}`,
          {
            manuIds,
          }
        );
        this.shippingAddresses = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    hasShippingInfo(manuId) {
      return this.shippingAddresses.some((shipping) => {
        return shipping.manu.id == manuId && !!shipping.shippingAddress;
      });
    },
    hasFabricInfo(item) {
      let firstFabric =
        isNotNullish(item.fabric_source_id) &&
        !!item.fabric_number &&
        (isNotNullish(item.fabric_length) || item.is_stock_1);
      let secondFabric =
        isNotNullish(item.fabric_source_id2) &&
        !!item.fabric_number2 &&
        (isNotNullish(item.fabric_length2) || item.is_stock_2);

      if (item.fabric_source_id2) {
        return firstFabric && secondFabric;
      } else {
        return firstFabric;
      }
    },
    getPOEnabled(item) {
      if (!this.hasShippingInfo(item.manufacturer.id)) {
        return false;
      }

      if (!this.hasEmails(item)) {
        return false;
      }

      if (
        !this.companyMails ||
        !this.availableManufMails.includes(item.manufacturer.name) ||
        !this.hasShippingInfo(item.manufacturer.id) ||
        !this.storeReplyEmail ||
        !this.hasFabricInfo(item)
      ) {
        return false;
      }
      return true;
    },
    isInStock(item) {
      if (!item.fabric_source2) {
        return item.is_stock_1;
      }
      return item.is_stock_1 && item.is_stock_2;
    },
  },
  watch: {
    toggleBtn(val) {
      this.disableBtn = !val;
    },
    headerCheckbox(newVal, oldVal) {
      if (newVal.length < oldVal.length && this.booleanForHeaderWatch) {
        const removedManuf = oldVal.filter((i) => !newVal.includes(i));
        this.submitOrderData.forEach((el) => {
          if (el.manufacturer.name === removedManuf[0]) {
            el.action = false;
          }
        });
      } else if (newVal.length > oldVal.length && this.booleanForHeaderWatch) {
        const addedManuf = newVal.filter((i) => !oldVal.includes(i));
        this.submitOrderData.forEach((el) => {
          if (el.manufacturer.name === addedManuf[0]) {
            el.action = true;
          }
        });
      }
    },
    headerCheckboxPO(newVal, oldVal) {
      if (newVal.length < oldVal.length && this.booleanForHeaderPOWatch) {
        const removedManuf = oldVal.filter((i) => !newVal.includes(i));
        this.submitOrderData.forEach((el) => {
          if (el.manufacturer.name === removedManuf[0]) {
            el.action_po = false;
          }
        });
      } else if (
        newVal.length > oldVal.length &&
        this.booleanForHeaderPOWatch
      ) {
        const addedManuf = newVal.filter((i) => !oldVal.includes(i));
        this.submitOrderData.forEach((el) => {
          if (el.manufacturer.name === addedManuf[0]) {
            if (this.getPOEnabled(el)) {
              el.action_po = true;
            }
          }
        });
      }
      this.$forceUpdate();
    },
  },
  computed: {
    ...mapGetters(["storeId", "isPOEnabled", "store"]),
    storeReplyEmail() {
      return this.store ? this.store.replyEmail : "";
    },
    selectedCount() {
      const vm = this;
      let filteredArray = [];
      if (this.submitOrderData && this.submitOrderData.length) {
        filteredArray = this.submitOrderData.filter((el) => el.action);
      }
      // if (!filteredArray.length) {
      //   vm.toggleBtn = false;
      // }
      return filteredArray.length;
    },
    selectedCountPO() {
      const vm = this;
      let filteredArray = [];
      let totalCount = 0;
      if (this.submitOrderData && this.submitOrderData.length) {
        filteredArray = this.submitOrderData.filter((el) => el.action_po);
      }
      filteredArray.forEach((el) => {
        if (!el.is_stock_1 && el.fabric_source_id) {
          totalCount++;
        }
        if (!el.is_stock_2 && el.fabric_source_id2) {
          totalCount++;
        }
      });
      return totalCount;
    },
    hasError() {
      if (
        !this.companyMails ||
        this.submitOrderData.some(
          (item) => !this.availableManufMails.includes(item.manufacturer.name)
        )
      ) {
        return true;
      }
      if (this.isPOEnabled && !this.storeReplyEmail) {
        return true;
      }
      if (
        this.isPOEnabled &&
        !this.submitOrderData.every((item) =>
          this.hasShippingInfo(item.manufacturer.id)
        )
      ) {
        return true;
      }
      if (
        this.isPOEnabled &&
        !this.submitOrderData.every((item) => this.hasFabricInfo(item))
      ) {
        return true;
      }
      return false;
    },
  },
  filters,
};
</script>

<style scoped lang="scss">
.submit-button::v-deep {
  &.mobile {
    height: fit-content;
    padding: 9px 0 10px;
  }
  .v-btn__content {
    z-index: 1;
  }
  &::after {
    content: "";
    position: absolute;
    background-image: linear-gradient(
      325deg,
      rgba(139, 188, 174, 1) 0%,
      rgba(61, 125, 108, 1) 100%
    ) !important;
    opacity: 0;
    transition: opacity 0.3s linear;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: $btn-border-radius;
    // animation: gradient 5s ease infinite;
    // background-size: 400% 100%;
  }

  &.success {
    background-color: transparent !important;
    &::after {
      opacity: 1;
    }
  }
}
// @keyframes gradient {
// 	0% {
// 		background-position: 0% 50%;
// 	}
// 	50% {
// 		background-position: 100% 50%;
// 	}
// 	100% {
// 		background-position: 0% 50%;
// 	}
// }
.notice-info i {
  margin: auto;
}

.img_placeholder {
  right: 0px;
  position: absolute;
  width: 100%;
  image-rendering: -webkit-optimize-contrast;
}

.no-image::v-deep {
  position: absolute;
  left: 2px;
  opacity: 0.3;
}
.confirm-checkbox::v-deep .v-icon {
  &::before,
  &::after {
    font-size: 20px;
  }
}
// .v-simple-checkbox::v-deep .mdi-checkbox-blank-outline {
//   opacity: 0.6;
// }
.v-data-table::v-deep {
  table {
    // table-layout: fixed;
    width: 100%;
    border-collapse: collapse;

    tbody > tr > td:not(.v-data-table__mobile-row) {
      border-bottom: thin solid rgba(0, 0, 0, 0.06);
    }
  }

  .v-data-table-header__sort-badge {
    display: none;
  }
  tbody tr:not(.v-row-group__header) {
    cursor: pointer;
  }
  .v-row-group__header {
    background: none !important;
    td {
      height: 80px !important;
    }
  }
  td,
  th,
  tr {
    padding: 0px !important;
  }
  td:first-of-type {
    width: 66px !important;
    padding-left: 0 !important;
  }
}
.v-input::v-deep {
  margin-top: 0px;
  padding-top: 0px;
}
</style>
