<template>
  <div>
    <v-card flat>
      <v-card-text class="pb-8">
        <v-icon size="20" color="grey">mdi-information-outline</v-icon>
        Templates can be loaded when designing garments to quickly pre-fill
        design options.
        <a href="https://my.mtmpro.com/support-site#/109" target="_blank"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          @click="$refs.addTemplateModal.open()"
          id="add-measurements-button"
          class="btn-xs-100"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-12' : ''"
        >
          <v-icon left size="18" dark class="mr-2">mdi-plus</v-icon>Add Template
        </v-btn>
        <v-text-field
          placeholder="Search Forms"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently no templates. Click 'Add Template' to get started."
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          :sort-by="['garmentName', 'name']"
          :sort-desc="[false, false]"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td class="font-weight-bold">{{ group }}</td>
            <td></td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span> {{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              class="float-right"
              @click="DeleteTemplate(item)"
            >
              <v-icon size="20" class="mr-2" color="grey darken-3"
                >mdi-delete</v-icon
              >
              Delete
            </v-btn>
            <v-btn
              small
              depressed
              class="mr-2 float-right"
              @click="EditTemplate(item)"
              :loading="btnloader === item.id"
            >
              <v-icon size="20" class="mr-2" color="grey darken-3"
                >mdi-pencil</v-icon
              >
              Edit
            </v-btn>
            <v-btn
              small
              depressed
              class="mr-2 float-right"
              id="manage-Template-Name"
              @click="RenameTemplate(item)"
            >
              <v-icon size="20" class="mr-2" color="grey darken-3"
                >mdi-form-textbox</v-icon
              >
              Rename
            </v-btn>
          </template>
        </v-data-table>
        <!-- dialogue / modal for selecting garment-type -->
        <AddTemplateModal
          @continue="AddTemplate"
          :itemsforTemplate="itemsforTemplate"
          ref="addTemplateModal"
        />
      </v-card-text>
      <edit-template-name
        activator="#manage-Template-Name"
        @updateData="updateData"
        ref="editTemplateNameModal"
      ></edit-template-name>
      <edit-design-modal
        :fields="fields"
        :templateDetail="templateDetail"
        :templateMode="templateMode"
        @close="close"
        ref="editDesignTemplate"
      />
      <remove-prompt-modal
        :isLoading="loadingRemove"
        @remove="removeTemplate()"
        ref="removeModal"
      />
    </v-card>
    <v-overlay :value="loadingModal">
      <v-progress-circular
        indeterminate
        color="white"
        size="50"
        width="3"
      ></v-progress-circular>
    </v-overlay>
  </div>
</template>

<script>
import AddTemplateModal from "@/components/store/admin-settings/AddTemplateModal.vue";
import EditTemplateName from "@/components/store/admin-settings/EditTemplateName.vue";
import RemovePromptModal from "@/components/store/RemovePromptModal";
import EditDesignModal from "@/components/store/edit-design/EditDesignModal";
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";

export default {
  name: "designTemplate",
  mixins: [mixin],
  components: {
    AddTemplateModal,
    EditTemplateName,
    EditDesignModal,
    RemovePromptModal
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Garment Form", value: "garmentName" },
        { text: "Templates", value: "name" },
        { value: "action", sortable: false }
      ],
      loadingModal: false,
      forms: [],
      items: [],
      search: "",
      fields: null,
      templateDetail: {},
      templateMode: false,
      btnloader: false,
      deletingTemplate: {},
      loadingRemove: false
    };
  },
  created() {
    this.fetchForms();
    this.fetchTemplates();
  },
  computed: {
    ...mapGetters(["storeId"]),
    itemsforTemplate() {
      this.forms.forEach(el => {
        el.garmentName = el.garmentType.name;
      });
      return this.forms;
    },
    dataforTable() {
      this.items.forEach(el => {
        el.garmentName = el.garmentType.name;
      });
      return this.items;
    }
  },
  methods: {
    AddTemplate(val) {
      this.items = val;
      this.items.forEach(el => {
        if (el.manufacturer.displayName && el.manufacturer.displayName.length) {
          el.manufacturer.displayName.forEach(ele => {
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
    },
    async EditTemplate(val) {
      const vm = this;
      vm.btnloader = val.id;
      vm.templateMode = true;
      vm.fields = {
        compositeGarmentType: null,
        garmentType: {
          name: null,
          childFields: []
        }
      };
      vm.templateDetail = val;
      try {
        const resp = await vm.$http.get(`/template/single/${val.id}`);
        let childFields = [];
        if (resp && resp.data && resp.data.length) {
          resp.data.forEach(el => {
            el.field["selected"] = el.value;
            el.field.id = el.id;
            el.field["templateDetail"] = el.templateDetail;
            childFields.push(el.field);
          });
          childFields.map(mapel => {
            if (mapel.inputType === "MULTI_SELECT") {
              const selArray = mapel.selected.split(",");
              let selectedArray = [];
              mapel.options.forEach((optionsel, i) => {
                const valFound = selArray.find(str => str === optionsel.value);
                if (valFound) {
                  selectedArray.push(i);
                }
              });
              mapel["selected"] = selectedArray;
            } else if (mapel.inputType === "SINGLE_SELECT") {
              const selArray = mapel.selected.split();
              let selectedArray = [];
              mapel.options.forEach((optionsel, i) => {
                const valFound = selArray.find(str => str === optionsel.value);
                if (valFound) {
                  selectedArray.push(i);
                }
              });
              mapel["selected"] = selectedArray[0];
            }
            return mapel;
          });
        } else {
          vm.btnloader = false;
          return;
        }
        vm.fields.garmentType.childFields = childFields;
        vm.fields.garmentType.name = val.garmentType.name;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      vm.btnloader = false;
      setTimeout(() => {
        vm.$refs.editDesignTemplate.open();
      }, 0);
    },
    updateData() {
      this.items = [];
      this.fetchTemplates();
    },
    async removeTemplate() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        const resp = await vm.$http.delete(
          `/template/delete/${vm.deletingTemplate.id}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "info"
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
      vm.$refs.removeModal.cancel();
      await vm.fetchTemplates();
    },
    DeleteTemplate(param) {
      this.deletingTemplate = {};
      this.deletingTemplate = param;
      this.$refs.removeModal.open();
    },
    RenameTemplate(param) {
      this.$refs.editTemplateNameModal.open(param);
    },
    async fetchTemplates() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/template/details/${vm.storeId}`);
        vm.items = resp.data;
        vm.items.forEach(el => {
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach(ele => {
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
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchForms() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter(el => el.garmentType);
        vm.forms.forEach(el => {
          el["action"] = false;
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach(ele => {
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
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    close() {
      this.templateMode = false;
    }
  }
};
</script>

<style lang="scss" scoped></style>
