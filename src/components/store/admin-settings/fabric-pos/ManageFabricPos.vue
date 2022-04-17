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
    await this.fetchSelectedFabricSourceEmails();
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
      fabricSourceEmails: [],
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
        this.fabricSources = resp.data;
        this.fabricSources.forEach((fabricSource) => {
          fabricSource.carbonType = "cc";
          fabricSource.emails = [];
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    editUnit(item) {
      this.$refs.editUnitModal.open(item);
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
    async fetchSelectedFabricSourceEmails() {
      try {
        const resp = await this.$http.get(
          `/fabric-source/email/${this.storeId}`
        );
        this.fabricSourceEmails = resp.data;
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
        const resp = await this.$http.get(
          `/fabric-source/email/${this.storeId}`
        );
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
      this.fabricSources[index].emails.push({ id: null, email: "" });
      this.$forceUpdate();
    },
    async deleteEmailField(data, index, indexE) {
      this.fabricSources[index].emails.splice(indexE, 1);
      this.tempManuf[index].emails.splice(indexE, 1);
      if (data && data.id) {
        await this.$http.delete(
          `/fabric-source/email/${this.storeId}/${data.id}`
        );
      }
    },
    // save Emails
    async saveEmails(index) {
      try {
        await this.$http.delete(
          `/fabric-source/email/${this.storeId}/${this.fabricSources[index].emails[0].id}`
        );

        const obj = {
          message: `${this.manufacturers[index].name} details updated`,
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
