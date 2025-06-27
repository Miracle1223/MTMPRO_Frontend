<template>
  <div>
    <v-card ref="options" flat>
      <v-row>
        <v-col class="col-md-5">
          <v-card-title class="pt-6 pb-2">Number of Fabrics</v-card-title>
          <v-card-text class="pt-0 pb-10">
            <p>
              Choose if garments from {{ manu.name }} display or hide the option
              to add fabric. Choose how many fabrics (up to 3) can be added.
              <!-- <a href="http://my.mtmpro.com/help/161" class="underline"
                >Learn more</a
              > -->
            </p>
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-7 pb-10">
            <v-radio-group
              v-model="isAllowFabric"
              @change="handleAllowFabricChange"
              dense
              hide-details
              class="pt-0 mt-2"
            >
              <v-radio
                :value="true"
                label="Allow fabrics for this manufacturer"
                color="primary"
              ></v-radio>
              <div class="ml-8">
                <v-card-text class="pa-0">
                  Max number of fabrics that can be added to garments from
                  {{ manu.name }}.
                </v-card-text>
                <div class="d-flex flex-row align-center mt-2">
                  <v-text-field
                    v-model="fabricCount"
                    type="number"
                    readonly
                    :disabled="!isAllowFabric"
                    outlined
                    style="max-width: 50px"
                    hide-details
                  ></v-text-field>
                  <div class="d-flex flex-column ml-2">
                    <v-btn
                      @click="handlePlus"
                      :disabled="!isAllowFabric || fabricCount === 3"
                      x-small
                      icon
                      depressed
                      class="mb-1"
                      tabindex="8"
                    >
                      <v-icon>mdi-plus</v-icon>
                    </v-btn>
                    <v-btn
                      @click="handleMinus"
                      :disabled="!isAllowFabric || fabricCount === 1"
                      x-small
                      icon
                      depressed
                      tabindex="7"
                    >
                      <v-icon>mdi-minus</v-icon>
                    </v-btn>
                  </div>
                </div>
              </div>
              <v-radio
                :value="false"
                label="Do not allow fabrics for this manufacturer"
                color="primary"
                class="mt-6"
              ></v-radio>
            </v-radio-group>

            <div class="mt-10">
              <v-btn depressed @click="saveSettings()">Save</v-btn>
            </div>
          </v-card-text>
        </v-col>
      </v-row>
      <template v-if="showFabricSection">
        <v-divider class="ml-6"></v-divider>
        <v-row>
          <v-col class="col-md-5">
            <v-card-title class="pt-6 pb-2">Fabric Ordering</v-card-title>
            <v-card-text class="pt-0 pb-10">
              <p>
                Select how fabrics are ordered when creating garments for
                {{ manu.name }}. Multiple options can be true.
                <a href="http://my.mtmpro.com/help/161" class="underline">
                  Learn more
                </a>
              </p>
            </v-card-text>
          </v-col>
          <v-col class="col-md-7">
            <v-card-text class="pt-8 pb-10">
              <div class="d-flex flex-row mb-6">
                <v-switch
                  v-model="hasManufacturerFabrics"
                  inset
                  dense
                  hide-details
                  class="mt-1 pt-0"
                  color="primary darken-1"
                ></v-switch>
                <div
                  class="d-flex flex-column cursor-pointer"
                  @click="hasManufacturerFabrics = !hasManufacturerFabrics"
                >
                  <v-chip
                    label
                    small
                    style="max-width: fit-content"
                    dark
                    class="grey darken-2 mb-2 mt-1 pointer"
                  >
                    Manufacturer Supplied
                  </v-chip>
                  <div class="font-weight-bold grey--text text--darken-2 mb-1">
                    {{ manu.name }} provides their own proprietary fabric
                    collections
                  </div>
                  <div>
                    {{ manu.name }} provides fabrics books or swatch cards to
                    choose from. This is common with many shirt makers and large
                    manufacturers.
                  </div>
                </div>
              </div>
              <!-- Mfr Ordered -->
              <div class="d-flex flex-row mb-6">
                <v-switch
                  v-model="hasManufacturerOrderedFabrics"
                  inset
                  dense
                  hide-details
                  class="mt-1 pt-0"
                  color="primary darken-1"
                ></v-switch>
                <div
                  class="d-flex flex-column cursor-pointer"
                  @click="
                    hasManufacturerOrderedFabrics =
                      !hasManufacturerOrderedFabrics
                  "
                >
                  <v-chip
                    label
                    small
                    style="max-width: fit-content"
                    dark
                    class="grey darken-2 mb-2 mt-1 pointer"
                  >
                    Manufacturer Ordered
                  </v-chip>
                  <div class="font-weight-bold grey--text text--darken-2 mb-1">
                    {{ manu.name }} orders fabric for you
                  </div>
                  <div>
                    {{ manu.name }} orders fabrics from specific third-party
                    mills and fabric distributors on your behalf without the
                    need for fabric purchase orders.
                  </div>
                </div>
              </div>
              <!-- List Providers -->
              <v-slide-y-reverse-transition>
                <v-card
                  outlined
                  v-if="hasManufacturerOrderedFabrics"
                  class="ml-14 mb-6"
                >
                  <v-card-text>
                    <div class="mb-4">
                      Which suppliers does {{ manu.name }} order for you?
                    </div>
                    <v-list
                      v-if="manu.manufacturerFabrics.length"
                      class="pt-0 pb-4"
                      max-width="250"
                      dense
                    >
                      <v-list-item
                        v-for="fab in manu.manufacturerFabrics"
                        :key="fab.id"
                        class="pl-0"
                      >
                        <v-list-item-content class="d-flex flex-row py-0">
                          <div style="max-width: fit-content">
                            {{ fab.fabricSource.name }}
                          </div>
                          <div class="ml-auto" style="max-width: fit-content">
                            <!-- <v-btn icon color="primary" @click="handleClickEdit(fab)">
                          <v-icon size="15">mdi-pencil-outline</v-icon>
                        </v-btn> -->
                            <v-btn
                              icon
                              color="error"
                              @click="removeFabricSource(fab)"
                            >
                              <v-icon size="15">mdi-trash-can-outline</v-icon>
                            </v-btn>
                          </div>
                        </v-list-item-content>
                      </v-list-item>
                    </v-list>
                    <div class="mt-1 mb-2" style="max-width: 240px">
                      <v-form
                        ref="form"
                        autocomplete="off"
                        v-model="valid"
                        lazy-validation
                      >
                        <v-autocomplete
                          :items="sortedArray"
                          item-text="name"
                          item-value="id"
                          placeholder="Add Fabric Supplier"
                          v-model="fabricSourceId"
                          outlined
                          dense
                          @keydown.enter.prevent="handleEnter"
                          @change="selectFabricSource"
                          :search-input.sync="searchInput"
                          prepend-inner-icon="mdi-plus"
                          :hide-no-data="!searchInput"
                          tabindex="1"
                          append-icon=""
                          ref="fabricSourceInput"
                          hide-details
                          :rules="[
                            () =>
                              !fabricSourceAlreadyExisting ||
                              'This fabric supplier has already been added',
                          ]"
                        >
                          <template v-slot:no-data>
                            <v-list dense class="py-0">
                              <v-list-item>
                                <v-list-item-content>
                                  <v-list-item-title
                                    style="
                                      display: flex;
                                      align-items: center;
                                      gap: 16px;
                                    "
                                  >
                                    <div>Fabric supplier not found.</div>
                                  </v-list-item-title>
                                </v-list-item-content>
                              </v-list-item>
                            </v-list>
                          </template>
                        </v-autocomplete>
                      </v-form>
                    </div>
                  </v-card-text>
                </v-card>
              </v-slide-y-reverse-transition>
              <!-- CMT Switch -->
              <div class="d-flex flex-row">
                <v-switch
                  v-model="hasCMTFabrics"
                  inset
                  dense
                  hide-details
                  class="mt-1 pt-0"
                  color="primary darken-1"
                ></v-switch>
                <div
                  class="d-flex flex-column cursor-pointer"
                  @click="hasCMTFabrics = !hasCMTFabrics"
                >
                  <v-chip
                    label
                    small
                    style="max-width: fit-content"
                    dark
                    class="grey darken-2 mb-2 mt-1 pointer"
                  >
                    Purchase Order Required
                  </v-chip>
                  <div class="font-weight-bold grey--text text--darken-2 mb-1">
                    You order fabric directly from fabric suppliers using
                    purchase orders
                  </div>
                  <div class="explainer-text">
                    You send purchase orders to your mills and fabric
                    distributors to be shipped to
                    {{ manu.name }} for CMT production.
                    <div class="mt-3">
                      <router-link class="underline" to="/settings?tab=fabrics">
                        CMT fabrics are managed in the CMT Fabric Supplier
                        settings
                      </router-link>
                      .
                    </div>
                  </div>
                </div>
              </div>
              <div class="mt-10">
                <v-btn depressed @click="saveSettings()">Save</v-btn>
              </div>
            </v-card-text>
          </v-col>
        </v-row>

        <v-divider class="ml-6"></v-divider>
        <v-row class="pt-5 pb-7">
          <v-col class="col-md-5">
            <v-card-title class="pb-2">Fabric Fields</v-card-title>
            <v-card-text class="pt-0">
              Select which fabric fields are displayed, and which fields are
              required.
            </v-card-text>
          </v-col>
          <v-col class="col-md-7">
            <v-card-text class="pb-10 overflow-card">
              <v-list class="py-0">
                <v-list-item class="px-0 list-item-border-bottom">
                  <v-list-item-content>
                    <v-tooltip v-model="show" bottom nudge-top="14">
                      <template v-slot:activator="{ on, attrs }">
                        <div
                          v-on="on"
                          v-bind="attrs"
                          class="disable-tooltip-wrapper"
                        >
                          <v-checkbox
                            v-model="fabSupplier"
                            label="Supplier"
                            class="mt-0 pt-0 disable-tooltip-wrapper"
                            hide-details
                            disabled
                            color="grey"
                          ></v-checkbox>
                        </div>
                      </template>
                      <span>Supplier field cannot be changed</span>
                    </v-tooltip>
                  </v-list-item-content>
                  <v-list-item-content>
                    <v-slide-x-transition>
                      <v-checkbox
                        v-if="fabSupplier"
                        v-model="fabSupplierRequired"
                        label="Required"
                        class="mt-0 pt-0"
                        hide-details
                        color="error"
                      ></v-checkbox>
                    </v-slide-x-transition>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item
                  class="px-0 list-item-border-bottom"
                  :class="{ 'disable-row': !fabCollection }"
                >
                  <v-list-item-content>
                    <v-checkbox
                      v-model="fabCollection"
                      label="Collection"
                      class="mt-0 pt-0"
                      hide-details
                    ></v-checkbox>
                  </v-list-item-content>
                  <v-list-item-content>
                    <v-slide-x-transition>
                      <v-checkbox
                        v-if="fabCollection"
                        v-model="fabCollectionRequired"
                        label="Required"
                        class="mt-0 pt-0"
                        hide-details
                        color="error"
                      ></v-checkbox>
                    </v-slide-x-transition>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item class="px-0 list-item-border-bottom">
                  <v-list-item-content>
                    <v-tooltip v-model="show1" bottom nudge-top="14">
                      <template v-slot:activator="{ on, attrs }">
                        <div
                          v-on="on"
                          v-bind="attrs"
                          class="disable-tooltip-wrapper"
                        >
                          <v-checkbox
                            v-model="fabNumber"
                            label="Fabric #"
                            class="mt-0 pt-0 disable-tooltip-wrapper"
                            hide-details
                            disabled
                            color="grey"
                          ></v-checkbox>
                        </div>
                      </template>
                      <span>Fabric # field cannot be changed</span>
                    </v-tooltip>
                  </v-list-item-content>
                  <v-list-item-content>
                    <v-slide-x-transition>
                      <v-checkbox
                        v-model="fabNumberRequired"
                        label="Required"
                        class="mt-0 pt-0"
                        hide-details
                        color="error"
                      ></v-checkbox>
                    </v-slide-x-transition>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item
                  class="px-0 list-item-border-bottom"
                  :class="{ 'disable-row': !fabDesc }"
                >
                  <v-list-item-content>
                    <v-checkbox
                      v-model="fabDesc"
                      label="Description"
                      class="mt-0 pt-0"
                      hide-details
                    ></v-checkbox>
                  </v-list-item-content>
                  <v-list-item-content>
                    <v-slide-x-transition>
                      <v-checkbox
                        v-if="fabDesc"
                        v-model="fabDescRequired"
                        label="Required"
                        class="mt-0 pt-0"
                        hide-details
                        color="error"
                      ></v-checkbox>
                    </v-slide-x-transition>
                  </v-list-item-content>
                </v-list-item>

                <v-list-item
                  class="px-0 list-item-border-bottom"
                  :class="{ 'disable-row': !fabComposition }"
                >
                  <v-list-item-content>
                    <v-checkbox
                      v-model="fabComposition"
                      label="Composition"
                      class="mt-0 pt-0"
                      hide-details
                    ></v-checkbox>
                  </v-list-item-content>
                  <v-list-item-content>
                    <v-slide-x-transition>
                      <v-checkbox
                        v-if="fabComposition"
                        v-model="fabCompositionRequired"
                        label="Required"
                        class="mt-0 pt-0"
                        hide-details
                        color="error"
                      ></v-checkbox>
                    </v-slide-x-transition>
                  </v-list-item-content>
                </v-list-item>

                <v-list-item
                  class="px-0 align-start d-flex flex-row"
                  :class="{ 'disable-row': !fabLength }"
                >
                  <v-list-item-content class="d-flex align-self-start">
                    <v-checkbox
                      v-model="fabLength"
                      label="Length"
                      class="mt-0"
                      hide-details
                    ></v-checkbox>
                    <v-slide-y-transition>
                      <div
                        v-if="
                          fabLength &&
                          hasManufacturerOrderedFabrics &&
                          hasCMTFabrics
                        "
                      >
                        <v-radio-group
                          dense
                          hide-details
                          class="pt-0 mt-2"
                          v-model="fabLengthDisplayType"
                        >
                          <v-radio
                            :value="0"
                            label="Show Length for 'Purchase Order Required'  only"
                            color="primary"
                          ></v-radio>
                          <v-radio
                            :value="1"
                            label="Show Length for both 'Manufacturer Ordered' and 'Purchase Order Required'"
                            color="primary"
                          ></v-radio>
                        </v-radio-group>
                      </div>
                    </v-slide-y-transition>
                  </v-list-item-content>
                  <v-list-item-content class="d-flex align-self-start">
                    <v-slide-x-transition>
                      <v-checkbox
                        v-if="fabLength"
                        v-model="fabLengthRequired"
                        label="Required"
                        class="mt-0"
                        hide-details
                        color="error"
                      ></v-checkbox>
                    </v-slide-x-transition>
                    <v-slide-y-transition>
                      <div
                        v-if="
                          fabLength &&
                          fabLengthDisplayType &&
                          fabLengthRequired &&
                          hasCMTFabrics &&
                          (hasManufacturerFabrics ||
                            hasManufacturerOrderedFabrics)
                        "
                      >
                        <v-radio-group
                          dense
                          hide-details
                          class="pt-0 mt-2"
                          v-model="fabLengthRequiredType"
                        >
                          <v-radio
                            :value="0"
                            label="Make required for 'Purchase Order Required' only"
                            color="error"
                          ></v-radio>
                          <v-radio
                            :value="1"
                            label="Make required for both 'Manufacturer Ordered' and 'Purchase Order Required'"
                            color="error"
                          ></v-radio>
                        </v-radio-group>
                      </div>
                    </v-slide-y-transition>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
              <div class="mt-8">
                <v-btn depressed @click="saveSettings()">Save</v-btn>
              </div>
            </v-card-text>
          </v-col>
        </v-row>
      </template>
    </v-card>
    <!-- <AddManufacturerFabricModal
      ref="fabricModal"
      :manuId="manu.id"
      :existingFabrics="manu.manufacturerFabrics"
      @updated="updateInfo"
    /> -->
  </div>
</template>

<script lang="ts">
  // import AddManufacturerFabricModal from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerFabricModal.vue";
  import { mapGetters } from 'vuex';
  // import { openSupportSite } from "@/utils/supportSite.js";
  export default {
    // components: {
    //   AddManufacturerFabricModal,
    // },
    props: {
      manu: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        hasCMTFabrics: true,
        hasManufacturerFabrics: true,
        hasManufacturerOrderedFabrics: true,
        showFabricSourceList: false,
        showFabricSection: false,
        fabSupplier: true,
        fabSupplierRequired: false,
        fabCollection: false,
        fabCollectionRequired: false,
        fabNumber: true,
        fabNumberRequired: false,
        fabDesc: true,
        fabDescRequired: false,
        fabComposition: false,
        fabCompositionRequired: false,
        fabLength: true,
        fabLengthRequired: false,
        fabLengthRequiredType: 0,
        fabLengthDisplayType: 0,
        show: false,
        show1: false,
        curFabricSource: null,
        valid: false,
        searchInput: '',
        fabricSourceId: null,
        fabricSources: [],
        isAllowFabric: true,
        fabricCount: 2,
      };
    },
    mounted() {
      this.hasCMTFabrics = this.manu.hasCMTFabrics;
      this.hasManufacturerFabrics = this.manu.hasManufacturerFabrics;
      this.hasManufacturerOrderedFabrics =
        this.manu.hasManufacturerOrderedFabrics;
      this.showFabricSourceList = this.hasManufacturerOrderedFabrics;
      this.showFabricSection = this.manu.isAllowFabric;
      this.isAllowFabric = this.manu.isAllowFabric;
      this.fabricCount = this.manu.fabricCount;
      this.fabLengthDisplayType =
        this.hasManufacturerOrderedFabrics && this.hasCMTFabrics ? 0 : 1;

      try {
        const fabricFieldOption = JSON.parse(this.manu.fabricFieldOption);
        this.fabSupplier = fabricFieldOption.fabSupplier;
        this.fabSupplierRequired = fabricFieldOption.fabSupplierRequired;
        this.fabCollection = fabricFieldOption.fabCollection;
        this.fabCollectionRequired = fabricFieldOption.fabCollectionRequired;
        this.fabNumber = fabricFieldOption.fabNumber;
        this.fabNumberRequired = fabricFieldOption.fabNumberRequired;
        this.fabDesc = fabricFieldOption.fabDesc;
        this.fabDescRequired = fabricFieldOption.fabDescRequired;
        this.fabComposition = fabricFieldOption.fabComposition;
        this.fabCompositionRequired = fabricFieldOption.fabCompositionRequired;
        this.fabLength = fabricFieldOption.fabLength;
        this.fabLengthRequired = fabricFieldOption.fabLengthRequired;
        this.fabLengthRequiredType = fabricFieldOption.fabLengthRequiredType;
        this.fabLengthDisplayType = fabricFieldOption.fabLengthDisplayType;
      } catch (error) {
        console.error('Failed to parse fabric option', error);
      }
      this.fetchFabricSources();
      this.$root.$on('update-fabrics', () => {
        this.$forceUpdate();
      });
    },
    computed: {
      ...mapGetters(['storeId']),
      hasSupplier() {
        return this.hasCMTFabrics || this.hasManufacturerOrderedFabrics;
      },
      hasError() {
        return !this.fabricSourceId;
      },
      sortedArray() {
        function compare(a, b) {
          if (a.name < b.name) return -1;
          if (a.name > b.name) return 1;
          return 0;
        }
        let searchResult = [];
        if (this.searchInput) {
          searchResult = this.fabricSources.filter((f) =>
            f.name.toLowerCase().includes(this.searchInput.toLowerCase())
          );
        }
        return searchResult.slice(0, 4).sort(compare);
      },
      fabricSourceAlreadyExisting() {
        return (
          this.fabricSourceId &&
          this.manu.manufacturerFabrics.some(
            (el) => el.fabricSource.id == this.fabricSourceId
          )
        );
      },
    },
    watch: {
      hasSupplier() {
        this.fabSupplier = this.hasSupplier;
      },
    },
    methods: {
      async saveSettings() {
        const vm = this;
        try {
          const payload = {
            storeId: vm.storeId,
            hasCMTFabrics: vm.hasCMTFabrics,
            hasManufacturerFabrics: vm.hasManufacturerFabrics,
            hasManufacturerOrderedFabrics: vm.hasManufacturerOrderedFabrics,
            fabricFieldOption: JSON.stringify({
              fabSupplier: vm.fabSupplier,
              fabSupplierRequired: vm.fabSupplierRequired,
              fabCollection: vm.fabCollection,
              fabCollectionRequired: vm.fabCollectionRequired,
              fabNumber: vm.fabNumber,
              fabNumberRequired: vm.fabNumberRequired,
              fabDesc: vm.fabDesc,
              fabDescRequired: vm.fabDescRequired,
              fabComposition: vm.fabComposition,
              fabCompositionRequired: vm.fabCompositionRequired,
              fabLength: vm.fabLength,
              fabLengthRequired: vm.fabLengthRequired,
              fabLengthRequiredType: vm.fabLengthRequiredType,
              fabLengthDisplayType: vm.fabLengthDisplayType,
            }),
            isAllowFabric: vm.isAllowFabric,
            fabricCount: vm.fabricCount,
          };
          await vm.$http.put(
            '/manufacturers/fabric-option/' + vm.manu.id,
            payload
          );
          vm.showFabricSourceList = vm.hasManufacturerOrderedFabrics;
          vm.showFabricSection = vm.isAllowFabric;

          const obj = {
            message: 'Fabric option updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleShowSupplierModal() {
        this.$refs.fabricModal.open();
      },
      updateInfo() {
        this.$root.$emit('update-manu');
      },
      async fetchFabricSources() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/store/${this.storeId}`
          );
          resp.data.sort((fs1, fs2) => {
            if (fs1.name < fs2.name) {
              return -1;
            } else if (fs1.name > fs2.name) {
              return 1;
            }
            return 0;
          });
          this.fabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async removeFabricSource(item) {
        const vm = this;
        try {
          await vm.$http.delete(`/manufacturers/fabrics/${item.id}`);

          const obj = {
            message: 'Fabric source deleted',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.updateInfo();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleClickEdit(item) {
        this.$refs.fabricModal.open(item);
      },
      handleEnter() {},
      async selectFabricSource() {
        const vm = this;

        if (
          vm.$refs.form.validate() &&
          vm.fabricSourceId &&
          !vm.fabricSourceAlreadyExisting
        ) {
          try {
            vm.savingFabricSource = true;
            await vm.$http.post(
              `/manufacturers/fabrics/${vm.storeId}/${vm.manu.id}/${vm.fabricSourceId}`
            );
            const obj = {
              message: 'Fabric supplier added',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.$root.$emit('update-manu');
            vm.fabricSourceId = null;
          } catch (error) {
            const obj = {
              message: 'Already existing fabric source',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingFabricSource = false;
        }
      },
      handlePlus() {
        if (this.fabricCount == 3) {
          return;
        }
        this.fabricCount++;
      },
      handleMinus() {
        if (this.fabricCount == 1) {
          return;
        }
        this.fabricCount--;
      },
      handleAllowFabricChange() {
        if (this.isAllowFabric) {
          this.fabricCount = 2;
        } else {
          this.fabricCount = 0;
        }
      },
    },
  };
</script>
<style scoped lang="scss">
  .overflow-card,
  .overflow-card * {
    overflow: visible;
  }

  .v-list-item::v-deep {
    min-height: 40px;

    .v-list-item__content {
      padding-top: 4px;
      padding-bottom: 4px;
    }
  }

  .disable-tooltip-wrapper {
    max-width: fit-content;
  }
</style>
