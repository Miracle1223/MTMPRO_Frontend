<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Measurement Boundaries</v-card-title>
      <v-card-text>
        Set upper and lower boundaries on measurements. Measurements outside of
        the boundaries will notify the user in real-time of the ...
      </v-card-text>
      <v-card-text class="pt-0">
        <v-card outlined class="pa-5" width="600">
          <v-data-table
            class="mt-n14"
            :headers="headers"
            :items="dataforTable"
            :loading="false"
            no-data-text="There are currently no style templates. Click 'Add Template' to get started."
            :search="search"
            :items-per-page="-1"
            hide-default-footer
            group-by="manufacturer.name"
            :group-desc="false"
            :sort-by="['garmentName', 'name']"
            :sort-desc="[false, false]"
          >
            <template v-slot:[`group.header`]="{ group }">
              <td>
                <v-card-title class="pt-7 pl-0 pr-0 pb-2">{{
                  group
                }}</v-card-title>
              </td>
              <td></td>
              <td></td>
            </template>

            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                elevation="1"
                class="mr-2"
                @click="EditTemplate(item)"
                :loading="btnloader === item.id"
              >
                <v-icon size="14" left color="primary">mdi-pencil</v-icon>
                Edit Boundaries
              </v-btn>
            </template>
          </v-data-table></v-card
        >
      </v-card-text>

      <!-- dialogue / modal for selecting garment-type -->
      <AddTemplateModal
        @continue="AddTemplate"
        :itemsforTemplate="itemsforTemplate"
        ref="addTemplateModal"
      />
    </v-card>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";

export default {
  name: "manageTemplates",
  mixins: [mixin],
  components: {},
  data() {
    return {
      stores: null,
      headers: [
        { text: "Garment", value: "garmentType.name", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "300px" },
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
    };
  },
  created() {
    this.fetchForms();
    this.fetchTemplates();
  },
  computed: {
    ...mapGetters(["storeId"]),
    itemsforTemplate() {
      this.forms.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.forms.filter((form) => form.manufacturer.active);
    },
    dataforTable() {
      this.items.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.items;
    },
  },
  methods: {
    AddTemplate(val) {
      let newTemplate;
      val.response.forEach((el) => {
        if (el.manufacturer.displayName && el.manufacturer.displayName.length) {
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
        const showObj = el.manufacturer.shows.find(
          (show) => show.storeId == this.storeId
        );
        if (showObj) {
          el.manufacturer["active"] = showObj.isShow;
        } else {
          el.manufacturer["active"] = true;
        }
        if (el.name === val.templateName) {
          newTemplate = JSON.parse(JSON.stringify(el));
        }
      });
      this.items = val.response.filter((el) => el.manufacturer.active);
      this.EditTemplate(newTemplate);
    },
    async EditTemplate(val) {
      const vm = this;
      vm.btnloader = val.id;
      vm.templateMode = true;
      vm.fields = {
        compositeGarmentType: null,
        garmentType: {
          name: null,
          childFields: [],
        },
      };
      vm.templateDetail = val;
      try {
        const resp = await vm.$http.get(`/template/single/${val.id}`);
        const resp1 = await vm.$http.get(
          `/field?storeId=${vm.storeId}&parentGarmentTypeId=${val.garmentType.id}&parentManufacturerId=${val.manufacturer.id}`
        );
        const childFields = resp1.data.filter(
          (field) => field.type == "DESIGN_OPTION"
        );
        if (resp && resp.data && resp.data.length) {
          resp.data.forEach((el) => {
            const fieldId = el.field.id;
            el.field["selected"] = el.value;
            el.field["isReadonlyField"] = el.isReadonlyField;
            el.field.mid = el.id;
            el.field["templateDetail"] = el.templateDetail;

            const fieldIndex = childFields.findIndex(
              (field) => field.id == fieldId
            );
            if (fieldIndex != -1) {
              childFields[fieldIndex] = el.field;
            }
          });
          childFields.map((mapel) => {
            if (mapel.inputType === "MULTI_SELECT") {
              const selArray = mapel.selected.split(",");
              let selectedArray = [];
              mapel.options.forEach((optionsel, i) => {
                const valFound = selArray.find(
                  (str) => str === optionsel.value
                );
                if (valFound) {
                  selectedArray.push(i);
                }
              });
              mapel["selected"] = selectedArray;
            } else if (mapel.inputType === "SINGLE_SELECT") {
              const selArray = mapel.selected.split();
              let selectedArray = [];
              mapel.options.forEach((optionsel, i) => {
                const valFound = selArray.find(
                  (str) => str === optionsel.value
                );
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
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.btnloader = false;
      setTimeout(() => {
        vm.$refs.editManageTemplates.open(
          val.manufacturer && val.manufacturer.id
        );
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
      await vm.fetchTemplates();
    },
    deleteTemplate(param) {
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
        resp.data.forEach((el) => {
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

          const showObj = el.manufacturer.shows.find(
            (show) => show.storeId == vm.storeId
          );
          if (showObj) {
            el.manufacturer["active"] = showObj.isShow;
          } else {
            el.manufacturer["active"] = true;
          }
        });
        vm.items = resp.data.filter((el) => el.manufacturer.active);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchForms() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
        resp.data = resp.data.filter((el) => el.garmentType);
        resp.data.forEach((el) => {
          el["action"] = false;
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el.manufacturer["showName"] = ele.displayName;
              }
            });
          } else {
            el.manufacturer["showName"] = el.manufacturer.name;
          }
          if (!el.manufacturer.showName) {
            el.manufacturer["showName"] = el.manufacturer.name;
          }

          const showObj = el.manufacturer.shows.find(
            (show) => show.storeId == vm.storeId
          );
          if (showObj) {
            el.manufacturer["active"] = showObj.isShow;
          } else {
            el.manufacturer["active"] = true;
          }
        });
        vm.forms = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    close() {
      this.templateMode = false;
    },
    async copyTemplate(item) {
      const vm = this;

      try {
        await vm.$http.post(`/template/copy/${item.id}`);
        const obj = {
          message: "Template copied",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.fetchTemplates();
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

<style lang="scss" scoped>
.v-data-table::v-deep {
  background: transparent;
  th {
    visibility: hidden;
  }
}
</style>
