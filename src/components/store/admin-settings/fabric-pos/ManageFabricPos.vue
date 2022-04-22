<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Fabrics</v-card-title>

      <!-- <v-card-text>
        Manage fabric stuff!
        <a
          href="https://my.mtmpro.com/support-site#/103"
          target="_blank"
          class="ml-2"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text> -->
      <v-card-title class="title pb-0">Shipping Addresses</v-card-title>
      <v-card-text class="pt-0">
        Include a shipping address for each manufacturer on your fabric POs
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="manufacturers ? manufacturers : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="manufacturers === null"
          no-data-text="Show all store Fabric Sources here with edit button that opens EditShippingModal"
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.shippingAddress`]="{ item }">
            <div class="show-note" v-html="item.shippingAddress"></div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              id="manage-manufacturer-displayName"
              class="mr-2 primary--text"
              @click="editShippingAddress(item)"
            >
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Shipping Address
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="title pb-0">Schedule Sending</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-3">
          Add a daily or week schedule for when fabric POs are automatically
          sent. POs that are not scheduled must be sent manually.
        </div>
        <div class="pt-0">
          <v-list outlined max-width="550">
            <div class="pb-5">
              <v-select
                outlined
                :items="timezones"
                item-text="timezone"
                item-value="value"
                v-model="timezone"
                autocomplete
                placeholder="select timezone"
                hide-details
                dense
                clearable
                :menu-props="{ offsetY: true }"
                class="mx-2 mt-4"
              ></v-select>
            </div>
            <v-list-item
              class="d-flex align-center"
              v-for="(day, i) in days"
              :key="i"
            >
              <v-list-item-content
                ><v-switch inset dense class="ml-2"></v-switch
                >{{ day }}</v-list-item-content
              >
              <v-list-item-content class="d-flex align-center">
                <!-- User Dropdown -->
                <v-select
                  outlined
                  :items="times"
                  item-text="time"
                  item-value="value"
                  v-model="time"
                  autocomplete
                  placeholder="select time"
                  hide-details
                  dense
                  clearable
                  :menu-props="{ offsetY: true }"
                  class="mr-2"
                ></v-select>
              </v-list-item-content>
              <v-list-item-content class="d-flex align-center">
                <!-- User Dropdown -->
                <v-select
                  outlined
                  :items="am_pm"
                  item-text="text"
                  item-value="value"
                  v-model="am"
                  autocomplete
                  placeholder=""
                  hide-details
                  dense
                  :menu-props="{ offsetY: true }"
                  class="am-dropdown"
                ></v-select>
              </v-list-item-content>
            </v-list-item>
            <v-list-item class="d-flex align-center justify-center">
              <v-btn color="primary" @click="saveSchedule()" elevation="0">
                Save
              </v-btn>
            </v-list-item>
          </v-list>
        </div>
      </v-card-text>
      <v-card-title class="title pb-0">Email Recipients</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-7">Select email recipients for fabric POs</div>
        <div class="pt-0"></div>
        <v-expansion-panels>
          <v-expansion-panel
            v-for="(fabricSource, index) in fabricSources"
            :key="fabricSource.id"
          >
            <v-expansion-panel-header>
              {{ fabricSource.name }}
            </v-expansion-panel-header>
            <v-expansion-panel-content class="pt-5">
              <div class="mt-n5 mb-4">
                <v-row class="py-5">
                  <v-col class="col-12 col-md-4">
                    <v-radio-group
                      v-model="fabricSource.carbonType"
                      dense
                      hide-details
                      class="mt-0 pt-0"
                    >
                      <v-radio :value="'cc'" label="CC"> </v-radio>
                      <v-card-text class="pa-0 explainer mb-5"
                        >All recipients are included on one email and can see
                        other recipients</v-card-text
                      >
                      <v-radio :value="'bcc'" label="BCC"></v-radio>
                      <v-card-text class="pa-0 explainer"
                        >Each recipient receives a separate email and cannot see
                        other recipients</v-card-text
                      >
                    </v-radio-group>
                  </v-col>
                  <v-divider vertical></v-divider>
                  <v-col class="col-12 col-md-8">
                    <v-card-text class="pt-0 pr-2">
                      <form autocomplete="off">
                        <transition-group name="slide-x-transition" tag="div">
                          <v-text-field
                            :autofocus="
                              indexE === fabricSource.emails.length - 1
                            "
                            :ref="'newField'"
                            dense
                            outlined
                            v-for="(email, indexE) in fabricSource.emails"
                            v-on:keydown.enter.prevent
                            :key="email + indexE"
                            v-model="email.email"
                            class="recipient-email"
                            placeholder="Recipient Email"
                            prepend-inner-icon="mdi-email"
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
                                @click="deleteEmailField(email, index, indexE)"
                              >
                                <v-icon color="error" size="16"
                                  >mdi-trash-can-outline</v-icon
                                >
                              </v-btn>
                            </template></v-text-field
                          >
                        </transition-group>
                      </form>
                      <v-btn
                        text
                        color="primary"
                        @click="addEmailField(index)"
                        class="mb-4 mt-n2"
                      >
                        <v-icon size="18" left>mdi-plus</v-icon>
                        Add Recipient
                      </v-btn>
                    </v-card-text>
                  </v-col>
                </v-row>
                <v-card-actions
                  class="background py-2 ml-n6 mr-n6 px-6 mt-3 mb-n8"
                >
                  <v-btn
                    color="primary"
                    @click="saveEmails(fabricSource)"
                    elevation="0"
                  >
                    Save
                  </v-btn>
                </v-card-actions>
              </div>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-card-text>
    </v-card>

    <add-note-modal ref="editShippingModal" />
    <edit-shipping-modal ref="shippingModal"></edit-shipping-modal>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
import EditShippingModal from "@/components/store/admin-settings/fabric-pos/EditShippingModal";
import AddNoteModal from "@/components/store/admin-settings/fabric-pos/EditShippingModal.vue";

export default {
  components: {
    EditShippingModal,
    AddNoteModal,
  },
  async created() {
    this.getManufacturers();
    await this.fetchSelectedFabricSources();
    await this.fetchSelectedFabricSourceEmails();
  },
  data() {
    return {
      manufacturers: [],
      headers: [
        { text: "Fabric Source", value: "name" },
        { text: "Shipping Address", value: "shippingAddress" },
        { value: "action", align: "right", sortable: false },
      ],
      fabricSources: [],
      headersForDefaultQuantity: [
        {
          text: "Manufacturer Name",
          value: "manufacturer.showName",
          width: "40%",
        },
        { text: "Garment", value: "garmentName", width: "30%" },
        { text: "Default Quantity", value: "default_quantity", width: "30%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
      ],
      times: [
        { time: "12:00", value: 0 },
        { time: "00:30", value: 30 * 1 },
        { time: "01:00", value: 30 * 2 },
        { time: "01:30", value: 30 * 3 },
        { time: "02:00", value: 30 * 4 },
        { time: "02:30", value: 30 * 5 },
        { time: "03:00", value: 30 * 6 },
        { time: "03:30", value: 30 * 7 },
        { time: "04:00", value: 30 * 8 },
        { time: "04:30", value: 30 * 9 },
        { time: "05:00", value: 30 * 10 },
        { time: "05:30", value: 30 * 11 },
        { time: "06:00", value: 30 * 12 },
        { time: "06:30", value: 30 * 13 },
        { time: "07:00", value: 30 * 14 },
        { time: "07:30", value: 30 * 15 },
        { time: "08:00", value: 30 * 16 },
        { time: "08:30", value: 30 * 17 },
        { time: "09:00", value: 30 * 18 },
        { time: "09:30", value: 30 * 19 },
        { time: "10:00", value: 30 * 20 },
        { time: "10:30", value: 30 * 21 },
        { time: "11:00", value: 30 * 22 },
        { time: "11:30", value: 30 * 23 },
      ],
      am_pm: [{ text: "AM" }, { text: "PM" }],
      days: [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      timezones: [
        { timezone: "UTC-12", value: -12 },
        { timezone: "UTC-11", value: -11 },
        { timezone: "UTC-10", value: -10 },
        { timezone: "UTC-9", value: -9 },
        { timezone: "UTC-8", value: -8 },
        { timezone: "UTC-7", value: -7 },
        { timezone: "UTC-6", value: -6 },
        { timezone: "UTC-5", value: -5 },
        { timezone: "UTC-4", value: -4 },
        { timezone: "UTC-3", value: -3 },
        { timezone: "UTC-2", value: -2 },
        { timezone: "UTC-1", value: -1 },
        { timezone: "UTC", value: 0 },
        { timezone: "UTC+1", value: +1 },
        { timezone: "UTC+2", value: +2 },
        { timezone: "UTC+3", value: +3 },
        { timezone: "UTC+4", value: +4 },
        { timezone: "UTC+5", value: +5 },
        { timezone: "UTC+6", value: +6 },
        { timezone: "UTC+7", value: +7 },
        { timezone: "UTC+8", value: +8 },
        { timezone: "UTC+9", value: +9 },
        { timezone: "UTC+10", value: +10 },
        { timezone: "UTC+11", value: +11 },
        { timezone: "UTC+12", value: +12 },
      ],
      timezone: "",
      am: "AM",
      time: "",
      search: "",
      loadingRemove: false,
      btnloader: false,
      curFabricSource: null,
      curDefaultQuantity: null,
      forms: [],
      items: [],
      companyMail: "",
      tempManuf: [],
      rules: formInputRules,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    ...mapActions(["setLoading"]),
    async fetchSelectedFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select/${this.storeId}`
        );
        resp.data.forEach((fabricSource) => {
          fabricSource.carbonType = "cc";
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
        this.manufacturers = resp.data;
        await this.fetchShippingAddresses(
          this.manufacturers.map((manu) => manu.id)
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
    async fetchSelectedFabricSourceEmails() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/email/${this.storeId}`
        );

        this.fabricSources.forEach((fabricSource) => {
          let fsEmails = resp.data.filter((fsEmail) => {
            return fsEmail.fs2storeSelected.fabricSource.id == fabricSource.id;
          });
          fabricSource.emails = fsEmails;
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    addEmailField(index) {
      this.fabricSources[index].emails.push({ id: null, email: "" });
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
      const payload = {
        emails: item.emails,
        carbonType: item.carbonType,
        fs2storeSelected: item.fabricSourceToStoreId,
      };
      try {
        await this.$http.post(
          `/fabric-sources/email/create/${this.storeId}`,
          payload
        );
        const obj = {
          message: "Fabric source email updated",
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
    saveSchedule() {},
  },
};
</script>

<style scoped lang="scss">
@media only screen and (max-width: 600px) {
  .theme--light.v-data-table
    > .v-data-table__wrapper
    > table
    > tbody
    > tr:not(:last-child)
    > td:last-child {
    display: none;
  }
  .v-data-table::v-deep
    > .v-data-table__wrapper
    .v-data-table__mobile-row:last-child {
    padding: 24px 0 22px;
    margin-bottom: 0px;
  }
}
.show-note {
  white-space: pre;
}
.am-dropdown {
  width: 40px;
}
</style>
