<template>
  <div>
    <v-row>
      <v-col class="col-md-12">
        <v-card flat>
          <v-row>
            <v-col class="pa-0 col-md-5">
              <v-card-text class="text-right">
                <img src="/setup.webp" style="width: 300px; height: auto" />
              </v-card-text>
            </v-col>
            <v-col class="pa-0">
              <v-card-text>
                <div class="pl-6">Let's get started!</div>
                <v-list dense class="padded" style="max-width: min-content">
                  <v-list-item
                    selectable
                    v-for="(item, index) in checklist"
                    :key="index"
                    @click="handleItemClick(item)"
                    :disabled="
                      (index === 2 && !isCalendarEnabled) ||
                      (index === 3 && !isLinkedEnabled)
                    "
                  >
                    <v-hover v-slot="{ hover }">
                      <div class="d-flex w-100">
                        <v-list-item-icon>
                          <v-icon
                            v-if="!getNumberOfItem(item)"
                            color="grey lighten-2"
                            size="22"
                          >
                            mdi-check-circle
                          </v-icon>
                          <v-icon v-else-if="hover" color="success" size="22">
                            mdi-check-circle-outline
                          </v-icon>
                          <v-icon v-else color="success" size="22">
                            mdi-check-circle
                          </v-icon>
                        </v-list-item-icon>
                        <v-list-item-content>
                          <v-list-item-title>
                            <span class="underline">
                              {{ item.name }}
                            </span>
                          </v-list-item-title>
                        </v-list-item-content>
                      </div>
                    </v-hover>
                  </v-list-item>
                </v-list>
                <!-- <v-switch
                  label="Show demo data"
                  :value="true"
                  inset
                  color="success"
                  dense
                  class="ml-3"
                ></v-switch>  -->
              </v-card-text>
            </v-col>
          </v-row>
        </v-card>
      </v-col>
      <v-col class="col-md-12">
        <div v-if="isPOEnabled && missingFabricPosInfo">
          <v-card-text class="notice-error error--text">
            There is missing information in the
            <router-link to="?tab=fabricPos" class="underline">
              Purchase Orders
            </router-link>
            settings.
          </v-card-text>
        </div>
      </v-col>
      <v-col class="col-md-6">
        <v-card class="light-shadow">
          <v-card-title>
            <!-- <v-icon color="grey lighten-1"
                                size="24"
                                class="mr-2">mdi-factory</v-icon> -->
            Manufacturers
          </v-card-title>
          <v-card-text>
            <div>
              <div class="counter">{{ storeInfo.numberOfManufacturers }}</div>
              Active Manufacturers
            </div>
            <div class="mt-4">
              <v-btn
                depressed
                class="mr-2"
                @click="$refs.createModal.open()"
                :disabled="isFreeTier && storeInfo.numberOfManufacturers >= 2"
              >
                <v-icon size="16" left>mdi-plus</v-icon>
                Add Manufacturer
              </v-btn>
              <v-btn text @click="handleManageManufacturers">
                Manage
                <!-- <v-icon class="ml-1"
                                        right
                                        size="16">mdi-chevron-right</v-icon> -->
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Connected Measurements -->
      <v-col class="col-md-6">
        <v-card class="light-shadow">
          <v-card-title>
            <!-- <v-icon color="grey lighten-1"
                                size="24"
                                class="mr-2">mdi-link-variant</v-icon> -->
            Connected Measurements
          </v-card-title>
          <v-card-text>
            <div>
              <div class="counter">
                {{ storeInfo.numberOfConnectedMeasurements }}
              </div>
              Connections
            </div>
            <div class="mt-4">
              <v-btn
                depressed
                class="mr-2"
                @click="$refs.addLinkedMeasurementsModal.open()"
              >
                <v-icon size="16" left>mdi-plus</v-icon>
                Add Connection
              </v-btn>
              <v-btn text @click="handleManageConnectedMeasurements">
                Manage
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <!-- Style Templates -->
      <v-col class="col-md-6">
        <v-card class="light-shadow">
          <v-card-title>
            <!-- <v-icon color="grey lighten-1" size="28" class="mr-2"
              >mdi-palette-swatch-outline</v-icon
            > -->

            Style Templates
          </v-card-title>
          <v-card-text>
            <div>
              <div class="counter">{{ storeInfo.numberOfStyleTemplates }}</div>
              Templates
            </div>
            <div class="mt-4">
              <v-btn
                depressed
                class="mr-2"
                @click="$refs.addTemplateModal.open()"
              >
                <v-icon size="16" left>mdi-plus</v-icon>
                Add Template
              </v-btn>
              <v-btn text @click="handleManageStyleTemplates">Manage</v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <!-- CMT Suppliers -->
      <v-col class="col-md-6">
        <v-card class="light-shadow">
          <v-card-title>
            <!-- <v-icon color="grey lighten-1"
                                size="28"
                                class="mr-2">mdi-sheep</v-icon> -->
            CMT Fabric Suppliers
          </v-card-title>
          <v-card-text>
            <div>
              <div class="counter">{{ storeInfo.numberOfFabricSuppliers }}</div>
              Active Fabric Suppliers
            </div>
            <div class="mt-4">
              <v-btn depressed class="mr-2" @click="$refs.chooseModal.open()">
                <v-icon size="16" left>mdi-plus</v-icon>
                Add Supplier
              </v-btn>
              <v-btn text @click="handleManageFabricSuppliers">Manage</v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <create-form-modal
      @newForm="getStoreInfo"
      ref="createModal"
      :existingforms="forms"
    ></create-form-modal>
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
  import CreateFormModal from '@/components/store/admin-settings/manufacturer-options/AddManufacturerModal.vue';
  import AddTemplateModal from '@/components/store/admin-settings/design-templates/AddTemplateModal.vue';
  import AddLinkedMeasurementModal from '@/components/store/admin-settings/linked-measurements/AddLinkedMeasurementModal.vue';
  import SelectFabricSourceModal from '@/components/store/admin-settings/fabric-suppliers/SelectFabricSourceModal.vue';
  export default {
    components: {
      SelectFabricSourceModal,
      AddLinkedMeasurementModal,
      AddTemplateModal,
      CreateFormModal,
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
      };
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isLinkedEnabled',
        'isCalendarEnabled',
        'isPOEnabled',
        'isFreeTier',
      ]),
      itemsforTemplate() {
        this.forms.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.forms;
      },
    },
    mounted() {
      this.getStoreInfo();
      this.fetchForms();
      this.fetchLinkedMeasurements();
    },
    methods: {
      ...mapActions(['setOpenModalInSettings']),
      handleItemClick(item) {
        // Perform actions based on the clicked item
        console.log('Clicked item:', item);
        // For example, you might toggle a "selected" state or navigate to another page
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
        this.$router.replace({
          query: { ...this.$route.query, tab: 'manufacturers' },
        });
        this.$emit('change', { tab: 'manufacturers' });
      },
      handleAddStyleTemplate() {
        this.setOpenModalInSettings(true);
        this.$router.replace({
          query: { ...this.$route.query, tab: 'templates' },
        });
        this.$emit('change', { tab: 'templates' });
      },
      handleAddStatus() {
        this.$router.replace({
          query: { ...this.$route.query, tab: 'status' },
        });
        this.$emit('change', { tab: 'status' });
      },
      handleAddConnectedMeasurements() {
        this.setOpenModalInSettings(true);
        this.$router.replace({
          query: { ...this.$route.query, tab: 'connectedMeasurements' },
        });
        this.$emit('change', { tab: 'connectedMeasurements' });
      },
      handleManageManufacturers() {
        this.$router.replace({
          query: { ...this.$route.query, tab: 'manufacturers' },
        });
        this.$emit('change', { tab: 'manufacturers' });
      },
      handleManageConnectedMeasurements() {
        this.$router.replace({
          query: { ...this.$route.query, tab: 'connectedMeasurements' },
        });
        this.$emit('change', { tab: 'connectedMeasurements' });
      },
      handleManageStyleTemplates() {
        this.$router.replace({
          query: { ...this.$route.query, tab: 'templates' },
        });
        this.$emit('change', { tab: 'templates' });
      },
      handleManageFabricSuppliers() {
        this.$router.replace({
          query: { ...this.$route.query, tab: 'fabrics' },
        });
        this.$emit('change', { tab: 'fabrics' });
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

<style>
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
  }
</style>
