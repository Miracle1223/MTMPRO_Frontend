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
          :items="fabricSources ? fabricSources : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="fabricSources === null"
          no-data-text="Show all store Fabric Sources here with edit button that opens EditShippingModal"
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.address`]="{ item }">
            <div class="text-notes" v-html="item.dataforshippingaddress"></div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              id="manage-manufacturer-displayName"
              class="mr-2 primary--text"
              @click="editUnit(item)"
            >
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Shipping Address
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="title pb-0">Schedule Sending</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-7">
          Add a daily or week schedule for when fabric POs are automatically
          sent. POs that are not scheduled must be sent manually.
        </div>
        <div class="pt-0">
          <v-list outlined max-width="550">
            <v-list-item class="d-flex align-center">
              <v-list-item-content
                ><v-switch inset dense class="ml-2"></v-switch
                >Sunday</v-list-item-content
              >
              <v-list-item-content class="d-flex align-center">
                time
                <!-- user select dropdown 1-12 -->
                <v-text-field outlined dense class="d-flex"></v-text-field>
                <!-- user select dropdown am-pm -->
                <v-text-field outlined dense class="d-flex"></v-text-field>
              </v-list-item-content>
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
                        <v-text-field
                          dense
                          outlined
                          :disabled="fabricSource.isSetByGlobalAdmin"
                          :readonly="fabricSource.isSetByGlobalAdmin"
                          v-model="fabricSource.fixedMail"
                          class="recipient-email"
                          placeholder="Recipient Email Address"
                          prepend-inner-icon="mdi-email"
                          v-on:keydown.enter.prevent
                          @blur:rules="[rules.email]"
                        >
                          <template v-slot:append>
                            <v-tooltip bottom max-width="200">
                              <template
                                v-slot:activator="{ on }"
                                v-if="fabricSource.isSetByGlobalAdmin"
                              >
                                <v-icon
                                  v-on="on"
                                  size="18"
                                  color="grey"
                                  style="margin-top: 1px; cursor: pointer"
                                >
                                  mdi-info-circle-outline
                                </v-icon>
                              </template>
                              <span
                                >This is the default email address for
                                {{ fabricSource.name }}
                                and cannot be changed
                              </span>
                            </v-tooltip>
                          </template>
                        </v-text-field>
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
                    @click="saveEmails(index)"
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

    <edit-shipping-modal ref="shippingModal"></edit-shipping-modal>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
import EditShippingModal from "@/components/store/admin-settings/fabric-pos/EditShippingModal";

export default {
  components: {
    EditShippingModal,
  },
  async created() {
    // await this.fetch;
    // EditShippingModalSelectedFabricSources();
    await this.fetchSelectedFabricSources();
    await this.fetchForms();
    await this.getEmails();
  },
  data() {
    return {
      fabricSources: [],
      headers: [
        { text: "Fabric Source", value: "name" },
        { text: "Shipping Address", value: "address" },
        { value: "action", align: "right", sortable: false },
      ],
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
      manufacturers: [],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    garmentTypesForStore() {
      this.forms.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.forms;
    },
    dataforTable() {
      this.forms.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.forms.filter((el) => {
        return el.default_quantity != -1;
      });
    },
  },
  methods: {
    ...mapActions(["setLoading"]),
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
    deleteSelectedFabricSource(item) {
      this.curFabricSource = item;
      this.$refs.removeModal.open();
      return;
    },
    deleteSelectedDefaultQuantity(item) {
      this.curDefaultQuantity = item;
      this.$refs.removeModalForDQ.open();
      return;
    },
    editUnit(item) {
      this.$refs.editUnitModal.open(item);
    },
    editDefaultQuantity(item) {
      this.$refs.editDefaultQuantityModal.open(item);
    },
    async doRemoveSelectedFabricSource() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        const resp = await vm.$http.delete(
          `/fabric-sources/delete/${vm.storeId}/${vm.curFabricSource.id}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
      vm.$refs.removeModal.cancel();
      await vm.fetchSelectedFabricSources();
    },
    async doRemoveDefaultQuantity() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        const resp = await vm.$http.delete(
          `/forms/default-quantity/${vm.curDefaultQuantity.id}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
      vm.$refs.removeModalForDQ.cancel();
      await vm.fetchForms();
    },
    async fetchForms() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter((el) => el.garmentType);
        vm.forms.forEach((el) => {
          el["action"] = false;
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el.manufacturer["showName"] = ele.displayName;
              }
            });
          } else {
            el.manufacturer["showName"] = el.manufacturer.name;
          }
          if (!el.manufacturer.showName) {
            el.manufacturer["showName"] = el.manufacturer.name;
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
    async saveCompanyMail() {
      if (this.companyMail && this.storeId) {
        try {
          const payload = {
            storeId: this.storeId,
            email: this.companyMail,
          };
          const resp = await this.$http.post("/stores/email", payload);
          if (resp.data && resp.data.store) {
            const obj = {
              message: `Response email for ${resp.data.store.name} updated`,
              color: "success",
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
      } else {
        try {
          const resp = await this.$http.delete(`/stores/email/${this.storeId}`);
          const obj = {
            message: `${resp.data}`,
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
      }
    },
    async getManufacturers() {
      // get all manufacturers
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/manufacturers?storeId=${this.storeId}`
        );
        const dataArray = resp.data;
        for (const el of dataArray) {
          const emails = await vm.getAllEmails(el.id);
          el.emails = [];
          el.carbonType = `cc`;
          for (const [i, v] of emails.entries()) {
            if (i === 0) {
              el["fixedMail"] = v.email;
              el["fixedMailId"] = v.id;
              el["isSetByGlobalAdmin"] = v.isPrimary;
              el["carbonType"] = v.carbonType;
            } else {
              el.emails.push({ email: v.email, id: v.id });
            }
          }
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
        }
        this.manufacturers = [...dataArray];
        // make a copy of manufacturers to check wether user added or modified order emails
        this.tempManuf = JSON.parse(JSON.stringify([...this.manufacturers]));
      } catch (error) {
        const obj = {
          message: `${error}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getAllEmails(param) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/email/${this.storeId}/${param}`
        );
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async getEmails() {
      try {
        const resp = await this.$http.get(`/stores/email/${this.storeId}`);
        if (resp.data[0] && resp.data[0].email) {
          this.companyMail = resp.data[0].email;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    addEmailField(index) {
      this.manufacturers[index].emails.push({ id: null, email: "" });
    },
    async deleteEmailField(data, index, indexE) {
      this.manufacturers[index].emails.splice(indexE, 1);
      this.tempManuf[index].emails.splice(indexE, 1);
      if (data && data.id) {
        await this.$http.delete(
          `/manufacturers/email/${this.storeId}/${data.id}`
        );
      }
    },
    // save Emails
    async saveEmails(index) {
      try {
        let addedMail = [];
        // if fixedEmail (primary email) is added
        if (
          !this.tempManuf[index].fixedMail &&
          this.manufacturers[index].fixedMail
        ) {
          addedMail.push({
            id: null,
            email: this.manufacturers[index].fixedMail,
          });
        }
        if (
          this.tempManuf[index].fixedMail !==
          this.manufacturers[index].fixedMail
        ) {
          addedMail.push({
            id: this.manufacturers[index].fixedMailId,
            email: this.manufacturers[index].fixedMail,
          });
        }
        if (
          !this.manufacturers[index].fixedMail &&
          this.manufacturers[index].emails[0] &&
          this.manufacturers[index].emails[0].email
        ) {
          await this.$http.delete(
            `/manufacturers/email/${this.storeId}/${this.manufacturers[index].emails[0].id}`
          );
        }

        // rest of the mails except fixed mail (primary email)
        if (
          this.manufacturers[index].emails[0] &&
          this.manufacturers[index].emails[0].email
        ) {
          this.manufacturers[index].emails.forEach((el) => {
            const foundMail = this.tempManuf[index].emails.filter(
              (ele) => ele.email === el.email
            );
            if (!foundMail.length && el.email) {
              addedMail.push(el);
            }
          });
        }
        if (addedMail.length || this.manufacturers[index].carbonType) {
          const payload2 = {
            manuId: this.manufacturers[index].id,
            email: addedMail,
            storeId: this.storeId,
            carbonType: this.manufacturers[index].carbonType,
          };
          await this.$http.put("/manufacturers/email", payload2);
        }
        const obj = {
          message: `${this.manufacturers[index].name} details updated`,
          color: "success",
        };
        this.$emit("updateData");
        this.getManufacturers();
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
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
</style>
