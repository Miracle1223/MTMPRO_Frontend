<template>
  <div>
    <v-card flat>
      <v-card-title class="title">
        <v-row no-gutters>
          <v-col class="col-12 col-sm-4 col-md-4 mr-auto mobile-pad-title">
            Manage Forms
          </v-col>
          <v-col class="col-12 col-sm-4 col-md-3">
            <v-text-field
              placeholder="Search Forms"
              v-model="search"
              outlined
              hide-details
              prepend-inner-icon="mdi-magnify"
              dense
            ></v-text-field>
          </v-col>
          <v-col
            class="text-right col-12 col-sm-4 col-md-3"
            style="min-width: fit-content;"
          >
            <v-btn
              color="primary"
              depressed
              large
              id="new-form"
              @click="$refs.createModal.open()"
              class="btn-xs-100"
            >
              <v-icon size="22" dark class="mr-2">mdi-file-plus</v-icon>Add New
              Forms
            </v-btn>
          </v-col>
        </v-row>
      </v-card-title>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="datafortable"
          :loading="false"
          no-data-text="No Data"
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          sort-by="garmentName"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td class="font-weight-bold">{{ group }}</td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span v-if="item.garmentType"> {{ item.garmentType.name }}</span>
            <span v-else>
              {{ item.compositeGarmentType.name }}
              <span class="grey--text"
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
              ></span
            >
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              v-if="item.garmentType"
              @click.stop="manageDefaultTemplate(item.garmentType, item)"
              class="float-right"
              :disabled="!item.garmentType"
            >
              <v-icon size="18" class="mr-2">mdi-pencil</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
              Edit
            </v-btn>
            <v-btn
              small
              depressed
              v-if="item.garmentType"
              @click="checkDelete(item)"
              id="delete-form"
              class="mr-3 float-right"
            >
              <v-icon size="18" class="mr-2" color="error">mdi-close</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
              Delete
            </v-btn>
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

    <manage-template ref="mt" />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import CreateFormModal from "@/components/store/admin-settings/CreateFormModal";
import DeleteFormModal from "@/components/store/admin-settings/DeleteFormModal";
import ManageTemplate from "@/components/global/garmentTypes/ManageTemplate.vue";
export default {
  components: {
    CreateFormModal,
    ManageTemplate,
    DeleteFormModal
  },
  async created() {
    await this.fetchForms();
  },
  data() {
    return {
      forms: [],
      formsfortable: [],
      headers: [
        { text: "Garment Form", value: "garmentName" },
        { text: "", value: "action", sortable: false }
      ],
      search: "",
      deleteForm: false
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    datafortable() {
      this.formsfortable.forEach(el => {
        if (el.garmentType) {
          el.garmentName = el.garmentType.name;
        } else {
          el.garmentName = el.compositeGarmentType.name;
        }
      });
      return this.formsfortable;
    }
  },
  methods: {
    ...mapActions(["setLoading"]),
    async crudForm(param, operation) {
      const payload = {
        formId: "",
        twoPieceId: [],
        threePieceId: []
      };
      this.formsfortable.forEach(el => {
        if (
          (param.id === el.id &&
            param.manufacturer.id === el.manufacturer.id) ||
          (el.compositeGarmentType &&
            param.manufacturer.id === el.manufacturer.id)
        ) {
          if (el.compositeGarmentType) {
            const parentLength = el.compositeGarmentType.garmentTypeData.length;
            el.compositeGarmentType.garmentTypeData.forEach(ele => {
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
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
    },
    addNewForm(item) {
      item.forEach(item => {
        this.forms.push(item);
        this.formsfortable.push(item);
      });
      const list = this.forms.map(el => el.manufacturer.name);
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
      this.$refs.mt.open(gt, item);
    },
    async checkDelete(param) {
      const data = await this.crudForm(param, "check");
      if (data.data === "Success") {
        this.deleteForm = true;
      }
      this.$refs.deleteFormModal.open(param);
    },
    async deleteFormPermanently(param) {
      const data = await this.crudForm(param, "delete");
      const obj = {
        message: `${data.status}: ${data.data}`,
        color: "success"
      };
      this.$root.openSnackbar(obj);
    },
    async fetchForms() {
      const vm = this;
      vm.setLoading(true);
      try {
        const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter(el => el.garmentType);
        vm.formsfortable = resp.data;
        vm.setLoading(false);
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    }
  }
};
</script>

<style scoped lang="scss"></style>
