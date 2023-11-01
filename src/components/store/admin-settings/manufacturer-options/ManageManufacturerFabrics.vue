<template>
  <div>
    <v-card ref="options" flat>
      <v-row>
        <v-col class="col-md-5">
          <v-card-title class="pt-6 pb-2">Fabric Ordering</v-card-title>
          <v-card-text class="pt-0 pb-10">
            <p>
              Select how fabrics are ordered when creating garments for
              {{ manu.name }}.
              <a href="http://my.mtmpro.com/help/161" class="underline"
                >Learn more</a
              >
            </p>
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-7 pb-10">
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
                <div class="font-weight-bold grey--text text--darken-2 mb-1">
                  {{ manu.name }} supplies their own fabrics
                </div>
                <div>
                  {{ manu.name }} provides the fabrics and fabric numbers that
                  you choose from. This is common with large manufacturers and
                  shirt makers.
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
                  hasManufacturerOrderedFabrics = !hasManufacturerOrderedFabrics
                "
              >
                <div class="font-weight-bold grey--text text--darken-2 mb-1">
                  {{ manu.name }} orders fabrics for me
                </div>
                <div>
                  {{ manu.name }} will order fabrics from other fabric suppliers
                  on your behalf. If this option is saved, a special section
                  will appear below where you can add the specific fabric
                  suppliers that {{ manu.name }} will order from.
                </div>
              </div>
            </div>
            <!-- CMT Switch -->
            <div class="d-flex flex-row">
              <v-switch
                v-model="hasCMTFabrics"
                inset
                dense
                hide-details
                class="mt-1 pt-0"
                color="primary darken-1"
              >
              </v-switch>
              <div
                class="d-flex flex-column cursor-pointer"
                @click="hasCMTFabrics = !hasCMTFabrics"
              >
                <div class="font-weight-bold grey--text text--darken-2 mb-1">
                  I send fabric purchase orders to my suppliers for CMT
                </div>
                <div class="explainer-text">
                  You are required to send a fabric purchase orders directly to
                  your mills and distributors to have the fabric shipped to the
                  manufacturer.
                </div>
              </div>
            </div>

            <div class="mt-10">
              <v-btn depressed @click="saveSettings()">Save</v-btn>
            </div>
          </v-card-text>
        </v-col>
      </v-row>
      <template v-if="showFabricSourceList">
        <v-divider class="ml-6"></v-divider>
        <v-row class="pt-5 pb-7">
          <v-col class="col-md-5">
            <v-card-title class="pb-2">Fabrics Suppliers</v-card-title>
            <v-card-text class="pt-0">
              Add the fabric suppliers that {{ manu.name }} can order for you.
            </v-card-text>
          </v-col>
          <v-col class="col-md-7">
            <v-card-text>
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
                  <v-list-item-content class="d-flex flex-row py-0"
                    ><div style="max-width: fit-content">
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
              <div class="mt-3" style="max-width: 220px">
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
                    label="Select fabric supplier"
                    v-model="fabricSourceId"
                    outlined
                    @keydown.enter.prevent="handleEnter"
                    @change="selectFabricSource"
                    :search-input.sync="searchInput"
                    prepend-inner-icon="mdi-magnify"
                    :hide-no-data="!searchInput"
                    tabindex="1"
                    append-icon=""
                    ref="fabricSourceInput"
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
                              <span>Fabric source not found</span>
                              <span class="float-right">
                                <a
                                  href="#"
                                  @click="
                                    openSupportSite(
                                      'https://support.mtmpro.com/26'
                                    )
                                  "
                                  >Request to add a fabric source</a
                                >
                                <v-icon size="16" color="grey" class="ml-1"
                                  >mdi-open-in-new</v-icon
                                >
                              </span>
                            </v-list-item-title>
                          </v-list-item-content>
                        </v-list-item>
                      </v-list>
                    </template>
                  </v-autocomplete>
                </v-form>
              </div>
            </v-card-text>
          </v-col>
        </v-row>
      </template>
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
                        ></v-checkbox></div></template
                    ><span>Supplier field cannot be changed</span></v-tooltip
                  >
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
                    ></v-checkbox> </v-slide-x-transition
                ></v-list-item-content>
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
                  ></v-checkbox
                ></v-list-item-content>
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
                        ></v-checkbox></div></template
                    ><span>Fabric # field cannot be changed</span></v-tooltip
                  >
                </v-list-item-content>
                <v-list-item-content
                  ><v-slide-x-transition>
                    <v-checkbox
                      v-model="fabNumberRequired"
                      label="Required"
                      class="mt-0 pt-0"
                      hide-details
                      color="error"
                    ></v-checkbox></v-slide-x-transition
                ></v-list-item-content>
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
                  ></v-checkbox
                ></v-list-item-content>
                <v-list-item-content
                  ><v-slide-x-transition>
                    <v-checkbox
                      v-if="fabDesc"
                      v-model="fabDescRequired"
                      label="Required"
                      class="mt-0 pt-0"
                      hide-details
                      color="error"
                    ></v-checkbox> </v-slide-x-transition
                ></v-list-item-content>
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
                <v-list-item-content
                  ><v-slide-x-transition>
                    <v-checkbox
                      v-if="fabComposition"
                      v-model="fabCompositionRequired"
                      label="Required"
                      class="mt-0 pt-0"
                      hide-details
                      color="error"
                    ></v-checkbox> </v-slide-x-transition
                ></v-list-item-content>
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
                  ></v-checkbox
                ></v-list-item-content>
                <v-list-item-content>
                  <v-slide-x-transition>
                    <v-checkbox
                      v-if="fabLength"
                      v-model="fabLengthRequired"
                      label="Required"
                      class="mt-0"
                      hide-details
                      color="error"
                    ></v-checkbox> </v-slide-x-transition
                  ><v-slide-y-transition>
                    <div
                      v-if="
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
                          label="CMT Fabrics Only"
                          color="error"
                        >
                        </v-radio>
                        <v-radio
                          :value="1"
                          label="Manufacturer Supplied and CMT Fabrics"
                          color="error"
                        >
                        </v-radio>
                      </v-radio-group></div
                  ></v-slide-y-transition>
                </v-list-item-content>
              </v-list-item>
            </v-list>
            <div class="mt-8">
              <v-btn depressed @click="saveSettings()"> Save </v-btn>
            </div>
          </v-card-text>
        </v-col>
      </v-row>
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
import { mapGetters } from "vuex";
import { openSupportSite } from "@/utils/supportSite.js";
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
      show: false,
      show1: false,
      curFabricSource: null,
      valid: false,
      searchInput: "",
      fabricSourceId: null,
      fabricSources: [],
    };
  },
  mounted() {
    this.hasCMTFabrics = this.manu.hasCMTFabrics;
    this.hasManufacturerFabrics = this.manu.hasManufacturerFabrics;
    this.hasManufacturerOrderedFabrics =
      this.manu.hasManufacturerOrderedFabrics;
    this.showFabricSourceList = this.hasManufacturerOrderedFabrics;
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
    } catch (error) {
      console.log("Failed to parse fabric option", error);
    }
    this.fetchFabricSources();
    this.$root.$on("update-fabrics", () => {
      this.$forceUpdate();
    });
  },
  computed: {
    ...mapGetters(["storeId"]),
    hasSupplier() {
      if (this.hasCMTFabrics || this.hasManufacturerOrderedFabrics) {
        return true;
      }
      return false;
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
    openSupportSite,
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
          }),
        };
        await vm.$http.put(
          "/manufacturers/fabric-option/" + vm.manu.id,
          payload
        );
        vm.showFabricSourceList = vm.hasManufacturerOrderedFabrics;

        const obj = {
          message: "Fabric option updated",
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
    handleShowSupplierModal() {
      this.$refs.fabricModal.open();
    },
    updateInfo() {
      this.$root.$emit("update-manu");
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
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async removeFabricSource(item) {
      const vm = this;
      try {
        await vm.$http.delete(`/manufacturers/fabrics/${item.id}`);

        const obj = {
          message: "Fabric source deleted",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.updateInfo();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
            message: "Fabric supplier added",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.$root.$emit("update-manu");
          vm.fabricSourceId = null;
        } catch (error) {
          const obj = {
            message: "Already existing fabric source",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingFabricSource = false;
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
