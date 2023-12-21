<template>
  <v-card flat>
    <v-card-title class="headline pb-2">Manufacturers</v-card-title>
    <v-card-text>
      Manage your manufacturer's settings, order forms, and fabric options.
    </v-card-text>
    <v-card-text class="pt-3">
      <v-btn
        id="new-form"
        color="primary"
        dark
        @click="$refs.createModal.open()"
        :block="$vuetify.breakpoint.xs"
        class="mb-6"
      >
        <v-icon left size="17" dark>mdi-plus</v-icon>Add Manufacturer
      </v-btn>
      <v-data-table
        :headers="headers"
        :items="manufacturers ? manufacturers : []"
        :items-per-page="-1"
        sort-by="name"
        :loading="manufacturers === null"
        no-data-text="Add an Order Form to view manufacturer options here."
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <template v-slot:[`item.active`]="{ item }">
          <v-chip
            label
            x-small
            class="px-2"
            :style="
              item.active
                ? 'background-color: #f2f9f2'
                : 'background-color: #f7f7f7'
            "
          >
            <div class="d-flex align-center">
              <div v-if="item.active" class="success--text text--darken-1">
                <v-icon color="success lighten-1" size="7" class="mr-2"
                  >mdi-circle</v-icon
                >Active
              </div>
              <div v-else class="grey--text text--darken-2">
                <v-icon color="grey lighten-1" size="7" class="mr-2"
                  >mdi-circle</v-icon
                >Disabled
              </div>
            </div>
          </v-chip>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-menu offset-y transition="slide-y-transition" close-delay="200">
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                v-bind="attrs"
                v-on="on"
                small
                text
                id="edit-forms"
                v-if="!item.hasManagedForms && $vuetify.breakpoint.mdAndUp"
                class="mr-2"
                @click="searchGarmentType = ''"
              >
                <v-icon size="17" left>mdi-menu-down</v-icon>
                Edit Forms
              </v-btn>
            </template>
            <template>
              <form autocomplete="off">
                <v-text-field
                  v-if="item.garmentTypes.length > 5"
                  v-model="searchGarmentType"
                  autofocus
                  clearable
                  hide-details
                  solo
                  flat
                  prepend-inner-icon="mdi-magnify"
                  placeholder="Search"
                ></v-text-field>
              </form>
              <v-list
                dense
                :class="
                  item.garmentTypes.length > 5 ? 'pt-0 pb-1 mt-n1' : 'py-1'
                "
              >
                <v-list-item
                  class="pl-4 pr-10"
                  v-for="(form, i) in getFilteredForms(item.garmentTypes)"
                  :key="i"
                  @click="manageDefaultTemplate(form.garmentType, form)"
                >
                  <v-list-item-title>
                    {{ form.garmentType.name }}
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </template>
          </v-menu>
          <v-btn
            small
            elevation="1"
            id="manage-manufacturer"
            @click="manageManu(item)"
          >
            <v-icon size="13" left>mdi-cog</v-icon>
            Manage
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <create-form-modal
      @newForm="addNewForm"
      ref="createModal"
      :existingforms="forms"
    ></create-form-modal>
    <form-builder
      :manufacturer="manufacturer"
      :garmentType="garmentType"
      ref="mt"
      :showManuCode="showManuCode"
      @closed="handleCloseFormBuilder"
    />
  </v-card>
</template>

<script lang="ts">
import CreateFormModal from "@/components/store/admin-settings/AddOrderFormModal.vue";
import FormBuilder from "@/components/form-builder/DialogFormBuilder.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    CreateFormModal,
    FormBuilder,
  },
  data() {
    return {
      manufacturers: null,
      headers: [
        { text: "Manufacturer", value: "name" },
        { text: "Custom Name", value: "showName" },
        { text: "Status", value: "active" },
        { value: "action", align: "right", sortable: false },
      ],
      search: "",
      editedIndex: -1,
      editingManu: null,
      emails: null,
      searchGarmentType: "",
      garmentTypes: [],
      forms: [],
      manufacturer: null,
      garmentType: null,
      showManuCode: true,
    };
  },
  async mounted() {
    await this.fetchForms();
    await this.getManufacturers();
  },
  methods: {
    newManufacturerCreated(manu) {
      this.manufacturers.push(manu);
    },
    editManu(manu) {
      this.editedIndex = this.manufacturers.indexOf(manu);
      const editingManu = Object.assign({}, manu);
      this.$refs.modal.open(editingManu);
    },
    updateData() {
      this.manufacturers = null;
      this.getManufacturers();
    },
    async getEmails(param) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/email/${this.storeId}/${param}`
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
    async fetchForms() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter((el) => el.garmentType);
        vm.update();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        resp.data.forEach((manu) => {
          const manuShow = respShows.data.find(
            (show) => show.manu.id == manu.id
          );
          if (manuShow) {
            manu.active = manuShow.isShow;
          } else {
            manu.active = true;
          }
          manu.garmentTypes = vm.forms.filter(
            (form) => form.manufacturer.id == manu.id
          );
        });
        vm.manufacturers = resp.data;
        vm.manufacturers.forEach((el) => {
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
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturerPrefix(manuId) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/prefix/${this.storeId}/${manuId}`
        );

        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      return null;
    },
    async getManufacturerFabrics(manuId) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/fabrics/${this.storeId}/${manuId}`
        );

        resp.data.sort((a, b) => {
          if (a.fabricSource.name > b.fabricSource.name) {
            return 1;
          } else if (a.fabricSource.name < b.fabricSource.name) {
            return -1;
          }
          return 0;
        });

        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      return [];
    },
    async manageManu(item) {
      let {
        prefix,
        isAutomatic,
        showManuCode,
        // showHighlight,
        unit,
        targetUnit,
        heightUnit,
        targetHeightUnit,
        hasCMTFabrics,
        hasManufacturerFabrics,
        hasManufacturerOrderedFabrics,
        fabricFieldOption,
      } = await this.getManufacturerPrefix(item.id);
      const manufacturerFabrics = await this.getManufacturerFabrics(item.id);
      item.prefix = prefix;
      item.isAutomatic = isAutomatic;
      item.showManuCode = showManuCode;
      // item.showHighlight = showHighlight;
      item.unit = unit;
      item.targetUnit = targetUnit;
      item.heightUnit = heightUnit;
      item.targetHeightUnit = targetHeightUnit;
      item.hasCMTFabrics = hasCMTFabrics;
      item.hasManufacturerFabrics = hasManufacturerFabrics;
      item.hasManufacturerOrderedFabrics = hasManufacturerOrderedFabrics;
      item.fabricFieldOption = fabricFieldOption;
      item.manufacturerFabrics = manufacturerFabrics;
      item.portal = item.portal;
      this.$emit("manage-manu", item);
    },
    update() {
      this.$forceUpdate();
    },
    addNewForm(item) {
      this.getManufacturers();
      item.forEach((item) => {
        this.forms.push(item);
        // this.formsfortable.push(item);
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
    getFilteredForms(forms) {
      const filtered = forms.filter((form) => {
        const keyword = (this.searchGarmentType || "").toLowerCase();
        return form.garmentType.name.toLowerCase().indexOf(keyword) >= 0;
      });
      filtered.sort((a, b) => {
        const name1 = a.garmentType.name.toLowerCase();
        const name2 = b.garmentType.name.toLowerCase();
        if (name1 > name2) {
          return 1;
        } else if (name1 < name2) {
          return -1;
        }
        return 0;
      });
      return filtered;
    },
    async manageDefaultTemplate(gt, item) {
      let { showManuCode } = await this.getManufacturerPrefix(
        item.manufacturer.id
      );
      this.garmentType = item.garmentType.name;
      this.manufacturer = item.manufacturer;
      this.showManuCode = showManuCode;
      this.$refs.mt.open(gt, item);
      this.$router.push("/settings/edit?tab=manufacturers");
    },
    async handleCloseFormBuilder() {
      await this.fetchForms();
      await this.getManufacturers();
      this.$router.push("/settings?tab=manufacturers");
    },
  },
  computed: {
    ...mapGetters({ storeId: "storeId" }),
  },
};
</script>

<style scoped lang="scss"></style>
