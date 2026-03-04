<template>
  <v-container v-if="!loading">
    <v-card flat class="mt-2">
      <v-card-text
        class="py-0 d-flex"
        style="column-gap: 42px"
        :class="$vuetify.breakpoint.mdAndUp ? '' : 'px-0'"
      >
        <template v-if="$vuetify.breakpoint.smAndUp">
          <div
            flat
            class="mb-10 pb-6"
            style="height: fit-content; min-width: 246px"
          >
            <div class="mx-3 mt-6 mb-4">
              <v-text-field
                v-model="search"
                placeholder="Search"
                dense
                outlined
                hide-details
                clearable
                prepend-inner-icon="mdi-magnify"
              ></v-text-field>
            </div>
            <v-list dense class="padded py-0 vertical-menu-tabs">
              <v-list-item-group :value="selectedItem" :mandatory="true">
                <div
                  v-for="(menuItem, i) in filteredMenuItems"
                  :key="menuItem.name || menuItem.title"
                >
                  <template v-if="menuItem.separator">
                    <v-card-title class="pb-2 pt-7" style="padding-left: 14px">
                      {{ menuItem.name }}
                    </v-card-title>
                  </template>
                  <template v-else>
                    <v-list-item
                      v-if="
                        !(
                          menuItem.title === 'Boundaries' &&
                          !isMeasurementBoundary
                        ) &&
                        !(
                          menuItem.title === 'Review Process' &&
                          !isReviewProcess
                        ) &&
                        !(
                          menuItem.title === 'Master Form' &&
                          !isMasterMeasurementFormEnabled
                        )
                      "
                      :key="menuItem.title"
                      :value="menuItem.path"
                      @click="selectItem(menuItem.path)"
                    >
                      <v-list-item-icon>
                        <v-icon
                          :color="
                            selectedItem === menuItem.path
                              ? 'primary-darken-1'
                              : ''
                          "
                          size="17"
                        >
                          {{ menuItem.icon }}
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-title class="d-flex">
                        {{ menuItem.title }}
                        <v-icon
                          color="upgrade"
                          class="ml-auto"
                          v-show="
                            (menuItem.title == 'Master Measurements' &&
                              !isMasterMeasurementFormEnabled) ||
                            (menuItem.title == 'Garment Statuses' &&
                              !isCustomStatusEnabled) ||
                            (menuItem.title == 'Purchase Orders' &&
                              !isPOEnabled)
                          "
                        >
                          mdi-arrow-up-bold-circle
                        </v-icon>
                      </v-list-item-title>
                    </v-list-item>
                  </template>
                </div>
              </v-list-item-group>
            </v-list>
            <v-card-text
              v-if="filteredMenuItems.length === 0"
              class="grey--text"
            >
              No matches found.
            </v-card-text>
          </div>
        </template>
        <div class="w-100">
          <div v-if="selectedItem === 'manufacturers'" class="mb-10">
            <ManageManufacturerSetting
              ref="storeManufacturers"
              @back="curManu = null"
              v-if="curManu"
              :manu="curManu"
            ></ManageManufacturerSetting>
            <ManageStoreManufacturers
              ref="storeManufacturers"
              @manage-manu="showManuDetailSetting"
              v-else
            ></ManageStoreManufacturers>
          </div>
          <div v-if="selectedItem === 'connectedMeasurements'" class="mb-10">
            <LinkedMeasurements ref="linkedMeasurements"></LinkedMeasurements>
          </div>
          <div v-if="selectedItem === 'fitProfiles'" class="mb-10">
            <ManageFitProfiles ref="fitProfiles"></ManageFitProfiles>
          </div>
          <div v-if="selectedItem === 'boundaries'" class="mb-10">
            <ManageMeasurementBoundaries
              ref="boundaries"
            ></ManageMeasurementBoundaries>
          </div>
          <div v-if="selectedItem === 'masterform'" class="mb-10">
            <MasterMeasurementForm
              ref="masterMeasurementForm"
            ></MasterMeasurementForm>
          </div>
          <div v-if="selectedItem === 'alterations'" class="mb-10">
            <Alterations ref="alterations"></Alterations>
          </div>
          <div v-if="selectedItem === 'templates'" class="mb-10">
            <ManageTemplates ref="templates"></ManageTemplates>
          </div>
          <div v-if="selectedItem === 'measurementTemplate'" class="mb-10">
            <manage-measurement-templates
              ref="measurementTemplates"
            ></manage-measurement-templates>
          </div>
          <div v-if="selectedItem === 'tryOn'" class="mb-10">
            <manage-tryon-sizes ref="tryonTemplates"></manage-tryon-sizes>
          </div>
          <div v-if="selectedItem === 'fabrics'" class="mb-10">
            <manage-supplier-setting
              v-if="curSupplier"
              :supplier="curSupplier"
              @back="curSupplier = null"
            ></manage-supplier-setting>
            <manage-supplier-general-setting
              v-else
              ref="manageFabrics"
              @manage-supplier="showSupplierSetting"
            ></manage-supplier-general-setting>
          </div>
          <div v-if="selectedItem === 'fabricQuantities'" class="mb-10">
            <manage-fabric-quantities
              ref="fabricQuantities"
            ></manage-fabric-quantities>
          </div>
          <div v-show="selectedItem === 'fabricPos'" class="mb-10">
            <manage-fabric-pos
              ref="fabricPos"
              @missing-fabric-pos-info="handleMissingFabricPosInfo"
            ></manage-fabric-pos>
          </div>
          <div v-if="selectedItem === 'status'" class="mb-10">
            <Status ref="status"></Status>
          </div>
          <div v-if="selectedItem === 'reviewProcess'" class="mb-10">
            <ManageReview ref="review"></ManageReview>
          </div>
          <div v-if="selectedItem === 'groups'" class="mb-10">
            <Tags ref="groups"></Tags>
          </div>
          <div
            v-if="selectedItem === 'settingsHome' || selectedItem == null"
            class="mb-10"
          >
            <admin-settings-dash
              ref="adminDash"
              :missingFabricPosInfo="missingFabricPosInfo"
              @change="handleChangeTab"
            ></admin-settings-dash>
          </div>
        </div>
      </v-card-text>
    </v-card>
    <v-dialog
      v-model="dialog"
      max-width="400"
      transition="slide-y-reverse-transition"
    >
      <v-card>
        <div class="px-4 pt-6 text-center">
          <img src="/sewing-machine.png" style="height: 165px; width: auto" />
        </div>
        <v-card-title class="pb-0 pt-8 justify-center">
          {{ manufacturerName }}
        </v-card-title>
        <v-card-text class="text-center pt-0 grey--text">
          has been added to your account
        </v-card-text>
        <v-card-text class="pt-0 pb-6 text-center" st>
          Please review this manufacturer's settings carefully
          <br />
          to ensure accuracy, and apply detailed preferences.
        </v-card-text>
        <v-card-actions class="justify-center pt-0 pb-7">
          <v-btn large @click="dialog = false" block color="primary">
            Review Settings
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
  import { mapActions, mapGetters } from 'vuex';
  import AdminSettingsDash from '@/components/store/admin-settings/AdminSettingsDash.vue';
  import LinkedMeasurements from '@/components/store/admin-settings/linked-measurements/LinkedMeasurements';
  import ManageStoreManufacturers from '@/components/store/admin-settings/manufacturer-options/ManageStoreManufacturers';
  import ManageManufacturerSetting from '@/components/store/admin-settings/manufacturer-options/ManageManufacturerSetting';
  import Alterations from '@/components/store/admin-settings/alterations/ManageAlterations';
  import ManageTemplates from '@/components/store/admin-settings/design-templates/ManageTemplates';
  import ManageMeasurementTemplates from '@/components/store/admin-settings/measurement-templates/MeasurementManageTemplates';
  import ManageTryonSizes from '@/components/store/admin-settings/tryon-sizes/ManageTryonSizes';
  import Status from '@/components/store/admin-settings/ManageStatus';
  import ManageReview from '@/components/store/admin-settings/review/ManageReview';
  import Tags from '@/components/store/admin-settings/tags/ManageTags';
  import ManageSupplierGeneralSetting from '@/components/store/admin-settings/fabric-suppliers/ManageSupplierGeneralSetting';
  import ManageSupplierSetting from '@/components/store/admin-settings/fabric-suppliers/ManageSupplierSetting';
  import ManageFabricQuantities from '@/components/store/admin-settings/fabrics/ManageQuantities';
  import ManageFabricPos from '@/components/store/admin-settings/fabric-pos/ManageFabricPos';
  import ManageMeasurementBoundaries from '@/components/store/admin-settings/boundaries/ManageMeasurementBoundaries';
  import ManageFitProfiles from '@/components/store/admin-settings/fit-profiles/ManageFitProfiles';
  import MasterMeasurementForm from '@/components/store/admin-settings/master-form/MasterMeasurementForm';
  import { launchConfetti } from '@/utils/confetti';

  export default {
    name: 'AdminSettings',
    components: {
      LinkedMeasurements,
      ManageStoreManufacturers,
      ManageManufacturerSetting,
      ManageTemplates,
      ManageTryonSizes,
      Status,
      ManageSupplierGeneralSetting,
      ManageSupplierSetting,
      ManageFabricPos,
      ManageFabricQuantities,
      Tags,
      ManageMeasurementTemplates,
      Alterations,
      ManageReview,
      ManageMeasurementBoundaries,
      AdminSettingsDash,
      ManageFitProfiles,
      MasterMeasurementForm,

      // ManageNotifications,
    },
    data() {
      return {
        search: '',
        loading: true,
        dialog: false,
        curManu: null,
        curSupplier: null,
        missingFabricPosInfo: false,
        selectedItem: null,
        manufacturerName: '',
        storeInfo: {},
        menuItems: [
          // CHANGED: Added Settings Home
          {
            title: 'Settings Home',
            path: 'settingsHome',
            icon: 'mdi-cog',
          },
          { separator: true, name: 'Manufacturers' },
          {
            title: 'Manufacturer Settings',
            path: 'manufacturers',
            icon: 'mdi-factory',
          },
          { separator: true, name: 'Measurements' },
          {
            title: 'Master Measurements',
            path: 'masterform',
            icon: 'mdi-table-star',
          },
          {
            title: 'Connected Measurements',
            path: 'connectedMeasurements',
            icon: 'mdi-link-variant',
          },
          {
            title: 'Fit Profiles',
            path: 'fitProfiles',
            icon: 'mdi-account-box-multiple-outline',
          },
          {
            title: 'Boundaries',
            path: 'boundaries',
            icon: 'mdi-arrow-expand-horizontal',
          },

          // {
          //   title: "Measurement Migration",
          //   path: "fabricMigration",
          //   icon: "mdi-swap-horizontal",
          // },
          { separator: true, name: 'Templates' },
          {
            title: 'Style Templates',
            path: 'templates',
            icon: 'mdi-palette-swatch-outline',
          },
          {
            title: 'Try-on Sizes',
            path: 'tryOn',
            icon: 'mdi-hanger',
          },
          {
            title: 'Measurement Templates',
            path: 'measurementTemplate',
            icon: 'mdi-human-male-height',
          },

          { separator: true, name: 'CMT Fabric' },
          {
            title: 'CMT Fabric Suppliers',
            path: 'fabrics',
            icon: 'mdi-sheep',
          },
          {
            title: 'Purchase Orders',
            path: 'fabricPos',
            icon: 'mdi-text-box-outline',
          },
          {
            title: 'Fabric Lengths',
            path: 'fabricQuantities',
            icon: 'mdi-tape-measure',
          },
          { separator: true, name: 'Work Flow' },
          {
            title: 'Garment Statuses',
            path: 'status',
            icon: 'mdi-timeline-check-outline',
          },
          {
            title: 'Groups',
            path: 'groups',
            icon: 'mdi-account-group-outline',
          },
          {
            title: 'Review Process',
            path: 'reviewProcess',
            icon: 'mdi-clipboard-check-outline',
          },
          {
            title: 'Alterations',
            path: 'alterations',
            icon: 'mdi-scissors-cutting',
          },
        ],
      };
    },
    mounted() {
      // const missingInfo = this.isAddressMissingValue || this.isEmailMissingValue;
      // this.$emit("missing-fabric-pos-info", missingInfo);
      this.selectedItem = this.$route.query.tab;

      // CHANGED: Default to settingsHome if no tab selected
      if (!this.selectedItem) {
        this.selectedItem = 'settingsHome';
      }

      this.checkStoreInfo();
      this.$root.$on('update-manu', async () => {
        if (!this.curManu) {
          return;
        }
        this.curManu.manufacturerFabrics = await this.getManufacturerFabrics(
          this.curManu.id
        );
        this.$root.$emit('update-fabrics');
      });
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isLinkedEnabled',
        'isAltsEnabled',
        'isPOEnabled',
        'isMultiStoreEnabled',
        'isReviewProcess',
        'isMeasurementBoundary',
        'isMasterMeasurementFormEnabled',
        // 'isAutoUpdateFabricPO',
        'isCustomStatusEnabled',
      ]),
      tab() {
        return this.$route.query.tab;
      },
      filteredMenuItems() {
        if (!this.search) return this.menuItems;

        const lowerSearch = this.search.toLowerCase();
        const filtered = [];
        let currentSection = null;
        let sectionBuffer = [];

        for (const item of this.menuItems) {
          if (item.separator) {
            // Save section marker, don't push yet
            currentSection = item;
            sectionBuffer = [];
            continue;
          }

          // Apply visibility rules
          const isVisible = !(
            (item.title === 'Boundaries' && !this.isMeasurementBoundary) ||
            (item.title === 'Review Process' && !this.isReviewProcess) ||
            (item.title === 'Master Form' &&
              !this.isMasterMeasurementFormEnabled)
          );

          const matchesSearch =
            item.title && item.title.toLowerCase().includes(lowerSearch);

          if (matchesSearch && isVisible) {
            if (currentSection) {
              filtered.push(currentSection); // Add header before items
              currentSection = null; // Prevent re-adding
            }
            filtered.push(item);
          }
        }

        return filtered;
      },
    },
    watch: {
      tab(v) {
        if (this.tab) {
          this.selectedItem = this.tab;
        }
      },
      // dialog(val) {
      //   if (val) {
      //     // When dialog opens
      //     this.$nextTick(() => {
      //       launchConfetti();
      //     });
      //   }
      // },
      selectedItem(v) {
        this.curManu = null;
        this.curSupplier = null;
        this.setCurTab(this.selectedItem);
        this.$nextTick(() => {
          const tab = this.selectedItem;
          if (tab === 'manufacturers' && this.$refs.manufacturer) {
            this.$refs.manufacturer.getManufacturers();
          } else if (tab === 'email' && this.$refs.orderEmails) {
            this.$refs.orderEmails.getEmails();
          } else if (tab === 'template' && this.$refs.templates) {
            this.$refs.templates.fetchForms();
          } else if (
            tab === 'linked_measurements' &&
            this.$refs.linkedMeasurements
          ) {
            this.$refs.linkedMeasurements.fetchLinkedMeasurements();
          }

          // Update query param if it changed
          if (tab !== this.$route.query.tab) {
            // If defaulting to settingsHome, we might not want to clutter URL,
            // but typically we sync them.
            if (tab === 'settingsHome' && !this.$route.query.tab) {
              // optional: don't push query if it's the default
            } else {
              this.$router.replace({
                query: { ...this.$route.query, tab },
              });
            }
          }
        });
      },
    },
    methods: {
      ...mapActions(['setCurTab']),
      selectItem(path) {
        this.selectedItem = path;
      },
      showManuDetailSetting(manu) {
        this.curManu = manu;
        if (manu.created) {
          this.manufacturerName = manu.name;
          this.dialog = true;
        }
      },
      showSupplierSetting(supplier) {
        this.curSupplier = supplier;
      },
      handleMissingFabricPosInfo(missingInfo) {
        this.missingFabricPosInfo = missingInfo;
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
      handleChangeTab({ tab }) {
        this.selectedItem = tab;
      },
      getNumberOfItem(item) {
        if (item === 'manufacturer') {
          return this.storeInfo.numberOfManufacturers;
        } else if (item === 'style-template') {
          return this.storeInfo.numberOfStyleTemplates;
        } else if (item === 'status') {
          return this.storeInfo.numberOfStatusTimers;
        } else if (item === 'connectedMeasurements') {
          return this.storeInfo.numberOfConnectedMeasurements;
        }
        return 0;
      },
      async checkStoreInfo() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/stores/store-info/${vm.storeId}`);
          vm.storeInfo = resp.data;

          // CHANGED: Removed the old auto-redirect logic completely
          // and ensured default is set if not already set
          if (!vm.selectedItem) {
            vm.selectedItem = 'settingsHome';
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        vm.loading = false;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
