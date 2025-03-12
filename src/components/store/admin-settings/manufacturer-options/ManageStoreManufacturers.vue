<template>
  <v-card flat>
    <v-card-title class="headline pb-2">Manufacturer Settings</v-card-title>
    <v-card-text>
      Access each manufacturers' settings to customize options, order forms,
      fabric setup, and order submissions.
    </v-card-text>
    <div class="px-6">
      <v-btn
        id="new-form"
        color="primary"
        dark
        @click="$refs.createModal.open()"
        :block="$vuetify.breakpoint.xs"
        class="mt-3 mb-6"
      >
        <v-icon left size="16" dark>mdi-plus</v-icon>
        Add Manufacturer
      </v-btn>
      <v-tabs v-model="activeTab" color="primary">
        <v-tab>
          <!-- <v-icon color="success" size="8" class="mr-2">mdi-circle</v-icon> -->
          Active
        </v-tab>
        <v-tab>Inactive</v-tab>
      </v-tabs>
    </div>
    <v-tabs-items v-model="activeTab">
      <v-tab-item>
        <v-card-text class="pt-0">
          <v-data-table
            :headers="headers"
            :items="activeManufacturers"
            :items-per-page="-1"
            sort-by="name"
            :loading="manufacturers === null"
            no-data-text="No active manufacturers found."
            :mobile-breakpoint="200"
            hide-default-footer
          >
            <!-- <template v-slot:[`item.active`]="{ item }">
              <active-chip :active="item.active"></active-chip>
            </template> -->
            <template v-slot:item.customizable="{ item }">
              <div>
                {{ item.hasManagedForms ? 'Preloaded' : 'Customizable' }}
              </div>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                elevation="1"
                id="manage-manufacturer"
                @click="manageManu(item)"
              >
                <v-icon size="13" left>mdi-cog</v-icon>
                Settings
              </v-btn>
            </template>
          </v-data-table>
        </v-card-text>
      </v-tab-item>

      <v-tab-item>
        <v-card-text class="pt-0">
          <v-data-table
            :headers="headers"
            :items="inactiveManufacturers"
            :items-per-page="-1"
            sort-by="name"
            :loading="manufacturers === null"
            no-data-text="No inactive manufacturers found."
            :mobile-breakpoint="200"
            hide-default-footer
          >
            <!-- <template v-slot:[`item.active`]="{ item }">
              <active-chip :active="item.active"></active-chip>
            </template> -->
            <template v-slot:item.customizable="{ item }">
              <div>
                {{ item.hasManagedForms ? 'Preloaded' : 'Customizable' }}
              </div>
            </template>
            <template v-slot:[`item.action`]="{ item }">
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
      </v-tab-item>
    </v-tabs-items>

    <create-form-modal
      @newForm="addNewForm"
      @added="handleUpdate"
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
  import CreateFormModal from '@/components/store/admin-settings/manufacturer-options/AddManufacturerModal.vue';
  import FormBuilder from '@/components/form-builder/DialogFormBuilder.vue';
  // import ActiveChip from '@/components/ActiveChip.vue';
  import { mapGetters, mapActions } from 'vuex';
  export default {
    components: {
      CreateFormModal,
      FormBuilder,
      // ActiveChip,
    },
    data() {
      return {
        manufacturers: null,
        headers: [
          { text: 'Manufacturer', value: 'name' },
          { text: 'Display Name', value: 'showName' },
          { text: 'Order Form', value: 'customizable', sortable: false },
          // { text: 'Status', value: 'active' },
          { value: 'action', align: 'right', sortable: false },
        ],
        activeTab: 0,
        search: '',
        editedIndex: -1,
        editingManu: null,
        emails: null,
        searchGarmentType: '',
        garmentTypes: [],
        forms: [],
        manufacturer: null,
        garmentType: null,
        showManuCode: true,
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isOpenModalInSettings']),
      activeManufacturers() {
        return this.manufacturers?.filter((manu) => manu.active) || [];
      },
      inactiveManufacturers() {
        return this.manufacturers?.filter((manu) => !manu.active) || [];
      },
    },
    async mounted() {
      await this.fetchForms();
      await this.getManufacturers();
      if (this.isOpenModalInSettings) {
        this.$refs.createModal.open();
        this.setOpenModalInSettings(false);
      }
    },
    methods: {
      ...mapActions(['setOpenModalInSettings']),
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
            color: 'error',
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
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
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
                  el['showName'] = ele.displayName ? ele.displayName : null;
                }
              });
            } else {
              el['showName'] = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
            color: 'error',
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
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
        return [];
      },
      async manageManu(item, created = false) {
        let {
          prefix,
          isAutomatic,
          showManuCode,
          // showHighlight,
          isRequiredFieldEnabled,
          unit,
          targetUnit,
          heightUnit,
          targetHeightUnit,
          hasCMTFabrics,
          hasManufacturerFabrics,
          hasManufacturerOrderedFabrics,
          fabricFieldOption,
          isAllowFabric,
          fabricCount,
          showHeight,
          showWeight,
          showMeasurementType,
          tryonFittingType,
        } = await this.getManufacturerPrefix(item.id);
        const manufacturerFabrics = await this.getManufacturerFabrics(item.id);
        item.prefix = prefix;
        item.isAutomatic = isAutomatic;
        item.showManuCode = showManuCode;
        item.isRequiredFieldEnabled1 = isRequiredFieldEnabled;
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
        item.isAllowFabric = isAllowFabric;
        item.fabricCount = fabricCount;
        item.showHeight = showHeight;
        item.showWeight = showWeight;
        item.showMeasurementType1 = showMeasurementType;
        // item.portal = item.portal;
        item.created = created;
        item.tryonFittingType = tryonFittingType;
        this.$emit('manage-manu', item);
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
          const keyword = (this.searchGarmentType || '').toLowerCase();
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
        this.$router.push('/settings/edit?tab=manufacturers');
      },
      async handleCloseFormBuilder() {
        await this.fetchForms();
        await this.getManufacturers();
        this.$router.push('/settings?tab=manufacturers');
      },
      async handleUpdate(manuId) {
        await this.fetchForms();
        await this.getManufacturers();
        const manu = this.manufacturers.find((el) => el.id === manuId);
        if (manu) {
          this.manageManu(manu, true);
        }
      },
    },
  };
</script>

<style scoped lang="scss"></style>
