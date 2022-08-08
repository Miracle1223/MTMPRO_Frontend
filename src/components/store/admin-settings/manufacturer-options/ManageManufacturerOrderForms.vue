<template>
  <div>
    <v-card flat>
      <v-card-title class="title pt-5 pb-2"> Order Forms </v-card-title>
      <v-card-text class="pt-0 pb-8">
        <div class="mb-2">
          <!-- <v-icon size="16" class="mr-1">mdi-information-outline</v-icon> -->
          {{ manu.name }} order forms are preloaded and cannot be customized.
          All available garments are displayed below.
        </div>
        <div class="mb-5">
          <v-btn
            v-if="!manu.hasManagedForms"
            color="primary"
            id="new-form"
            @click="$refs.createModal.open()"
            :block="$vuetify.breakpoint.xs"
            :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
            elevation="0"
          >
            <v-icon left size="17" dark>mdi-plus</v-icon>Add Order Forms
          </v-btn>
        </div>
        <div style="max-width: 550px">
          <v-data-table
            hide-default-header
            :headers="headers"
            :items="datafortable"
            :loading="false"
            no-data-text="'There are currently no forms. Click the 'Add Forms' button to get started.'"
            :search="search"
            :items-per-page="-1"
            hide-default-footer
            sort-by="garmentName"
          >
            <template v-slot:[`item.garmentName`]="{ item }">
              <span v-if="item.garmentType"> {{ item.garmentType.name }}</span>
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
                        item.compositeGarmentType.garmentTypeData.length - 1
                      "
                      >,&nbsp;</span
                    > </span
                  >)</span
                >
                <span
                  v-if="!item.manufacturer.hasManagedForms"
                  class="float-right grey--text"
                >
                  Automatically Generated
                  <v-tooltip bottom max-width="300">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        class="ml-1"
                        style="margin-top: -2px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    This form is automatically generated from the individual
                    garments it uses. For example, a 2 Piece Suit is generated
                    by combining Jacket and Pants forms.
                  </v-tooltip>
                </span>
              </span>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <div
                v-if="item.garmentType && !item.manufacturer.hasManagedForms"
              >
                <v-btn
                  :small="$vuetify.breakpoint.smAndUp"
                  depressed
                  :disabled="item.manufacturer.hasManagedForms ? true : false"
                  v-if="item.garmentType"
                  @click.stop="manageDefaultTemplate(item.garmentType, item)"
                  id="delete-form"
                  class="mr-2 primary--text"
                >
                  <v-icon size="17" left color="primary">mdi-table-edit</v-icon>
                  Edit Order Form
                </v-btn>
                <v-btn
                  small
                  v-if="item.garmentType"
                  @click="checkDelete(item)"
                  id="delete-form"
                  color="error"
                  icon
                >
                  <v-icon size="16">mdi-trash-can-outline</v-icon>
                </v-btn>
              </div>
              <div
                v-else-if="item.manufacturer.hasManagedForms"
                class="float-right grey--text"
              >
                Preloaded
              </div>
            </template>
          </v-data-table>
        </div>
      </v-card-text>
      <v-divider></v-divider>
      <!-- ShowManuCode Option -->
      <v-card-title class="title pt-8 pb-2">Manufacturer Codes</v-card-title>
      <v-card-text class="pt-0 pb-7">
        <v-row>
          <v-col class="col-12 col-sm-8 col-xs-12">
            <div class="pb-0 mr-5">
              Manufacturer codes provide additional data for each field, such as
              style numbers or language translations. When codes are present,
              they will always be included on finished PDF orders. Optionally,
              you can view this information when styling and measuring garments.
            </div>
            <v-switch
              inset
              class="mt-5"
              color="primary darken-1"
              dense
              v-model="showManuCode"
              :true-value="true"
              :false-value="false"
              label="Display manufacturer codes when styling and measuring garments"
              @click="updateManufacturer"
            ></v-switch>
          </v-col>
          <v-col class="cols-12 col-sm-4 col-xs-12">
            <v-card-text class="pa-0 pb-1 grey--text">Example</v-card-text>
            <v-card elevation="2" height="190" width="160">
              <img
                :src="require('../../../../assets/imgs/manfcodes_example.png')"
                height="180"
              />
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <create-form-modal
      @newForm="addNewForm"
      ref="createModal"
      :existingforms="forms"
      :manu="manu"
    ></create-form-modal>

    <delete-form-modal
      activator="#delete-form"
      ref="deleteFormModal"
      :deleteForm="deleteForm"
      @deleteFormPermanently="deleteFormPermanently"
    ></delete-form-modal>

    <form-builder
      :manufacturer="manufacturer"
      :garmentType="garmentType"
      ref="mt"
    />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import CreateFormModal from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerAddOrderFormModal";
import DeleteFormModal from "@/components/store/admin-settings/DeleteFormModal";
import FormBuilder from "@/components/form-builder/DialogFormBuilder.vue";
export default {
  components: {
    CreateFormModal,
    FormBuilder,
    DeleteFormModal,
  },
  props: {
    manu: {
      type: Object,
      default: () => {},
    },
  },
  async created() {
    this.showManuCode = this.manu.showManuCode;
    await this.fetchForms();
  },
  data() {
    return {
      forms: [],
      formsfortable: [],
      headers: [
        { text: "", value: "garmentName", sortable: false, width: "100%" },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
          width: "150px",
        },
      ],
      search: "",
      toggles: {},
      deleteForm: false,
      manufacturer: null,
      garmentType: null,
      showManuCode: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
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
  methods: {
    ...mapActions(["setLoading"]),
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
    async fetchForms() {
      const vm = this;
      // vm.setLoading(true);
      try {
        const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter((el) => {
          return el.garmentType && el.manufacturer.id == this.manu.id;
        });
        vm.formsfortable = resp.data.filter((el) => {
          return el.manufacturer.id == this.manu.id;
        });
        // vm.setLoading(false);
        vm.update();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    update() {
      this.$forceUpdate();
    },
    async updateManufacturer() {
      const vm = this;
      try {
        const payload = {
          showManuCode: vm.showManuCode,
          storeId: vm.storeId,
        };
        vm.$http.put("/manufacturers/update/" + vm.manu.id, payload);

        const obj = {
          message: vm.showManuCode
            ? "Manufacturer code activated"
            : "Manufacturer code deactivated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>

<style scoped lang="scss">
// @media only screen and (max-width: 600px) {
//   .theme--light.v-data-table
//     > .v-data-table__wrapper
//     > table
//     > tbody
//     > tr:not(:last-child)
//     > td:last-child {
//     display: none;
//   }
//   .v-data-table::v-deep
//     > .v-data-table__wrapper
//     .v-data-table__mobile-row:last-child {
//     padding: 24px 0 22px;
//     margin-bottom: 0px;
//   }
// }
</style>
