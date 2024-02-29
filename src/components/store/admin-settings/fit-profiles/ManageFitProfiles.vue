<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Fit Profiles</v-card-title>
      <v-card-text>
        Activate fit profiles for your specific manufacturers, and create preset
        names for added speed and consistency.
      </v-card-text>
      <v-card-title class="pb-2"
        >Enable or Disable for Specific Manufacturers</v-card-title
      >
      <v-card-text class="pb-7"> Here is some subtext info. </v-card-text>
      <v-card-text>
        <v-card outlined class="pa-5 pb-8 mb-3" style="max-width: 600px">
          <v-data-table
            :headers="headersForManufacturers"
            :items="manufacturers ? manufacturers : []"
            :items-per-page="-1"
            sort-by="name"
            :loading="manufacturers === null"
            no-data-text="No manufacturers."
            :mobile-breakpoint="200"
            hide-default-footer
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-switch
                v-model="item.isUseFitProfiles"
                @click="toggleUseFitProfiles(item)"
                dense
                inset
                hide-details
                class="pt-0 pl-5 profile-switch"
              ></v-switch>
            </template>
          </v-data-table>
        </v-card>
      </v-card-text>
      <v-card-title class="pb-2">Naming Presets</v-card-title>
      <v-card-text class="pb-7">
        Create preset names for different profile types</v-card-text
      >
      <v-card-text
        class="pt-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          @click="$refs.addMeasurementProfileModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-6' : 'mb-3'"
          dark
          color="primary"
        >
          <v-icon left size="16" dark>mdi-plus</v-icon>Add Profile Name
        </v-btn>
        <v-text-field
          placeholder="Search Templates"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:220px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          class="mt-n14 preset-table"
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

          <template v-slot:[`item.garmentName`]="{ item }">
            <span> {{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              id="manage-Template-Name"
              @click="renameTemplate(item)"
              class="mr-2"
            >
              <v-icon size="13" left color="primary">mdi-cursor-text</v-icon
              >Rename
            </v-btn>
            <v-btn small elevation="1" @click="copyTemplate(item)">
              <v-icon size="13" color="primary" left>mdi-content-copy</v-icon>
              Clone
            </v-btn>
            <v-btn
              small
              v-if="item.garmentType"
              @click="deleteTemplate(item)"
              color="error"
              icon
            >
              <v-icon size="15">mdi-trash-can-outline</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>

      <!-- dialogue / modal for selecting garment-type -->
      <add-measurement-profile-modal ref="addMeasurementProfileModal" />
      <AddTemplateModal
        @continue="addTemplate"
        :itemsforTemplate="itemsforTemplate"
        ref="addTemplateModal"
      />
      <edit-template-name
        activator="#manage-Template-Name"
        @updateData="updateData"
        ref="editTemplateNameModal"
      ></edit-template-name>
      <dialog-edit-design
        :fields="fields"
        :templateDetail="templateDetail"
        :templateMode="templateMode"
        @close="close"
        ref="editManageTemplates"
      />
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
import AddTemplateModal from "@/components/store/admin-settings/design-templates/AddTemplateModal.vue";
import EditTemplateName from "@/components/store/admin-settings/design-templates/EditTemplateNameModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import DialogEditDesign from "@/components/store/edit-form/DialogEditDesign.vue";
import { mapGetters, mapActions } from "vuex";
import mixin from "@/utils/mixin";
import AddMeasurementProfileModal from "@/components/store/admin-settings/fit-profiles/AddMeasurementProfileModal.vue";

export default {
  name: "manageFitProfiles",
  mixins: [mixin],
  components: {
    AddTemplateModal,
    EditTemplateName,
    DialogEditDesign,
    DialogDeleteItem,
    AddMeasurementProfileModal,
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Garment", value: "garmentName", width: "50%" },
        { text: "Template Name", value: "name", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "300px" },
      ],
      headersForManufacturers: [
        { text: "Manufacturer", value: "name" },
        { text: "Custom Name", value: "showName" },
        {
          text: "Use Fit Profiles",
          value: "action",
          sortable: false,
        },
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
      manufacturers: null,
    };
  },
  created() {
    this.fetchForms();
    this.fetchMeasurementProfiles();
  },
  async mounted() {
    await this.getManufacturers();
    await this.getManufacturerPrefixes();
  },
  computed: {
    ...mapGetters(["storeId", "isOpenModalInSettings"]),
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
    ...mapActions(["setOpenModalInSettings"]),
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        resp.data.forEach((manu) => {
          const manuShow = respShows.data.find(
            (show) => show.manu.id === manu.id
          );
          if (manuShow) {
            manu.active = manuShow.isShow;
          } else {
            manu.active = true;
          }
          manu.isUseFitProfiles = true;
        });
        resp.data.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        });
        vm.manufacturers = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturerPrefixes() {
      const vm = this;

      try {
        const manuIds = vm.manufacturers.map((el) => el.id);
        const resp = await vm.$http.post(
          `/manufacturers/prefix/${vm.storeId}`,
          { manuIds }
        );
        vm.manufacturers.forEach((manu) => {
          const prefix = resp.data.find((el) => el.manuId === manu.id);
          if (prefix) {
            manu.isUseFitProfiles = prefix.isUseFitProfiles;
          } else {
            manu.isUseFitProfiles = true;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      return null;
    },
    async toggleUseFitProfiles(item) {
      const vm = this;
      try {
        await vm.$http.put(`/manufacturers/fit-profiles/${item.id}`, {
          storeId: vm.storeId,
          isUseFitProfiles: item.isUseFitProfiles,
        });

        const obj = {
          message:
            "Use fit profile is " +
            (item.isUseFitProfiles ? "enabled" : "disabled"),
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
    addTemplate(val) {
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
    renameTemplate(param) {
      this.$refs.editTemplateNameModal.open(param);
    },
    async fetchMeasurementProfiles() {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/measurement-profile/store/${vm.storeId}`
        );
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
            (show) => show.storeId === vm.storeId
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
.v-data-table::v-deep.preset-table th {
  visibility: hidden;
}
.profile-switch {
  width: 80px;
}
</style>
