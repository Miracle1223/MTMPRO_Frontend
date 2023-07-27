<template>
  <div>
    <v-card ref="options" flat>
      <v-row>
        <v-col class="col-md-5">
          <v-card-title class="pt-6 pb-2">Available Fabrics</v-card-title>
          <v-card-text class="pt-0 pb-10">
            Decide if users can select manufacturer supplied fabrics, or CMT
            fabrics for this manufacturer.
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pt-6 pb-10">
            <v-radio-group
              dense
              hide-details
              class="pt-0 mt-2"
              v-model="availableFabrics"
              ><v-radio
                :value="0"
                label="Manufacturer Supplied and CMT Fabrics"
                color="primary"
              >
              </v-radio>
              <v-radio
                :value="1"
                label="Manufacturer Supplied Only"
                color="primary"
              >
              </v-radio>
              <v-radio :value="2" label="CMT Fabrics Only" color="primary">
              </v-radio>
            </v-radio-group>
            <div class="mt-4">
              <v-btn depressed @click="saveSettings()"> Save </v-btn>
            </div>
            <div class="mt-4 explainer" style="min-height: 58px">
              <v-fade-transition mode="out-in">
                <!-- <span v-if="availableFabrics === 0" :key="3">
                  Hide 'Fabric Supplier' field when creating garments, and
                  always show the fabric supplier as "Manufacturer" on finished
                  PDF orders.
                </span> -->
                <span v-if="availableFabrics === 1" :key="1">
                  Completely hide the 'Supplier' field when creating new
                  garments, and always show the fabric supplier as "Manufacturer
                  Supplied" on the finished PDF.
                </span>
                <span v-else-if="availableFabrics === 2" :key="2">
                  Hide 'Manufacturer Supplied' fabric option, and display only
                  CMT fabric suppliers.
                </span>
              </v-fade-transition>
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
                    <div v-if="fabLengthRequired && availableFabrics === 2">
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
            <div class="mt-4">
              <v-btn depressed @click="saveSettings()"> Save </v-btn>
            </div>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
  </div>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
export default {
  components: {},
  props: {
    manu: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      availableFabrics: 2,
      fabSupplier: this.availableFabrics === 0 || this.availableFabrics === 1,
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
    };
  },
  watch: {
    availableFabrics(newVal) {
      this.fabSupplier = newVal === 0;
    },
  },
  mounted() {
    this.availableFabrics = this.manu.option;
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
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    async saveSettings() {
      const vm = this;
      try {
        const payload = {
          storeId: vm.storeId,
          option: vm.availableFabrics,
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
