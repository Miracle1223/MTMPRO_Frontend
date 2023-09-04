<template>
  <div>
    <v-card ref="options" flat>
      <v-row>
        <v-col class="col-md-5">
          <v-card-title class="pt-6 pb-2">Fabric Ordering</v-card-title>
          <v-card-text class="pt-0 pb-10">
            <p>
              Choose which types of fabrics can be ordered when creating
              garments for {{ manu.name }}.
            </p>
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-6 pb-10">
            <v-switch
              v-model="hasManufacturerFabrics"
              inset
              dense
              hide-details
              class="mt-3 pt-0"
              color="primary darken-1"
            >
              <template v-slot:label>
                <div>
                  <div>Manufacturer Supplied Fabrics</div>
                  <div class="explainer-text">
                    {{ manu.name }} has their own line of fabrics that you
                    choose from. This is common with large manufacturers and
                    shirt makers.
                  </div>
                </div>
              </template>
            </v-switch>
            <!-- new switch -->
            <v-switch
              inset
              dense
              hide-details
              class="mt-3 pt-0"
              color="primary darken-1"
            >
              <template v-slot:label>
                <div>
                  <div>Manufacturer Ordered Fabrics</div>
                  <div class="explainer-text">
                    {{ manu.name }} will order fabrics from other fabric
                    suppliers on your behalf. Once this option is saved, you can
                    provide the specific fabric suppliers in the settings below.
                  </div>
                </div>
              </template></v-switch
            >
            <!-- CMT Switch -->
            <v-switch
              v-model="hasCMTFabrics"
              inset
              dense
              hide-details
              class="pt-0"
              color="primary darken-1"
            >
              <template v-slot:label>
                <div>
                  <div>CMT Fabrics</div>
                  <div class="explainer-text">
                    You are required to place a separate fabric purchase order
                    to have the required length of fabric shipped to the
                    manufacturer.
                  </div>
                </div>
              </template></v-switch
            >

            <!-- <div v-if="hasManufacturerFabrics" class="mt-5 ml-4">
              <v-radio-group
                v-model="hasOwnFabric"
                dense
                hide-details
                class="pt-0 mt-2"
              >
                <v-radio :value="1" color="primary" class="mb-2">
                  <template v-slot:label>
                    <div>
                      {{ manu.name }} has their own fabric line
                      <v-tooltip bottom max-width="250">
                        <template v-slot:activator="{ on }">
                          <v-icon
                            v-on="on"
                            class="ml-1"
                            size="15"
                            color="grey"
                            style="margin-top: -1px"
                            >mdi-information-outline</v-icon
                          >
                        </template>
                        <span
                          >The manufacturer provides its own swatch books and
                          fabric numbers. Commonly seen with shirt
                          manufacturers.</span
                        >
                      </v-tooltip>
                    </div>
                  </template>
                </v-radio>
                <v-radio :value="2" color="primary">
                  <template v-slot:label>
                    <div>
                      {{ manu.name }} orders fabrics for me from other suppliers
                      <v-tooltip bottom max-width="250">
                        <template v-slot:activator="{ on }">
                          <v-icon
                            v-on="on"
                            class="ml-1"
                            size="15"
                            color="grey"
                            style="margin-top: -1px"
                            >mdi-information-outline</v-icon
                          >
                        </template>
                        <span>
                          The manufacturer will order the fabric for you from
                          specific fabric suppliers, so you do not need to
                          generate a purchase order. You can select fabrics
                          directly from the fabric suppliers' swatch books
                          (e.g., Gladson).
                        </span>
                      </v-tooltip>
                    </div>
                  </template>
                </v-radio>
              </v-radio-group>
            </div> -->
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
              <div class="mt-3">
                <v-btn elevation="1" @click="handleShowSupplierModal"
                  ><v-icon size="17" left>mdi-plus</v-icon> Add Fabric Supplier
                </v-btn>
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
                        hasManufacturerFabrics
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
    <AddManufacturerFabricModal
      ref="fabricModal"
      :manuId="manu.id"
      :existingFabrics="manu.manufacturerFabrics"
      @updated="updateInfo"
    />
  </div>
</template>

<script lang="ts">
import AddManufacturerFabricModal from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerFabricModal.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    AddManufacturerFabricModal,
  },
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
      hasOwnFabric: 1,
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
    };
  },
  mounted() {
    this.hasCMTFabrics = this.manu.hasCMTFabrics;
    this.hasManufacturerFabrics = this.manu.hasManufacturerFabrics;
    if (!this.hasManufacturerFabrics) {
      this.hasOwnFabric = 1;
    } else {
      this.hasOwnFabric = this.manu.hasOwnFabric;
    }
    this.showFabricSourceList = this.hasOwnFabric == 2;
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
    this.$root.$on("update-fabrics", () => {
      this.$forceUpdate();
    });
  },
  computed: {
    ...mapGetters(["storeId"]),
    hasSupplier() {
      if (
        this.hasCMTFabrics ||
        (this.hasManufacturerFabrics && this.hasOwnFabric == 2)
      ) {
        return true;
      }
      return false;
    },
  },
  watch: {
    hasSupplier() {
      this.fabSupplier = this.hasSupplier;
    },
    hasManufacturerFabrics() {
      if (!this.hasManufacturerFabrics) {
        this.hasOwnFabric = 1;
      }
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
          hasOwnFabric: vm.hasManufacturerFabrics ? vm.hasOwnFabric : 1,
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
        if (vm.hasOwnFabric == 2) {
          vm.showFabricSourceList = true;
        } else {
          vm.showFabricSourceList = false;
        }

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
