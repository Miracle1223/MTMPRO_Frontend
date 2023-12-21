<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    width="1000"
    content-class="dialog-height"
  >
    <v-card height="600">
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="
          reset();
          resetManf();
        "
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>

      <v-stepper class="pb-5" v-model="formStep" style="box-shadow: none">
        <v-stepper-header>
          <v-stepper-step step="1" :complete="formStep > 1">
            Manufacturer
            <v-fade-transition>
              <v-card-text
                class="pa-0 mt-1 step-subtitle"
                v-if="formStep > 1"
                >{{ manufacturerName }}</v-card-text
              >
            </v-fade-transition>
          </v-stepper-step>

          <v-divider></v-divider>

          <v-stepper-step :complete="formStep > 2" step="2">
            Order Forms
          </v-stepper-step>

          <v-divider></v-divider>

          <v-stepper-step :complete="formStep > 3" step="3">
            Fabric Options </v-stepper-step
          ><v-divider></v-divider>
          <v-stepper-step :complete="formStep > 3" step="4">
            Shipping
          </v-stepper-step>
        </v-stepper-header>

        <v-stepper-items>
          <v-stepper-content step="1">
            <v-card-text>
              <!-- Search -->
              <div class="mb-2">Which manufacturer would you like to add?</div>
              <div>
                <v-autocomplete
                  clearable
                  style="max-width: 350px"
                  outlined
                  hide-details
                  @blur.prevent
                  v-model="manufacturerId"
                  :items="sortedArray"
                  @change="garmentTypeId = []"
                  :search-input.sync="searchInput"
                  prepend-inner-icon="mdi-magnify"
                  :placeholder="
                    'Search ' + manufacturers.length + ' manufacturers'
                  "
                  :hide-no-data="!searchInput"
                  no-data-text="Manufacturer not found"
                  autofocus
                  item-text="name"
                  item-value="id"
                  item-disabled="isDisabled"
                >
                  <template v-slot:append>
                    <v-slide-y-reverse-transition>
                      <div v-if="searchInput && !manufacturerId">
                        {{ displayedItemCount }} displayed
                      </div>
                      <!-- <div v-else-if="loading">Loading...</div> -->
                    </v-slide-y-reverse-transition>
                  </template>
                  <template v-slot:no-data>
                    <v-list dense class="py-0">
                      <v-list-item>
                        <v-list-item-content>
                          <v-list-item-title>
                            Manufacturer not found
                          </v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </v-list>
                  </template>
                  <template v-slot:item="data">
                    <v-list dense class="py-0 w-100">
                      <v-list-item class="px-0 d-flex align-center">
                        <v-list-item-content>
                          <v-list-item-title
                            class="justify-start d-flex align-center"
                            >{{ data.item.name }}
                          </v-list-item-title>
                        </v-list-item-content>
                        <div>
                          <v-chip
                            x-small
                            label
                            class="ml-2"
                            v-if="
                              existingVerifiedManufacturer.includes(
                                data.item.name
                              )
                            "
                            >Already Added</v-chip
                          >
                        </div>
                      </v-list-item>
                    </v-list>
                  </template>
                </v-autocomplete>
              </div>
              <!-- Conditional API Validation -->
              <v-card
                class="mt-6 mb-3"
                style="width: fit-content; border: 2px solid seagreen"
                outlined
              >
                <v-card-text class="px-4">
                  <div class="mb-3">
                    <div class="font-weight-bold success--text">
                      <v-icon
                        color="success"
                        size="24px"
                        class="mr-2"
                        style="margin-top: -3px"
                        >mdi-account-check-outline</v-icon
                      >Account validation is required
                    </div>
                    <div class="mt-1">
                      Please enter your portal credentials provided by
                      {{ manufacturerName }}
                    </div>
                  </div>
                  <div class="d-flex align-center mt-4">
                    <v-text-field
                      outlined
                      style="max-width: 167px"
                      label="Username"
                    ></v-text-field>
                    <v-text-field
                      class="ml-4"
                      outlined
                      style="max-width: 167px"
                      label="Password"
                    ></v-text-field>
                  </div>
                  <v-btn dark elevation="0" color="success" class="mt-4"
                    >Validate</v-btn
                  >
                </v-card-text>
              </v-card>
              <!-- Custom Name -->
              <div class="mt-12 mb-3">
                Would you like to give {{ manufacturerName }} a custom name in
                MTMPRO?
              </div>
              <div>
                <v-text-field
                  outlined
                  style="max-width: 350px"
                  hide-details
                  placeholder="Custom Name (Optional)"
                ></v-text-field>
              </div>
              <!-- Custom Name -->
              <div class="mt-12 mb-3">
                Should we automatically generate an order number for each
                garment?
              </div>
              <div>
                <v-switch
                  dense
                  inset
                  color="primary darken-1"
                  label="Use automatic numbering"
                  :value="true"
                ></v-switch>
              </div>
            </v-card-text>
          </v-stepper-content>

          <v-stepper-content step="2">
            <v-card-text class="pa-0" v-if="!isVerified" id="add-garments">
              Which order forms would you like to add and customize for
              {{ manufacturerName }}?
            </v-card-text>
            <v-card-text class="pt-2 pb-10" v-else id="preloaded">
              Good news! MTMPRO will automatically load all of the necessary
              forms for this manufacturer. Click "Add Forms" to continue.
            </v-card-text>
            <v-row v-if="!isVerified">
              <v-col
                v-for="(column, columnIndex) in garmentArray"
                :key="columnIndex"
                class="py-0"
              >
                <div v-for="(gt, index) in column" :key="index" class="py-0">
                  <div class="garment-item d-inline-block" v-if="gt">
                    <template v-if="gt.separator">
                      <v-card-subtitle class="caps px-0 pt-8 pb-2">{{
                        gt.name
                      }}</v-card-subtitle>
                    </template>
                    <template v-else>
                      <v-checkbox
                        v-if="alreadyExist(gt)"
                        dense
                        v-model="selected"
                        :label="gt.name"
                        :disabled="!manufacturerId || alreadyExist(gt)"
                        hide-details
                        color="primary"
                      ></v-checkbox>
                      <v-checkbox
                        v-else
                        dense
                        v-model="garmentTypeId"
                        :value="gt.id"
                        :label="gt.name"
                        hide-details
                        color="primary"
                      ></v-checkbox>
                    </template>
                  </div>
                </div>
              </v-col>
            </v-row>
            <div>
              <v-btn
                elevation="0"
                color="primary"
                @click="createForm"
                :loading="creating"
                class="mr-2"
                :disabled="
                  !manufacturerId ||
                  (!isVerified && !garmentTypeId.length) ||
                  !isMfrLimited
                "
              >
                Add Manufacturer
              </v-btn>
              <v-btn text @click="formStep = 1">Go Back</v-btn>
            </div>
          </v-stepper-content>
        </v-stepper-items>
      </v-stepper>
      <v-card-actions>
        <div class="mt-6">
          <v-btn
            color="primary"
            elevation="0"
            :disabled="
              manufacturerId == null || manufacturerId == '' || manfAlreadyExist
            "
            @click="formStep = 2"
            class="mr-2"
          >
            <!-- :disabled="garmentTypes.length && !loading && (manufacturerId != null)" -->
            Next
          </v-btn>
          <v-btn
            text
            @click="
              reset();
              resetManf();
            "
          >
            Cancel
          </v-btn>
        </div>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import Axios from "axios";
import { formInputRules } from "@/utils/utils.js";
export default {
  props: {
    activator: String,
    existingforms: {
      type: Array,
    },
  },
  data() {
    return {
      formStep: 1,
      steps: 2,
      mfrSelected: false,
      dialog: false,
      manufacturers: [],
      garmentTypes: [],
      manufacturerId: null,
      manufacturerName: null,
      garmentTypeId: [],
      creating: false,
      rules: formInputRules,
      loading: false,
      selected: true,
      searchInput: "",
      isGlobalAdmin: false,
      isVerified: false,
      existingVerifiedManufacturer: [],
      manfAlreadyExist: false,
      selectedManufacturer: null,
    };
  },
  mounted() {
    // Set initial loading state to false when the component is created
    this.loading = false;
  },
  computed: {
    ...mapGetters(["storeId", "isMfrLimited"]),
    //manufacturer list array
    sortedArray() {
      function compare(a, b) {
        return a.name.localeCompare(b.name);
      }

      let searchResult = [];
      if (this.searchInput) {
        const searchTerm = this.searchInput.toLowerCase();
        searchResult = this.manufacturers.filter((manufacturer) =>
          manufacturer.name.toLowerCase().includes(searchTerm)
        );
      }

      return searchResult
        .filter((el) => el.isSearchable)
        .sort(compare)
        .map((manufacturer) => ({
          ...manufacturer,
          isDisabled: this.existingVerifiedManufacturer.includes(
            manufacturer.name
          ),
        }));
    },
    popularArray() {
      return this.manufacturers
        .filter(
          (manufacturer) => manufacturer.id === 3 || manufacturer.id === 4
        )
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((manufacturer) => {
          const popMfrInfo = this.popMfrInfo[manufacturer.id];
          return {
            ...manufacturer,
            additionalText: popMfrInfo.text,
            imageUrl: popMfrInfo.imageUrl,
            pricePoint: popMfrInfo.pricePoint,
          };
        });
    },
    displayedItemCount() {
      return this.sortedArray.filter((manufacturer) =>
        this.shouldShow(manufacturer)
      ).length;
    },
    totalItemCount() {
      return this.manufacturers.length;
    },

    garmentArray() {
      const gta = this.garmentTypes;
      if (!gta.length) {
        return [];
      }

      return [
        [
          // Suits
          { separator: true, name: "Suits" },
          gta[0], // Jacket
          gta[1], // Vest
          gta[2], // Pants

          // Shirts
          { separator: true, name: "Shirts" },
          gta[3], // Shirt
          gta[4], // Shirt Jacket

          //Outerwear

          { separator: true, name: "Outerwear" },
          gta[5], // Overcoat
          gta[42], // Topcoat
          gta[7], // Leather Jacket
          gta[41], // Raincoat
          gta[6], // Outerwear
        ],
        [
          //Womens Suits
          { separator: true, name: "Womens Suits" },
          gta[13], //Womens Jacket
          gta[14], //Womens Vest
          gta[15], //Womens Pants
          gta[16], //Womens Skirt

          //Womens Shirts
          { separator: true, name: "Womens Shirts" },
          gta[18], // Womens Shirt
          gta[19], // Womens Blouse

          //Womens Outerwear
          { separator: true, name: "Womens Outerwear" },
          gta[20], // Womens Overcoat
          gta[21], // Womens Outerwear

          //Womens Specialty
          { separator: true, name: "Womens Specialty" },
          gta[17], // Womens Dress
          gta[44], // Womens Couture
          gta[22], // Womens Custom
        ],
        [
          //Casualwear
          { separator: true, name: "Casualwear" },
          gta[24], // Polo
          gta[43], // T-Shirt
          gta[8], // Knitwear
          gta[9], // Jeans
          gta[29], // Chinos
          gta[25], // Casual Pants
          gta[30], // Shorts

          //Accessories
          { separator: true, name: "Accessories" },
          gta[23], // Neckwear
          gta[35], // Pocket Square
          gta[11], // Gloves
          gta[12], // Hat
          gta[10], // Shoes
          gta[34], // Accessory
        ],
      ];
    },
  },
  methods: {
    shouldShow(manufacturer) {
      return !this.loading && this.matchesSearch(manufacturer);
    },
    matchesSearch(manufacturer) {
      return manufacturer.name
        .toLowerCase()
        .includes(this.searchInput.toLowerCase());
    },
    handleKeyDown(event) {
      // Prevent space as the first character
      if (event.key === " " && !this.searchInput) {
        event.preventDefault();
      }
    },
    selectManufacturer(manufacturer) {
      this.selectedManufacturer = manufacturer;
      this.manufacturerId = manufacturer.id;
      this.mfrSelected = true;
    },
    open() {
      this.dialog = true;
      this.existingforms.forEach((element) => {
        if (
          element.manufacturer.hasManagedForms &&
          !this.existingVerifiedManufacturer.includes(element.manufacturer.name)
        ) {
          this.existingVerifiedManufacturer.push(element.manufacturer.name);
        }
      });
    },
    resetManf() {
      this.manufacturerId = null;
      this.manufacturerName = null;
      this.isVerified = false;
    },
    reset() {
      this.manufacturers = [];
      this.garmentTypes = [];
      this.dialog = false;
      this.manufacturerId = null;
      this.garmentTypeId = [];
      this.manufacturerName = null;
      this.isVerified = false;
      this.mfrSelected = false;
      this.searchInput = null;
    },
    async createForm() {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      let data;
      if (this.$auth.isGlobalAdmin) {
        this.isGlobalAdmin = true;
      }

      if (this.isVerified) {
        data = {
          hasManagedForms: this.isVerified,
          storeId: vm.storeId,
          manufacturerId: vm.manufacturerId,
        };
      } else {
        data = {
          storeId: vm.storeId,
          manufacturerId: vm.manufacturerId,
          garmentTypeId: vm.garmentTypeId,
        };
      }

      // const resp = await vm.$http.post("/forms", data, options);
      vm.creating = true;
      try {
        const resp = await vm.$http.post("/forms", data);
        const obj = {
          message: this.manufacturerName + " order forms added",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.$emit("newForm", resp.data);
        vm.creating = false;
        vm.reset();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
        vm.reset();
        vm.creating = false;
      }
    },
    alreadyExist(gt) {
      const vm = this;
      const foundGarment = vm.existingforms.find((el) => {
        if (
          el.garmentType.id === gt.id &&
          el.manufacturer.id === vm.manufacturerId
        ) {
          return el;
        }
      });
      if (
        foundGarment &&
        foundGarment.manufacturer &&
        vm.manufacturerId === foundGarment.manufacturer.id
      ) {
        return true;
      } else {
        return false;
      }
    },
  },
  watch: {
    manufacturerId(value) {
      if (value) {
        const manufacturer = this.manufacturers.filter((el) => el.id === value);
        this.manufacturerName = manufacturer[0].name;
        this.isVerified = manufacturer[0].hasManagedForms;
        this.manfAlreadyExist = this.existingVerifiedManufacturer.includes(
          this.manufacturerName
        );
      } else {
        this.manufacturerName = null;
        this.isVerified = false;
      }
    },
    dialog: {
      async handler(open) {
        const vm = this;
        if (open) {
          vm.loading = true;
          const gtReq = vm.$http.get(`/garment-types`);
          const manuReq = vm.$http.get(
            `/manufacturers/new-form-manufacturers?storeId=${vm.storeId}`
          );
          Axios.all([gtReq, manuReq])
            .then(
              Axios.spread((gtResp, manuResp) => {
                vm.manufacturers = manuResp.data;
                vm.garmentTypes = gtResp.data.filter(
                  (el) => !el.garmentTypeData
                );
              })
            )
            .catch((errors) => {
              for (let err of errors) {
                const obj = {
                  message: err,
                  color: "error",
                };
                vm.$root.openSnackbar(obj);
              }
            })
            .finally(() => {
              vm.loading = false;
            });
        }
      },
    },
  },
};
</script>
<style lang="scss" scoped>
::v-deep .v-list-item--disabled {
  opacity: 0.5;
}
.v-input--checkbox::v-deep {
  margin-top: 1px;
  padding-top: 0;
  .v-input--selection-controls__ripple:before {
    display: none;
  }
}
.dialog-height::v-deep {
  height: 90vh !important;
}
</style>
