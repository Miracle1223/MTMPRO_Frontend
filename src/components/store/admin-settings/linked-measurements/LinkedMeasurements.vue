<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Linked Measurements</v-card-title>
      <v-card-text
        class="pb-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.addLinkedMeasurementsModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Add Link
        </v-btn>
        <!-- <v-text-field
          placeholder="Search Templates"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field> -->
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently linked measurements. Click 'Add Link' to get started."
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          :sort-by="['garmentName', 'name']"
          :sort-desc="[false, false]"
        >
          <template v-slot:[`item.garmentName`]="{ item }">
            <span> {{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              class="mr-2 primary--text"
              @click="EditTemplate(item)"
              :loading="btnloader === item.id"
            >
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Edit
            </v-btn>
            <v-btn
              small
              v-if="item.garmentType"
              @click="deleteTemplate(item)"
              color="error"
              icon
            >
              <v-icon size="16">mdi-trash-can-outline</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
        <!-- dialogue / modal for selecting garment-type -->
      </v-card-text>
      <add-linked-measurement-modal ref="addLinkedMeasurementsModal">
      </add-linked-measurement-modal>
      <dialog-delete-item
        :item="'template'"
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
import AddLinkedMeasurementModal from "@/components/store/admin-settings/linked-measurements/AddLinkedMeasurementModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";

export default {
  name: "manageMeasurementTemplates",
  mixins: [mixin],
  components: {
    AddLinkedMeasurementModal,
    DialogDeleteItem,
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Link Name", value: "garmentName", width: "50%" },
        { text: "Link Type", value: "name", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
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
      loadingRemove: false,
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
      return this.forms;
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
      this.items = val.response;
      this.items.forEach((el) => {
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
        if (el.name === val.templateName) {
          newTemplate = JSON.parse(JSON.stringify(el));
        }
      });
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
        const resp = await vm.$http.get(
          `/measurement-template/single/${val.id}`
        );
        let childFields = [];
        if (resp && resp.data && resp.data.length) {
          resp.data.forEach((el) => {
            el.field["selected"] = el.value;
            el.field.id = el.id;
            el.field["templateDetail"] = el.templateDetail;
            childFields.push(el.field);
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
        vm.$refs.editManageTemplates.open();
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
          `/measurement-template/delete/${vm.deletingTemplate.id}`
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
        const resp = await this.$http.get(
          `/measurement-template/details/${vm.storeId}`
        );
        vm.items = resp.data;
        vm.items.forEach((el) => {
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
    close() {
      this.templateMode = false;
    },
  },
};
</script>

<style lang="scss" scoped></style>
