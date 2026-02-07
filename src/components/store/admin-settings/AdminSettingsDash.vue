<template>
  <div>
    <v-card flat class="mb-12">
      <v-card-title class="headline px-0">
        <v-icon size="24" class="mr-2" color="grey darken-2">mdi-cog</v-icon>
        Admin Settings
      </v-card-title>

      <div v-if="isPOEnabled && missingFabricPosInfo">
        <v-card-text class="notice-error error--text py-2 px-4 mt-4">
          <v-icon class="mr-1" size="17">mdi-alert</v-icon>
          There is missing information in the
          <!-- prettier-ignore -->
          <a @click="navigateTo('fabricPos')" class="underline">
            Purchase Orders Settings</a>
          that may affect fabric order processing.
        </v-card-text>
      </div>

      <div v-for="(section, i) in settingsSections" :key="i" class="mb-4">
        <v-card-title class="px-0 pb-2">{{ section.title }}</v-card-title>
        <v-row>
          <v-col
            v-for="card in section.cards"
            :key="card.path"
            cols="12"
            md="6"
          >
            <v-card
              class="hover-card-outline h-100"
              outlined
              @click="navigateTo(card.path)"
            >
              <v-card-text>
                <div class="flex-row d-flex align-start">
                  <v-icon size="20" class="dash-setting-icon">
                    {{ card.icon }}
                  </v-icon>
                  <div>
                    <div class="mb-1 d-flex align-center">
                      <span class="grey--text text--darken-3 font-weight-bold">
                        {{ card.title }}
                      </span>
                      <v-chip
                        v-if="
                          card.title === 'Master Measurements' ||
                          card.title === 'Review Process'
                        "
                        x-small
                        label
                        class="ml-2"
                        color="grey lighten-3"
                      >
                        <v-icon size="12" class="mr-1">mdi-creation</v-icon>
                        Premier
                      </v-chip>
                      <v-chip
                        v-if="card.title === 'Purchase Orders'"
                        x-small
                        label
                        class="ml-2"
                      >
                        Add-On Feature
                      </v-chip>
                    </div>
                    <div>
                      <div>{{ card.description }}</div>

                      <!-- <v-divider
                        class="mt-2"
                        v-if="
                          card.title === 'Manufacturer Settings' ||
                          card.title === 'Connected Measurements' ||
                          card.title === 'Style Templates'
                        "
                      ></v-divider> -->
                      <!-- manufacturers -->
                      <!-- <div
                        v-if="card.title === 'Manufacturer Settings'"
                        class="d-flex algin-center caption mt-3"
                      >
                        <v-icon
                          size="8"
                          :color="
                            storeInfo.numberOfManufacturers !== 0
                              ? 'success'
                              : 'grey lighten-2'
                          "
                          class="active-dot"
                        >
                          mdi-circle
                        </v-icon>
                        <div>
                          {{ storeInfo.numberOfManufacturers }} active
                          manufacturers
                        </div>
                      </div> -->
                      <!-- connected measurements -->
                      <!-- <div
                        v-if="card.title === 'Connected Measurements'"
                        class="d-flex algin-center caption mt-3"
                      >
                        <v-icon
                          size="8"
                          :color="
                            storeInfo.numberOfConnectedMeasurements !== 0
                              ? 'success'
                              : 'grey lighten-2'
                          "
                          class="active-dot"
                        >
                          mdi-circle
                        </v-icon>
                        <div>
                          {{ storeInfo.numberOfConnectedMeasurements }}
                          connections
                        </div>
                      </div> -->
                      <!-- style templates  -->
                      <!-- <div
                        v-if="card.title === 'Style Templates'"
                        class="d-flex algin-center caption mt-3"
                      >
                        <v-icon
                          size="8"
                          :color="
                            storeInfo.numberOfStyleTemplates !== 0
                              ? 'success'
                              : 'grey lighten-2'
                          "
                          class="active-dot"
                        >
                          mdi-circle
                        </v-icon>
                        <div>
                          {{ storeInfo.numberOfStyleTemplates }}
                          style templates
                        </div>
                      </div> -->
                      <!-- CMT suppliers -->
                      <!-- <div
                        v-if="card.title === 'CMT Fabric Suppliers'"
                        class="d-flex algin-center caption mt-3"
                      >
                        <v-icon
                          size="8"
                          :color="
                            storeInfo.numberOfFabricSuppliers !== 0
                              ? 'success'
                              : 'grey lighten-2'
                          "
                          class="active-dot"
                        >
                          mdi-circle
                        </v-icon>
                        <div>
                          {{ storeInfo.numberOfFabricSuppliers }} active CMT
                          fabric suppliers
                        </div>
                      </div> -->
                    </div>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </div>
    </v-card>

    <add-template-modal
      @continue="getStoreInfo"
      :itemsforTemplate="itemsforTemplate"
      ref="addTemplateModal"
    />
    <add-linked-measurement-modal
      ref="addLinkedMeasurementsModal"
      :items="linkedMeasurements"
      @added="getStoreInfo"
    />
    <select-fabric-source-modal ref="chooseModal" @selected="getStoreInfo" />
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import AddTemplateModal from '@/components/store/admin-settings/design-templates/AddTemplateModal.vue';
  import AddLinkedMeasurementModal from '@/components/store/admin-settings/linked-measurements/AddLinkedMeasurementModal.vue';
  import SelectFabricSourceModal from '@/components/store/admin-settings/fabric-suppliers/SelectFabricSourceModal.vue';

  export default {
    name: 'AdminSettingsDash',
    components: {
      SelectFabricSourceModal,
      AddLinkedMeasurementModal,
      AddTemplateModal,
    },
    props: {
      missingFabricPosInfo: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        checklist: [
          { key: 'manufacturer', name: 'Add a manufacturer' },
          { key: 'style-template', name: 'Add a style template' },
          { key: 'status', name: 'Add a status timer' },
          {
            key: 'connectedMeasurements',
            name: 'Add connected measurements',
          },
        ],
        storeInfo: {
          numberOfManufacturers: 0,
          numberOfStyleTemplates: 0,
          numberOfStatusTimers: 0,
          numberOfConnectedMeasurements: 0,
          numberOfFabricSuppliers: 0,
        },
        forms: [],
        linkedMeasurements: [],
        // Moved to raw data, will be filtered by computed property
        rawSettingsSections: [
          {
            title: 'Manufacturers',
            cards: [
              {
                title: 'Manufacturer Settings',
                path: 'manufacturers',
                icon: 'mdi-factory',
                description:
                  'Add and manage your manufacturers. Customize order forms and order submission settings.',
              },
            ],
          },
          {
            title: 'Measurements',
            cards: [
              {
                title: 'Master Measurements',
                path: 'masterform',
                icon: 'mdi-table-star',
                description:
                  'Add an separate, customizable set of measurements for each customer that automatically copies to garments.',
              },
              {
                title: 'Connected Measurements',
                path: 'connectedMeasurements',
                icon: 'mdi-link-variant',
                description:
                  'Automatically copy measurements across different manufacturers and garments.',
              },
              {
                title: 'Fit Profiles',
                path: 'fitProfiles',
                icon: 'mdi-account-box-multiple-outline',
                description:
                  'Allows multiple measurement fits for the same customer. For example, tight and loose fitting jackets.',
              },
              {
                title: 'Measurement Boundaries',
                path: 'boundaries',
                icon: 'mdi-arrow-expand-horizontal',
                description:
                  'Define upper and lower measurement limits for additional accuracy.',
              },
            ],
          },
          {
            title: 'Templates',
            cards: [
              {
                title: 'Style Templates',
                path: 'templates',
                icon: 'mdi-palette-swatch-outline',
                description:
                  'Created preloaded garment styles for fast and easy order generation.',
              },
              {
                title: 'Try-On Sizes',
                path: 'tryOn',
                icon: 'mdi-hanger',
                description:
                  'Preload measurements for try-ons, stock sizes, and custom blocks to make quick fitting adjustments.',
              },
              {
                title: 'Measurement Templates',
                path: 'measurementTemplate',
                icon: 'mdi-human-male-height',
                description:
                  'Add preloaded measurements for different garments. Great for loading allowances and overages.',
              },
            ],
          },
          {
            title: 'CMT Fabric',
            cards: [
              {
                title: 'CMT Fabric Suppliers',
                path: 'fabrics',
                icon: 'mdi-sheep',
                description:
                  'Manage your fabric vendors, mills, and cut-make-trim fabric suppliers.',
              },
              {
                title: 'Purchase Orders',
                path: 'fabricPos',
                icon: 'mdi-text-box-outline',
                description:
                  'Fabric purchase order settings including default shipment routing and order recipients.',
              },
              {
                title: 'Fabric Lengths',
                path: 'fabricQuantities',
                icon: 'mdi-tape-measure',
                description:
                  'Define fabric consumption rules and length requirements for specific garments.',
              },
            ],
          },
          {
            title: 'Work Flow',
            cards: [
              {
                title: 'Garment Statuses',
                path: 'status',
                icon: 'mdi-timeline-check-outline',
                description:
                  'Customize workflow stages, tracking statuses, and automated time triggers.',
              },
              {
                title: 'Groups',
                path: 'groups',
                icon: 'mdi-account-group-outline',
                description:
                  'Manage groups to track customers and garments. Ideal for wedding parties, trunk shows, and corporate accounts.',
              },
              {
                title: 'Review Process',
                path: 'reviewProcess',
                icon: 'mdi-clipboard-check-outline',
                description:
                  'Setup quality control checkpoints and approval workflows for orders.',
              },
              {
                title: 'Alterations',
                path: 'alterations',
                icon: 'mdi-scissors-cutting',
                description:
                  'Customize alteration work to be performed and other workflow options.',
              },
            ],
          },
        ],
      };
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isLinkedEnabled',
        'isCalendarEnabled',
        'isPOEnabled',
        'isFreeTier',
        'isReplicateCustomerGarment',
        'isReviewProcess',
        'isMeasurementBoundary',
        'isMasterMeasurementFormEnabled',
      ]),
      itemsforTemplate() {
        this.forms.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.forms;
      },
      // Computed property filters the list before the template receives it
      settingsSections() {
        return this.rawSettingsSections
          .map((section) => {
            return {
              ...section,
              cards: section.cards.filter((card) => this.checkVisibility(card)),
            };
          })
          .filter((section) => section.cards.length > 0); // Hide empty sections
      },
    },
    mounted() {
      this.getStoreInfo();
      this.fetchForms();
      this.fetchLinkedMeasurements();
    },
    methods: {
      ...mapActions(['setOpenModalInSettings']),

      checkVisibility(card) {
        if (card.title === 'Boundaries' && !this.isMeasurementBoundary)
          return false;
        if (card.title === 'Review Process' && !this.isReviewProcess)
          return false;
        if (
          card.title === 'Master Form' &&
          !this.isMasterMeasurementFormEnabled
        )
          return false;
        if (card.path === 'fabricPos' && !this.isPOEnabled) return false;
        return true;
      },

      navigateTo(tabName) {
        this.$router.replace({
          query: { ...this.$route.query, tab: tabName },
        });
        this.$emit('change', { tab: tabName });
      },

      handleItemClick(item) {
        if (item.key === 'manufacturer') {
          this.handleAddManufacturer();
        } else if (item.key === 'style-template') {
          this.handleAddStyleTemplate();
        } else if (item.key === 'status') {
          this.handleAddStatus();
        } else if (item.key === 'connectedMeasurements') {
          this.handleAddConnectedMeasurements();
        }
      },
      handleAddManufacturer() {
        this.setOpenModalInSettings(true);
        this.navigateTo('manufacturers');
      },
      handleAddStyleTemplate() {
        this.setOpenModalInSettings(true);
        this.navigateTo('templates');
      },
      handleAddStatus() {
        this.navigateTo('status');
      },
      handleAddConnectedMeasurements() {
        this.setOpenModalInSettings(true);
        this.navigateTo('connectedMeasurements');
      },
      handleManageManufacturers() {
        this.navigateTo('manufacturers');
      },
      handleManageConnectedMeasurements() {
        this.navigateTo('connectedMeasurements');
      },
      handleManageStyleTemplates() {
        this.navigateTo('templates');
      },
      handleManageFabricSuppliers() {
        this.navigateTo('fabrics');
      },
      async getStoreInfo() {
        const vm = this;

        try {
          const resp = await this.$http.get(`/stores/store-info/${vm.storeId}`);
          vm.storeInfo = resp.data;
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      getNumberOfItem(item) {
        if (item.key === 'manufacturer') {
          return this.storeInfo.numberOfManufacturers;
        } else if (item.key === 'style-template') {
          return this.storeInfo.numberOfStyleTemplates;
        } else if (item.key === 'status') {
          return this.storeInfo.numberOfStatusTimers;
        } else if (item.key === 'connectedMeasurements') {
          return this.storeInfo.numberOfConnectedMeasurements;
        }
        return 0;
      },
      async fetchForms() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
          vm.forms = resp.data.filter((el) => el.garmentType);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchLinkedMeasurements() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/linked-measurement?storeId=${vm.storeId}`
          );
          vm.linkedMeasurements = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style scoped>
  .counter {
    font-size: 3rem;
    height: fit-content;
    padding: 12px 0 16px 0;
    color: rgba(0, 0, 0, 0.2);
    font-weight: 300;
  }
  .underline {
    border-bottom: 1px dotted;
    border-color: inherit;
    cursor: pointer;
  }
  .dash-setting-icon {
    margin: 4px 16px 0 0;
    padding: 12px;
    background-color: #f1f6f9;
    border-radius: 8px;
    color: #465d6a !important;
  }
  /* Helper class to make cards same height */
  .h-100 {
    height: 100%;
  }
  .active-dot {
    margin: 1px 6px 0 0;
  }
</style>
