<template>
  <v-card flat>
    <v-card-title class="headline pb-2">Manufacturer Settings</v-card-title>
    <v-card-text>
      Manage your manufacturers and configure their specific order forms,
      fabrics, and submission rules.
      <!-- <help-link path="knowledge-base/how-secure-is-my-password/"></help-link> -->
    </v-card-text>
    <div class="px-6">
      <div
        class="mt-3 d-flex align-center mb-2"
        v-if="isFreeTier && activeManufacturers.length >= 2"
      >
        <div>
          <v-chip class="free-tier-chip" label>FREE TIER</v-chip>
        </div>
        <v-card-text class="pa-0 ml-2 explainer">
          You've reached maximum number of manufacturers.
          <a
            href="#"
            @click="$router.push('/account?tab=billing')"
            class="underline"
          >
            Upgrade your account
          </a>
          to add more.
        </v-card-text>
      </div>
      <v-tabs
        v-model="activeTab"
        color="primary"
        v-if="inactiveManufacturers.length > 0"
      >
        <v-tab>Active</v-tab>
        <v-tab>Inactive</v-tab>
      </v-tabs>
    </div>
    <v-tabs-items v-model="activeTab">
      <v-tab-item>
        <div
          v-if="manufacturers === null"
          class="d-flex justify-center align-center py-10"
        >
          <v-progress-circular
            indeterminate
            color="grey lighten-1"
            width="2"
          ></v-progress-circular>
        </div>

        <v-card-text v-else-if="activeManufacturers.length === 0">
          <v-card-text
            class="d-flex align-center notice-info notice-info-text"
            style="max-width: max-content"
            id="add-manufacturer-wrapper"
          >
            <v-btn
              @click="$refs.createModal.open()"
              :block="$vuetify.breakpoint.xs"
              class="mr-4"
              color="blue darken-3"
              dark
              id="add-manufacturer"
            >
              Add Manufacturer
            </v-btn>
            <div>Get started by adding your first manufacturer</div>
          </v-card-text>
        </v-card-text>

        <v-card-text class="pt-2" v-else>
          <v-data-table
            :headers="headers"
            :items="activeManufacturers"
            :items-per-page="-1"
            sort-by="name"
            :loading="manufacturers === null"
            no-data-text="No active manufacturers found."
            :mobile-breakpoint="200"
            hide-default-footer
            style="max-width: 700px"
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-menu
                offset-y
                transition="slide-y-transition"
                close-delay="200"
              >
                <template v-slot:activator="{ on, attrs }">
                  <template v-if="item.hasManagedForms">
                    <v-tooltip bottom>
                      <template
                        v-slot:activator="{ on: tipOn, attrs: tipAttrs }"
                      >
                        <span
                          v-bind="tipAttrs"
                          v-on="tipOn"
                          style="display: inline-block"
                        >
                          <v-btn
                            v-bind="attrs"
                            v-on="on"
                            small
                            id="edit-forms"
                            :disabled="item.hasManagedForms"
                            class="mr-2 primary--text"
                            @click="searchGarmentType = ''"
                          >
                            <v-icon
                              size="17"
                              left
                              color="primary"
                              class="dropdown-carat"
                            >
                              mdi-menu-down
                            </v-icon>
                            Edit Forms
                          </v-btn>
                        </span>
                      </template>
                      <span>Forms cannot be edited</span>
                    </v-tooltip>
                  </template>
                  <template v-else>
                    <v-btn
                      v-bind="attrs"
                      v-on="on"
                      small
                      id="edit-forms"
                      :disabled="item.hasManagedForms"
                      class="mr-2 primary--text"
                      @click="searchGarmentType = ''"
                    >
                      <v-icon
                        size="17"
                        left
                        color="primary"
                        class="dropdown-carat"
                      >
                        mdi-menu-down
                      </v-icon>
                      Edit Forms
                    </v-btn>
                  </template>
                </template>
                <template v-if="!item.hasManagedForms">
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
                  <v-divider v-if="item.garmentTypes.length > 5"></v-divider>
                  <v-list
                    dense
                    :class="
                      item.garmentTypes.length > 5 ? 'pt-0 pb-1 mt-n1' : ''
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
                color="primary"
                id="manage-manufacturer"
                @click="manageManu(item)"
              >
                <v-icon size="13" left>mdi-cog</v-icon>
                Settings
              </v-btn>
            </template>
          </v-data-table>

          <v-btn
            id="new-form"
            @click="$refs.createModal.open()"
            :block="$vuetify.breakpoint.xs"
            class="mt-4"
            :disabled="isFreeTier && activeManufacturers.length >= 2"
          >
            <v-icon left size="16">mdi-plus</v-icon>
            Add More Manufacturers
          </v-btn>
        </v-card-text>
      </v-tab-item>
      <!-- Inactive Manufacturers -->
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
            <template v-slot:item.customizable="{ item }">
              <div>
                <v-icon v-if="item.hasManagedForms" size="16" color="grey">
                  mdi-lock-outline
                </v-icon>
                {{ item.hasManagedForms ? 'Preset' : 'Customizable' }}
              </div>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <!-- Edit Form Shortcut -->
              <v-menu
                offset-y
                transition="slide-y-transition"
                close-delay="200"
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                    v-bind="attrs"
                    v-on="on"
                    small
                    text
                    id="edit-forms"
                    :disabled="item.hasManagedForms"
                    class="mr-2 primary--text"
                    @click="searchGarmentType = ''"
                  >
                    <v-icon
                      size="17"
                      left
                      color="primary"
                      v-if="!item.hasManagedForms"
                      class="dropdown-carat"
                    >
                      mdi-menu-down
                    </v-icon>
                    Edit Forms
                  </v-btn>
                </template>
                <template v-if="!item.hasManagedForms">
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
                      item.garmentTypes.length > 5 ? 'pt-0 pb-1 mt-n1' : ''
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
              <!-- Manage Button -->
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
      :storeManufacturers="manufacturers"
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
  import { globalErrorShow } from '@/utils/utils';
  import CreateFormModal from '@/components/store/admin-settings/manufacturer-options/AddManufacturerModal.vue';
  import FormBuilder from '@/components/form-builder/DialogFormBuilder.vue';

  import { mapGetters, mapActions } from 'vuex';
  export default {
    components: {
      CreateFormModal,
      FormBuilder,
    },
    data() {
      return {
        manufacturers: null,
        headers: [
          { text: 'Manufacturer', value: 'name' },
          { text: 'Display Name', value: 'showName' },
          // { text: 'Order Forms', value: 'customizable', sortable: false },
          { value: 'action', align: 'right', sortable: false, width: '220px' },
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
      ...mapGetters(['storeId', 'isOpenModalInSettings', 'isFreeTier']),
      activeManufacturers() {
        const active = this.manufacturers?.filter((manu) => manu.active) || [];
        // Sort active manufacturers alphabetically
        return active.sort((a, b) => {
          const nameA = a.name.toUpperCase();
          const nameB = b.name.toUpperCase();
          if (nameA < nameB) return -1;
          if (nameA > nameB) return 1;
          return 0;
        });
      },
      inactiveManufacturers() {
        const inactive =
          this.manufacturers?.filter((manu) => !manu.active) || [];
        // Sort inactive manufacturers alphabetically
        return inactive.sort((a, b) => {
          const nameA = a.name.toUpperCase();
          const nameB = b.name.toUpperCase();
          if (nameA < nameB) return -1;
          if (nameA > nameB) return 1;
          return 0;
        });
      },
    },
    async mounted() {
      await this.fetchForms();
      await this.getManufacturers();
      if (this.isOpenModalInSettings) {
        this.$refs.createModal.open();
        this.setOpenModalInSettings(false);
      }
      // Deep link / reload: if the URL points at a specific manufacturer,
      // rehydrate it and hand control to the detail view (emits manage-manu).
      await this.restoreManuFromRoute();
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
          globalErrorShow(this, error);
        }
      },
      async fetchForms() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
          vm.forms = resp.data.filter((el) => el.garmentType);
          vm.update();
        } catch (error) {
          globalErrorShow(vm, error);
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
          globalErrorShow(vm, error);
        }
      },
      async getManufacturerPrefix(manuId) {
        try {
          const resp = await this.$http.get(
            `/manufacturers/prefix/${this.storeId}/${manuId}`
          );

          return resp.data;
        } catch (error) {
          globalErrorShow(this, error);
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
          globalErrorShow(this, error);
        }
        return [];
      },
      // Rehydrate the manufacturer named in the URL (?manuId=) on a fresh load
      // or recents click, so the detail view opens without a manual click.
      async restoreManuFromRoute() {
        const manuId = this.$route.query.manuId;
        if (!manuId || !this.manufacturers) return;
        const match = this.manufacturers.find(
          (m) => String(m.id) === String(manuId)
        );
        if (match) {
          await this.manageManu(match);
        }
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

<style scoped lang="scss">
  ::v-deep .dropdown-carat {
    margin-right: 3px !important;
  }
</style>
