<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="600"
    scrollable
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card>
      <v-card-title class="title justify-space-between"
        >Select Garments for Production
        <v-btn icon @click="cancel" class="ml-3">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text style="min-height: 116px" v-if="!companyMails">
        <div class="rounded py-5 px-5 d-flex notice-info">
          <div>
            <v-icon size="24" class="mr-3">mdi-information</v-icon>
          </div>
          <div>
            To enable this feature, an administrator must enter a return email
            address for submitted orders.&nbsp;<a
              target="_blank"
              href="https://my.mtmpro.com/support-site#/127"
              >Learn More</a
            ><v-icon size="16" color="grey" class="ml-1"
              >mdi-open-in-new</v-icon
            >
          </div>
        </div>
      </v-card-text>
      <v-card-text class="scrollable pt-0 custom-scroll">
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
          @click:row="item => selectItem(item, 'Table')"
        >
          <template v-slot:[`group.header`]="{ group, items }">
            <td colspan="6">
              <div class="d-flex align-center justify-space-between">
                <span
                  class="pl-3 font-weight-bold"
                  v-if="items[0].manufacturer.showDisplayName"
                  >{{ group }} ({{
                    items[0].manufacturer.showDisplayName
                  }})</span
                >
                <span class="pl-3 font-weight-bold" v-else>{{ group }}</span>
                <v-checkbox
                  v-model="headerCheckbox"
                  class="float-right"
                  color="accent"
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
            </td>
          </template>

          <template v-slot:[`item.fabricImage`]="{ item }">
            <td>
              <v-avatar tile size="60" color="grey" class="pr-1"
                ><img :src="Image(item.garmentImage)" style="height: auto" />
                <v-icon size="27" class="no-image" v-if="!item.garmentImage"
                  >mdi-image-remove</v-icon
                ></v-avatar
              >
            </td>
          </template>

          <template v-slot:[`item.garmentNumber`]="{ item }">
            <span>{{ item.garmentNumber }}</span>
          </template>

          <template v-slot:[`item.fabricDetails`]="{ item }">
            <span> {{ item.fabric_source }}</span>
            <span class="ml-6"> {{ item.fabric_number }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-simple-checkbox
              v-model="item.action"
              class="float-right"
              color="accent"
              value
              hide-details
              :ripple="false"
              @click="selectItem(item, 'Checkbox')"
              :disabled="
                !companyMails ||
                  !availableManufMails.includes(item.manufacturer.name)
              "
            ></v-simple-checkbox>
          </template>
        </v-data-table>
      </v-card-text>
      <!-- <v-divider></v-divider> -->
      <v-sheet class="px-7 pt-3 pb-5">
        <v-checkbox
          class="confirm-checkbox"
          hide-details
          :disabled="!selectedCount"
          v-model="toggleBtn"
          color="success"
          label="The selected garments are ready for production"
        ></v-checkbox>
      </v-sheet>
      <v-card-actions class="pt-0 pb-7">
        <v-spacer></v-spacer>
        <v-btn
          color="success"
          class="px-3"
          @click="continueSending()"
          :loading="isLoading"
          :disabled="disableBtn"
          block
          large
          depressed
        >
          Send to Production
          <span class="item-count">{{ selectedCount }}</span>
        </v-btn>
      </v-card-actions>
    </v-card>
    <order-confirmation-modal ref="orderConfirmation" />
  </v-dialog>
</template>

<script>
import OrderConfirmationModal from "./DialogOrderConfirmation.vue";
import { mapGetters } from "vuex";
import { filters } from "@/utils/utils";

export default {
  components: { OrderConfirmationModal },
  props: {
    activator: String,
    orderId: Number,
    submitOrderData: {
      type: Array,
      default: () => []
    },
    customer: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      isOpen: false,
      isLoading: false,
      disableBtn: true,
      headers: [
        { text: "", value: "fabricImage", sortable: false },
        { text: "", value: "garmentTypeName", sortable: false },
        { text: "", value: "garmentNumber", sortable: false },
        {
          text: "",
          value: "fabric_source",
          sortable: false,
          align: " d-none d-sm-table-cell"
        },
        {
          text: "",
          value: "fabric_number",
          sortable: false,
          align: " d-none d-sm-table-cell"
        },
        { text: "", value: "action", sortable: false, align: "right" }
      ],
      headerCheckbox: [],
      toggleBtn: false,
      booleanForHeaderWatch: true,
      companyMails: null,
      manufMails: null,
      carbonType: null,
      storeName: localStorage.getItem("storeName") || "",
      availableManufMails: []
    };
  },
  methods: {
    async open() {
      await this.getEmails();
      this.isOpen = true;
      this.headerCheckbox = [];
      this.booleanForHeaderWatch = true;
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
    selectItem(param, call) {
      if (
        this.companyMails &&
        this.availableManufMails.includes(param.manufacturer.name)
      ) {
        if (call === "Table") {
          this.submitOrderData.forEach(el => {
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
    async continueSending() {
      this.$refs.orderConfirmation.open();
      this.cancel();
      const filteredArray = this.submitOrderData.filter(el => el.action);
      let garments = [];
      let toEmails = [];
      let lockGarments = [];
      filteredArray.forEach(el => {
        let obj = {};
        obj["garmentId"] = el.id ? el.id : "--";
        obj["garmentName"] = el.garmentTypeName ? el.garmentTypeName : "--";
        obj["priority"] = el.priority ? el.priority : "--";
        obj["needBy"] = el.needBy ? filters.twoformatyear(el.needBy) : "--";
        obj["garmentNumber"] = el.garmentNumber ? el.garmentNumber : "--";
        obj["fabricSource"] = el.fabric_source ? el.fabric_source : "--";
        obj["fabricNumber"] = el.fabric_number ? el.fabric_number : "--";
        obj["manufacturerID"] = el.manufacturer.id ? el.manufacturer.id : "--";
        lockGarments.push(obj.garmentId);
        garments.push(obj);
        const getEmail = this.manufMails.filter(
          ele => ele.manu.id === el.manufacturer.id
        );
        if (getEmail && getEmail.length) {
          getEmail.forEach(mail => {
            if (
              !toEmails.find(
                element =>
                  element.manufId === mail.manu.id &&
                  element.email === mail.email
              )
            ) {
              toEmails.push({ email: mail.email, manufId: mail.manu.id });
            }
          });
        }
      });
      const customerName =
        this.customer.firstName + " " + this.customer.lastName;
      const currentDate = new Date().toISOString().substr(0, 10);

      console.log("carbonType:" + this.carbonType);
      if (this.carbonType === "cc") {
        let toEmailsfiltered = [];
        let filteredGarments = [];
        //bcc
        for (const data of toEmails) {
          garments.forEach(garment => {
            if (garment.manufacturerID === data.manufId) {
              filteredGarments.push(garment);
            }
          });
          toEmailsfiltered.push(data.email);
        }

        const payload = {
          location: window.location.origin,
          to: toEmailsfiltered,
          adminEmail: this.companyMails ? this.companyMails.email : "--",
          storeId: this.storeId,
          storeName: this.storeName,
          customerName: customerName,
          date: filters.filteredDate(currentDate),
          garments: filteredGarments //,
          //token: "Bearer " + this.$auth.accessToken,
          //apiUrl: `${process.env.VUE_APP_BASE_API_URL}`
        };
        const headers = {
          "Content-Type": "application/json",
          Authorization: "Bearer " + this.$auth.accessToken
        };
        try {
          this.updateGarmentStatus(garments);

          // emit for multiple-lock
          this.$emit("callMultipleLock", lockGarments);

          await this.$http.post(
            `${process.env.VUE_APP_PDF_GEN_BASE_URL}/email-garment-orders`,
            payload,
            { headers: headers }
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          this.$root.openSnackbar(obj);
        }
      } else {
        for (const data of toEmails) {
          let filteredGarments = [];
          garments.forEach(garment => {
            if (garment.manufacturerID === data.manufId) {
              filteredGarments.push(garment);
            }
          });
          const payload = {
            location: window.location.origin,
            to: [`${data.email}`],
            adminEmail: this.companyMails ? this.companyMails.email : "--",
            storeId: this.storeId,
            storeName: this.storeName,
            customerName: customerName,
            date: filters.filteredDate(currentDate),
            garments: filteredGarments //,
            //token: "Bearer " + this.$auth.accessToken,
            //apiUrl: `${process.env.VUE_APP_BASE_API_URL}`
          };
          const headers = {
            "Content-Type": "application/json",
            Authorization: "Bearer " + this.$auth.accessToken
          };
          try {
            this.updateGarmentStatus(garments);

            // emit for multiple-lock
            this.$emit("callMultipleLock", lockGarments);

            await this.$http.post(
              `${process.env.VUE_APP_PDF_GEN_BASE_URL}/email-garment-orders`,
              payload,
              { headers: headers }
            );
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: "error"
            };
            this.$root.openSnackbar(obj);
          }
        }
      }
    },
    checkHeaderBox(param) {
      this.booleanForHeaderWatch = false;
      if (param.action) {
        const filteredArray = this.submitOrderData.filter(
          el => param.manufacturer.id === el.manufacturer.id && !el.action
        );
        if (!filteredArray.length) {
          this.headerCheckbox.push(param.manufacturer.name);
        }
      } else {
        const filteredArray = this.headerCheckbox.filter(
          el => param.manufacturer.name === el
        );
        if (filteredArray.length) {
          const resultArray = this.headerCheckbox.filter(
            el => param.manufacturer.name !== el
          );
          this.headerCheckbox = resultArray;
        }
      }
      setTimeout(() => {
        this.booleanForHeaderWatch = true;
      }, 1000);
    },
    async getEmails() {
      try {
        const resp = await this.$http.get(`/stores/email/${this.storeId}`);
        const respo = await this.$http.get(
          `/manufacturers/email/${this.storeId}`
        );
        console.log("emails!!!");
        console.log(respo);
        this.companyMails = resp.data.length ? resp.data[0] : null;
        this.manufMails = respo.data.emails;
        this.carbonType = respo.data.emails[0].carbonType;
        if (!this.storeName) {
          this.storeName = respo.data.storeData[0].name;
        }
        this.manufMails.forEach(el => {
          if (!this.availableManufMails.includes(el.manu.name)) {
            this.availableManufMails.push(el.manu.name);
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
    },
    async updateGarmentStatus(param) {
      let idArray = [];
      param.forEach(el => {
        idArray.push(el.garmentId);
      });
      try {
        const payload = {
          productionStatus: "Submitted",
          submittedUser: this.$auth.user.sub,
          submittedDate: new Date(),
          ids: idArray
        };
        await this.$http.post("/garment/prodStatus", payload);
        this.$emit("updateCard");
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
    toggleBtn(val) {
      this.disableBtn = !val;
    },
    headerCheckbox(newVal, oldVal) {
      if (newVal.length < oldVal.length && this.booleanForHeaderWatch) {
        const removedManuf = oldVal.filter(i => !newVal.includes(i));
        this.submitOrderData.forEach(el => {
          if (el.manufacturer.name === removedManuf[0]) {
            el.action = false;
          }
        });
      } else if (newVal.length > oldVal.length && this.booleanForHeaderWatch) {
        const addedManuf = newVal.filter(i => !oldVal.includes(i));
        this.submitOrderData.forEach(el => {
          if (el.manufacturer.name === addedManuf[0]) {
            el.action = true;
          }
        });
      }
    }
  },
  computed: {
    ...mapGetters(["storeId"]),

    selectedCount() {
      const vm = this;
      let filteredArray = [];
      if (this.submitOrderData && this.submitOrderData.length) {
        filteredArray = this.submitOrderData.filter(el => el.action);
      }
      if (!filteredArray.length) {
        vm.toggleBtn = false;
      }
      return filteredArray.length;
    }
  },
  filters
};
</script>

<style scoped lang="scss">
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
.v-data-table::v-deep {
  table {
    // table-layout: fixed;
    width: 100%;
    border-collapse: collapse;
  }

  .v-data-table-header__sort-badge {
    display: none;
  }
  tbody tr:not(.v-row-group__header) {
    cursor: pointer;
  }
  td,
  th,
  tr {
    padding: 0px !important;
  }
  td:first-of-type {
    width: 76px !important;
  }
  td {
    // width: 25%;
  }
}
.v-input::v-deep {
  margin-top: 0px;
  padding-top: 0px;
}
</style>
