<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <div class="mx-2 px-2">
          <v-card-title class="px-0 pt-0 pb-2 headline">
            Edit Manufacturer</v-card-title
          >
          <v-card-text>
            <v-form
              ref="form"
              autocomplete="off"
              v-model="valid"
              lazy-validation
            >
              <v-row class="mb-4">
                <v-col
                  ><v-text-field
                    label="Name"
                    :rules="[rules.required]"
                    v-model="form.name"
                    required
                    outlined
                    hide-details
                    class="mt-2"
                    persistent-hint
                    hint="Name as it is displayed in MTMPRO"
                  ></v-text-field
                ></v-col>
                <v-col
                  ><v-switch
                    inset
                    dense
                    color="primary"
                    v-model="form.isSearchable"
                    @change="isGlobalSwitched"
                    :true-value="true"
                    :false-value="false"
                    label="Searchable"
                    hide-details
                    class="mt-0"
                  ></v-switch>
                  <v-switch
                    inset
                    dense
                    color="primary"
                    v-model="form.isGlobal"
                    @change="isGlobalSwitched"
                    :true-value="true"
                    :false-value="false"
                    label="Global"
                    hide-details
                    class="mt-0"
                  ></v-switch>
                </v-col>
                <v-col v-show="!form.isGlobal" cols="12">
                  <v-autocomplete
                    multiple
                    outlined
                    label="Store"
                    :items="stores"
                    :rules="[rules.conditionallyRequired]"
                    item-text="name"
                    item-value="id"
                    v-model="form.storeId"
                    small-chips
                  ></v-autocomplete>
                </v-col>
              </v-row>
              <v-tabs>
                <v-tab href="#orders">Orders</v-tab>
                <v-tab href="#shipping">Shipping Address</v-tab>
                <v-tab href="#portal">Portal</v-tab>
                <v-tab href="#marketing">Marketing</v-tab>
                <v-tab href="#managed-form">Managed Forms</v-tab>
                <v-tab-item value="orders" :transition="false">
                  <v-card-subtitle class="caps px-0"
                    >Required Email Recipient</v-card-subtitle
                  >
                  <v-text-field
                    placeholder="Email Address"
                    class="mb-5"
                    v-model="fixedMail"
                    outlined
                    hide-details
                    style="max-width: 300px"
                  ></v-text-field>
                  <v-switch
                    inset
                    dense
                    color="primary"
                    v-model="form.isRequiredFieldEnabled"
                    @change="isGlobalSwitched"
                    :true-value="true"
                    :false-value="false"
                    label="Users can not submit garment is required fields are empty"
                    hide-details
                    class="mt-0 ml-n1"
                  ></v-switch>
                  <v-card-subtitle class="caps px-0 pb-0"
                    >Conversion</v-card-subtitle
                  >
                  <v-radio-group
                    v-model="form.isUserOption"
                    dense
                    hide-details
                    class="mb-4 mt-2"
                  >
                    <v-radio
                      :value="1"
                      label="User Selects"
                      color="black"
                    ></v-radio>
                    <v-radio
                      :value="2"
                      label="Imperial (feet and Inches)"
                      color="black"
                    ></v-radio>
                    <v-radio
                      :value="3"
                      label="Imperial (total inches)"
                      color="black"
                    ></v-radio>
                    <v-radio :value="4" label="Metric" color="black"></v-radio>
                  </v-radio-group>
                </v-tab-item>
                <v-tab-item value="portal" :transition="false">
                  <v-autocomplete
                    label="Portal"
                    :items="portals"
                    item-text="name"
                    item-value="id"
                    v-model="form.portalId"
                    outlined
                    style="max-width: 300px"
                  ></v-autocomplete>
                </v-tab-item>
                <v-tab-item value="shipping" :transition="false">
                  <v-textarea
                    v-model="form.shippingAddress"
                    outlined
                    placeholder="Shipping address"
                    hide-details
                  />
                </v-tab-item>
                <v-tab-item value="managed-form" :transition="false">
                  <div>
                    <v-card-text
                      :class="
                        $vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''
                      "
                    >
                      <v-btn
                        color="primary"
                        id="new-form"
                        @click="$refs.addManagedFormsModal.open()"
                        class="btn-xs-100"
                        :class="$vuetify.breakpoint.smAndUp ? 'mr-12' : ''"
                      >
                        <v-icon left size="18" dark class="mr-2"
                          >mdi-plus</v-icon
                        >Add Managed Forms
                      </v-btn>
                      <v-text-field
                        placeholder="Search Forms"
                        v-model="search"
                        outlined
                        hide-details
                        prepend-inner-icon="mdi-magnify"
                        dense
                        :style="
                          $vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''
                        "
                      ></v-text-field>
                    </v-card-text>
                    <v-card
                      outlined
                      class="pa-5 pb-8 mb-3"
                      style="max-width: 600px"
                    >
                      <v-data-table
                        hide-default-header
                        :headers="headers"
                        :items="datafortable"
                        :loading="false"
                        no-data-text="'There are currently no forms. Click the 'Add Managed Forms' button to get started.'"
                        :search="search"
                        :items-per-page="-1"
                        hide-default-footer
                        sort-by="garmentName"
                      >
                        <template v-slot:[`item.garmentName`]="{ item }">
                          <span v-if="item.garmentType">
                            {{ item.garmentType.name }}</span
                          >
                          <span v-else>
                            {{ item.compositeGarmentType.name }}
                            <span
                              >(<span
                                v-for="(gar, index) in item.compositeGarmentType
                                  .garmentTypeData"
                                :key="index"
                                >{{ gar.name
                                }}<span
                                  v-if="
                                    index !==
                                    item.compositeGarmentType.garmentTypeData
                                      .length -
                                      1
                                  "
                                  >,&nbsp;</span
                                > </span
                              >)</span
                            >
                            <v-tooltip bottom max-width="300">
                              <template v-slot:activator="{ on, attrs }">
                                <v-icon
                                  class="ml-2"
                                  color="grey"
                                  size="20"
                                  style="margin-top: -2px"
                                  v-bind="attrs"
                                  v-on="on"
                                  >mdi-information-outline</v-icon
                                >
                              </template>
                              This form is automatically generated by combining
                              other garment forms for this manufacturer. Any
                              changes made to individual garment forms will
                              automatically update this form.
                            </v-tooltip>
                          </span>
                        </template>
                        <template v-slot:[`item.action`]="{ item }">
                          <div v-if="item.garmentType">
                            <v-btn
                              :small="$vuetify.breakpoint.smAndUp"
                              elevation="1"
                              @click.stop="
                                manageDefaultTemplate(item.garmentType, item)
                              "
                              id="customize-form"
                            >
                              <v-icon size="14" left dark>mdi-tools</v-icon>
                              Customize
                            </v-btn>
                            <v-btn
                              small
                              @click="checkDelete(item)"
                              id="delete-form"
                              color="error"
                              icon
                              class="ml-3 mr-n1"
                            >
                              <v-icon size="15">mdi-trash-can-outline</v-icon>
                            </v-btn>
                          </div>
                        </template>
                      </v-data-table>
                    </v-card>
                  </div>
                </v-tab-item>
              </v-tabs>
            </v-form>
            <v-card-actions>
              <v-btn
                color="primary"
                @click="saveManufacturer()"
                :loading="savingManufacturer"
                depressed
              >
                Save
              </v-btn>
            </v-card-actions>
          </v-card-text>
        </div>
      </v-col>
    </v-row>
    <add-managed-forms-with-id-modal
      @newForm="addNewForm"
      ref="addManagedFormsModal"
      :existingforms="forms"
      :manufacturer-id="id"
    ></add-managed-forms-with-id-modal>

    <delete-form-modal
      activator="#delete-form"
      ref="deleteFormModal"
      :deleteForm="deleteForm"
      @deleteFormPermanently="deleteFormPermanently"
    ></delete-form-modal>

    <manage-template
      :manufacturer="manufacturer"
      :garmentType="garmentType"
      @closed="handleClose"
      ref="mt"
    />
  </v-container>
</template>

<script lang="ts">
import { formInputRules } from "@/utils/utils";
import DeleteFormModal from "@/components/store/admin-settings/DeleteFormModal.vue";
import ManageTemplate from "@/components/form-builder/DialogFormBuilder.vue";
import AddManagedFormsWithIdModal from "@/components/global/managed-forms/AddManagedFormsWithIdModal.vue";

const defaultForm = Object.freeze({
  name: "",
  image: null,
  isSearchable: true,
  isGlobal: true,
  isRequiredFieldEnabled: false,
  shippingAddress: "",
  storeId: [],
  isUserOption: 1,
  portalId: null,
});
export default {
  components: {
    AddManagedFormsWithIdModal,
    ManageTemplate,
    DeleteFormModal,
  },
  data() {
    return {
      valid: true,
      form: Object.assign({}, defaultForm),
      stores: null,
      editing: false,
      savingManufacturer: false,
      emails: null,
      allStores: null,
      emailArray: [],
      fixedMail: "",
      manufName: "",
      portals: [],

      headers: [
        { text: "Garment Form", value: "garmentName" },
        { text: "", value: "action", sortable: false, align: "right" },
      ],
      search: "",
      deleteForm: false,
      manufacturer: null,
      garmentType: null,
      forms: [],
      formsfortable: [],
      scrollTop: 0,
    };
  },
  async created() {
    if (this.$auth.isGlobalAdmin) {
      const vm = this;
      if (this.$route.path != `/manufacturers/${vm.id}`) {
        this.$router.push(`/manufacturers/${vm.id}`);
      }
      try {
        const resp = await vm.$http.get("/stores");
        this.stores = resp.data;

        const manuResp = await vm.$http.get(`/manufacturers/${vm.id}`);
        const manu = manuResp.data;

        const storeId = manu.store ? manu.store.id : null;
        await this.getEmails(storeId, manu.id);
        await this.getAllStores(manu.id);

        if (this.emails && this.emails.length) {
          this.fixedMail = this.emails[0].email;
        }
        manu.portalId = manu.portal?.id || null;
        this.form = manu;
        if (this.allStores.length) {
          let ids = [];
          this.allStores.forEach((el: { store: { id: any } }) => {
            ids.push(el.store.id);
          });
          this.form.storeId = ids;
        }
        this.manufName = this.form.name;
        this.getPortals();

        this.fetchForms();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    }
  },
  methods: {
    async getEmails(storeId, param) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/email/${storeId}/${param}`
        );
        this.emails = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async getAllStores(payload) {
      try {
        const resp = await this.$http.get(`manufacturers/stores/${payload}`);
        this.allStores = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async getPortals() {
      const vm = this;
      try {
        const resp = await vm.$http.get("/m/portals");
        vm.portals = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    isGlobalSwitched(val: boolean) {
      if (!val && this.selectedStores && this.selectedStores.length) {
        let ids = [];
        this.selectedStores.forEach((el: { store: { id: any } }) => {
          ids.push(el.store.id);
        });
        this.form.storeId = ids;
      }
    },
    async saveManufacturer() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.savingManufacturer = true;
        try {
          if (this.fixedMail) {
            this.emailArray[0] = this.fixedMail;
          } else {
            this.emailArray = [];
          }
          let formData: {
            [x: string]: any;
            manuId?: any;
            storeId?: null;
            //            ActiveStatus?: any;
            email?: any;
            name?: any;
          };

          if (this.manufName !== this.form.name) {
            formData = {
              manuId: vm.form.id,
              storeId: null,
              //              ActiveStatus: vm.form.ActiveStatus,
              email: this.emailArray,
              name: this.form.name,
              portalId: this.form.portalId,
            };
          } else {
            formData = {
              manuId: vm.form.id,
              storeId: null,
              //              ActiveStatus: vm.form.ActiveStatus,
              email: this.emailArray,
              portalId: this.form.portalId,
            };
          }
          if (!this.form.isGlobal) {
            formData["manuStoresIds"] = this.form.storeId;
          }
          formData["isUserOption"] = this.form.isUserOption;
          formData["isSearchable"] = this.form.isSearchable;
          formData["shippingAddress"] = this.form.shippingAddress;
          formData["isRequiredFieldEnabled"] = this.form.isRequiredFieldEnabled;
          const resp = await vm.$http.put(`/manufacturers/email`, formData);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
        vm.savingManufacturer = false;
      }
    },

    async fetchForms() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/forms?manufacturerId=${vm.id}`);
        vm.forms = resp.data.filter((el) => el.garmentType);
        vm.formsfortable = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async crudForm(param, operation) {
      const payload = {
        formId: "",
        twoPieceId: [],
        threePieceId: [],
      };
      this.formsfortable.forEach((el) => {
        if (
          (param.id === el.id &&
            param.manufacturer.id === el.manufacturer.id) ||
          (el.compositeGarmentType &&
            param.manufacturer.id === el.manufacturer.id)
        ) {
          if (el.compositeGarmentType) {
            const parentLength = el.compositeGarmentType.garmentTypeData.length;
            el.compositeGarmentType.garmentTypeData.forEach((ele) => {
              if (ele.id === param.garmentType.id) {
                if (parentLength === 2) {
                  payload.twoPieceId.push(el.id);
                } else {
                  payload.threePieceId.push(el.id);
                }
              }
            });
          } else {
            payload.formId = el.id;
          }
        }
      });
      try {
        const resp = await this.$http.post(`/forms/${operation}`, payload);
        return resp;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    addNewForm(item) {
      item.forEach((item) => {
        this.forms.push(item);
        this.formsfortable.push(item);
      });
      const list = this.forms.map((el) => el.manufacturer.name);
      const dupl = list.reduce((list, item, index, array) => {
        if (
          array.indexOf(item, index + 1) !== -1 &&
          list.indexOf(item) === -1
        ) {
          list.push(item);
        }
        return list;
      }, []);
      if (dupl && dupl.length) {
        this.fetchForms();
      }
    },
    manageDefaultTemplate(gt, item) {
      this.scrollTop = window.document.documentElement.scrollTop;
      this.$router.push(`/manufacturers/${this.id}/edit`);
      this.garmentType = item.garmentName;
      this.manufacturer = item.manufacturer;
      this.$refs.mt.open(gt, item);
    },
    async checkDelete(param) {
      this.deleteForm = false;
      const data = await this.crudForm(param, "check");
      let response = null;
      if (data.data === "Success") {
        this.deleteForm = true;
      } else if (data.data === "Active Forms") {
        response = data.data;
      } else if (data.data === "Active Templates") {
        response = data.data;
      }
      this.$refs.deleteFormModal.open(param, response);
    },
    async deleteFormPermanently(param) {
      const data = await this.crudForm(param, "delete");
      const obj = {
        message: `${data.data}`,
        color: "success",
      };
      this.$root.openSnackbar(obj);
      await this.fetchForms();
    },
    handleClose() {
      this.$router.push(`/manufacturers/${this.id}`);
      this.fetchForms();
      this.$nextTick(() => {
        window.document.documentElement.scrollTop = this.scrollTop;
      });
    },
  },
  computed: {
    id() {
      return Number(this.$route.params.id);
    },
    rules() {
      const vm = this;
      return {
        ...formInputRules,

        conditionallyRequired: true,
      };
    },
    datafortable() {
      this.formsfortable.forEach((el) => {
        if (el.garmentType) {
          el.garmentName = el.garmentType.name;
        } else {
          el.garmentName = el.compositeGarmentType.name;
        }
      });
      return this.formsfortable;
    },
  },
};
</script>
<style scoped lang="scss">
.v-tabs::v-deep .v-slide-group__content {
  margin-left: 0;
}
.theme--light.v-chip:not(.v-chip--active) {
  background: #f6f6f6;
}
.v-window__container {
  overflow: visible;
}
</style>
