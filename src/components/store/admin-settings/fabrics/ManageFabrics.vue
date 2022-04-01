<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Manage Fabrics</v-card-title>

      <v-card-text>
        Manage fabric stuff!
        <a
          href="https://my.mtmpro.com/support-site#/103"
          target="_blank"
          class="ml-2"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text>
      <v-card-title class="title">Fabric Sources</v-card-title>
      <v-card-text
        class="pb-5"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.chooseModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Fabric Source
        </v-btn>
        <v-text-field
          placeholder="Search Fabric Source"
          v-model="search"
          solo
          flat
          dense
          hide-details
          prepend-inner-icon="mdi-magnify"
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>

      <v-card-text class="pt-3">
        <v-data-table
          :headers="headers"
          :items="fabricSources ? fabricSources : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="fabricSources === null"
          no-data-text="No fabric sources for this store."
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.unit`]="{ item }">
            {{ item.unit ? "Meters" : "Yards" }}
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
              Edit Unit
            </v-btn>
            <v-btn
              small
              @click="deleteSelectedFabricSource(item)"
              color="error"
              icon
            >
              <v-icon size="16">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="title pb-0">Default Fabric Quantities</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-7">
          Add a default fabric quantity for any garment type
        </div>
        <div class="pb-7">
          <v-btn
            depressed
            color="primary"
            @click="$refs.defaultQuantityModal.open()"
          >
            <v-icon left size="17" dark>mdi-plus</v-icon>
            Add Default Quantity
          </v-btn>
        </div>
        <v-card-text class="pt-0">
          <v-data-table
            :headers="headers1"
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
                class="mr-2 primary--text"
                @click="RenameTemplate(item)"
                :loading="btnloader === item.id"
              >
                <v-icon size="15" class="mr-2" color="primary">
                  mdi-pencil
                </v-icon>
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
        </v-card-text>
      </v-card-text>
    </v-card>

    <select-fabric-source-modal
      ref="chooseModal"
      @selected="fetchSelectedFabricSources"
    >
    </select-fabric-source-modal>
    <edit-unit-modal
      ref="editUnitModal"
      @updated="fetchSelectedFabricSources"
    ></edit-unit-modal>
    <dialog-delete-item
      :item="'fabric source'"
      :isLoading="loadingRemove"
      @remove="doRemoveSelectedFabricSource()"
      ref="removeModal"
    />
    <AddDefaultQuantityModal
      @continue="AddTemplate"
      :garmentTypesForStore="garmentTypesForStore"
      ref="defaultQuantityModal"
    />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import SelectFabricSourceModal from "@/components/store/admin-settings/fabrics/SelectFabricSourceModal";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import EditUnitModal from "@/components/store/admin-settings/fabrics/EditUnitModal.vue";
import AddDefaultQuantityModal from "@/components/store/admin-settings/fabrics/AddDefaultQuantityModal.vue";

export default {
  components: {
    SelectFabricSourceModal,
    DialogDeleteItem,
    EditUnitModal,
    AddDefaultQuantityModal,
  },
  async created() {
    await this.fetchSelectedFabricSources();
    await this.fetchForms();
    await this.fetchTemplates();
  },
  data() {
    return {
      fabricSources: [],
      headers: [
        { text: "Fabric Source", value: "name" },
        { text: "Unit", value: "unit" },
        { value: "action", align: "right", sortable: false },
      ],
      headers1: [
        { text: "Garment", value: "garmentName", width: "50%" },
        { text: "Default Quantity", value: "name", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
      ],
      search: "",
      loadingRemove: false,
      btnloader: false,
      curFabricSource: null,
      forms: [],
      items: [],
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
      this.items.forEach((el) => {
        el.garmentName = el.garmentType.name;
      });
      return this.items;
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
    async fetchTemplates() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/template/details/${vm.storeId}`);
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
        const resp = await vm.$http.get(`/template/single/${val.id}`);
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
