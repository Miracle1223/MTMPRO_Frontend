<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Order Forms</v-card-title>
      <v-card-text>
        Add and customize order forms for your favorite manufacturers and
        garments.
        <a href="https://my.mtmpro.com/support-site#/108" target="_blank"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text>
      <v-card-text
        class="pb-5"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.createModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Add Order Forms
        </v-btn>
        <v-text-field
          placeholder="Search Forms"
          v-model="search"
          solo
          flat
          dense
          hide-details
          prepend-inner-icon="mdi-magnify"
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          hide-default-header
          :headers="headers"
          :items="datafortable"
          :loading="false"
          no-data-text="'There are currently no forms. Click the 'Add Forms' button to get started.'"
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          sort-by="garmentName"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td>
              <span class="font-weight-bold">{{ group }}</span>
              <!-- <v-switch dense style="position:absolute; display:inline-block; left:180px; margin-top:-4px" v-model="value" label="Active">Active</v-switch></td> -->
            </td>

            <td></td>
          </template>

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
              <v-tooltip bottom max-width="300">
                <template v-slot:activator="{ on }">
                  <v-icon
                    size="19"
                    class="ml-2"
                    style="margin-top: -3px"
                    v-on="on"
                    v-if="!item.manufacturer.hasManagedForms"
                    >mdi-information-outline</v-icon
                  >
                </template>
                This form is automatically generated. Any changes made to
                individual garments for this manucaturer will automatically
                update this form. For example, editing a jacket with update the
                jackets for a 2 and 3 piece suit.
              </v-tooltip>
            </span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <div v-if="item.garmentType && !item.manufacturer.hasManagedForms">
              <v-btn
                :small="$vuetify.breakpoint.smAndUp"
                depressed
                :disabled="item.manufacturer.hasManagedForms ? true : false"
                v-if="item.garmentType"
                @click.stop="manageDefaultTemplate(item.garmentType, item)"
                id="delete-form"
                class="mr-2 primary--text"
              >
                <v-icon size="15" left color="primary">mdi-cog</v-icon>
                Customize Form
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
              class="float-right grey--text font-italic"
            >
              Automatic
            </div>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <create-form-modal
      @newForm="addNewForm"
      ref="createModal"
      :existingforms="forms"
    ></create-form-modal>

    <delete-form-modal
      activator="#delete-form"
      ref="deleteFormModal"
      :deleteForm="deleteForm"
      @deleteFormPermanently="deleteFormPermanently"
    ></delete-form-modal>

    <manage-template
      :manufacturer="manufacturer"
      :garmentType="garmentType"
      ref="mt"
    />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import CreateFormModal from "@/components/store/admin-settings/AddOrderFormModal";
import DeleteFormModal from "@/components/store/admin-settings/DeleteFormModal";
import ManageTemplate from "@/components/form-builder/DialogFormBuilder.vue";
export default {
  components: {
    CreateFormModal,
    ManageTemplate,
    DeleteFormModal,
  },
  async created() {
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
      deleteForm: false,
      manufacturer: null,
      garmentType: null,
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
      vm.setLoading(true);
      try {
        const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter((el) => el.garmentType);
        vm.formsfortable = resp.data;
        vm.setLoading(false);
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
