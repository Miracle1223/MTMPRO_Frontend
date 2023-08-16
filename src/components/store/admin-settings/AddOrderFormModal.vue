<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    fullscreen
    content-class="scroll-bar"
    transition="dialog-bottom-transition"
  >
    <v-card>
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
      <v-container>
        <v-card
          flat
          class="pr-5 pb-5 px-6"
          max-width="800"
          style="margin: 0 auto"
        >
          <!-- Begin Mfr Cards -->
          <!-- <v-row class="mb-8"
            ><v-col>
              <v-card
                ><v-card-text> here is the text </v-card-text></v-card
              > </v-col
            ><v-col></v-col><v-col></v-col
          ></v-row> -->

          <div class="mb-8">
            <v-slide-y-reverse-transition mode="out-in">
              <div v-if="!mfrSelected" key="1">
                <div>
                  <v-text-field
                    v-model="searchInput"
                    prepend-inner-icon="mdi-magnify"
                    placeholder="Search for any manufacturer"
                    autofocus
                  ></v-text-field>
                  <v-fade-transition leave-absolute>
                    <v-progress-circular
                      class="mt-2"
                      key="1"
                      v-if="loading"
                      indeterminate
                      size="40"
                      color="grey lighten-1"
                      width="2"
                    ></v-progress-circular>
                    <div v-else key="2">
                      <v-card-text class="px-0 pb-6" v-if="searchInput">
                        Showing {{ displayedItemCount }} out of
                        {{ totalItemCount }} items
                      </v-card-text>
                      <v-row>
                        <v-col
                          v-for="(manufacturer, index) in sortedArray"
                          :key="index"
                          cols="12"
                          sm="6"
                          md="6"
                        >
                          <v-fade-transition>
                            <v-card
                              @click="selectManufacturer(manufacturer)"
                              class="hover-card-outline selectable"
                            >
                              <v-card-title class="d-flex flex-row"
                                ><div>
                                  {{ manufacturer.name }}
                                </div>
                                <v-icon
                                  color="primary"
                                  size="22"
                                  class="ml-auto checkmark"
                                  >mdi-check-circle</v-icon
                                ></v-card-title
                              >
                              <v-card-text class="mfrCard pb-7">
                                <!-- <div class="font-weight-bold black--text mb-3">
                                  {{ manufacturer.name }}
                                </div> -->
                                <div class="mb-4">
                                  <v-card-subtitle
                                    class="caps pa-0"
                                    style="margin-bottom: -2px"
                                    >Website<v-icon
                                      size="13"
                                      color="grey"
                                      class="ml-1"
                                      style="margin-top: -1px"
                                      >mdi-open-in-new</v-icon
                                    ></v-card-subtitle
                                  >
                                  <div @click.stop @mousedown.stop>
                                    <a
                                      href="https://www.google.com"
                                      target="_blank"
                                      class="underline"
                                      >google.com</a
                                    >
                                  </div>
                                </div>
                                <div class="mb-4">
                                  <v-card-subtitle
                                    class="caps pa-0"
                                    style="margin-bottom: -2px"
                                    >Order Submission</v-card-subtitle
                                  >Portal entry required
                                </div>
                                <div v-if="manufacturer.hasManagedForms">
                                  <v-card-subtitle
                                    class="caps pa-0"
                                    style="margin-bottom: -2px"
                                    >MTMPRO Order Forms</v-card-subtitle
                                  >
                                  Preloaded non-customizable
                                </div>
                                <div v-else>
                                  <v-card-subtitle
                                    class="caps pa-0"
                                    style="margin-bottom: -2px"
                                    >MTMPRO Order Forms</v-card-subtitle
                                  >
                                  <div>Customizable</div>
                                </div>
                                <!-- <v-chip
                                  v-if="manufacturer.hasManagedForms"
                                  outlined
                                  small
                                  label
                                  color="success"
                                  class="ml-2"
                                >
                                  <v-icon size="16" color="success" class="mr-1"
                                    >mdi-check-decagram</v-icon
                                  >
                                  Preloaded Order Forms
                                </v-chip> -->
                              </v-card-text>
                              <!-- <v-card-actions
                                ><v-spacer></v-spacer
                                ><v-btn depressed class="pr-2"
                                  >Select<v-icon size="17" class="ml-1"
                                    >mdi-chevron-right</v-icon
                                  ></v-btn
                                ></v-card-actions
                              > -->
                            </v-card>
                          </v-fade-transition>
                        </v-col>
                      </v-row>
                    </div>
                  </v-fade-transition>
                </div>
              </div>
              <div v-else key="2">
                <v-card-title class="headline px-0">{{
                  manufacturerName
                }}</v-card-title>
                <v-card-text class="pa-0" v-if="!isVerified" id="add-garments">
                  Which order forms would you like to add and customize for
                  {{ manufacturerName }}?
                </v-card-text>
                <v-card-text class="pt-2 pb-10" v-else id="preloaded">
                  Good news! MTMPRO will automatically load all of the necessary
                  forms for this manufacturer. Click "Add Forms" to continue.
                </v-card-text>
                <v-row v-if="!isVerified">
                  <!-- Iterate over each column -->
                  <v-col
                    v-for="(column, columnIndex) in garmentArray"
                    :key="columnIndex"
                    class="py-0"
                  >
                    <!-- Iterate over each item in the current column -->
                    <div
                      v-for="(gt, index) in column"
                      :key="index"
                      class="py-0"
                    >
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
                <div class="pb-3">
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
                    Add Order Forms
                  </v-btn>
                  <v-btn @click="mfrSelected = false">back</v-btn>
                </div>
              </div>
            </v-slide-y-reverse-transition>
          </div>

          <!-- Begin Stepper -->
          <!-- <v-stepper
            class="pb-5"
            v-model="formStep"
            vertical
            style="box-shadow: none"
          >
            <v-stepper-step dark step="1" :complete="formStep > 1">
              Select a Manufacturer
              <v-fade-transition>
                <v-card-text
                  class="pa-0 mt-1 step-subtitle"
                  v-if="formStep > 1"
                  >{{ manufacturerName }}</v-card-text
                >
              </v-fade-transition>
            </v-stepper-step>
            <v-stepper-content step="1">
              <v-card-text class="pa-0"
                >Which manufacturer would you like to add order forms
                for?</v-card-text
              >
              <div class="mt-10 mb-5" style="max-width: 400px">
                <v-autocomplete
                  hide-details
                  autofocus
                  @blur.prevent
                  style="max-width: 600px"
                  outlined
                  prepend-inner-icon="mdi-magnify"
                  clearable
                  :items="sortedArray"
                  item-text="name"
                  item-value="id"
                  placeholder="Search for any manufacturer"
                  v-model="manufacturerId"
                  @change="garmentTypeId = []"
                  :search-input.sync="searchInput"
                  append-icon=""
                  :hide-no-data="
                    !searchInput || searchInput === manufacturerName
                  "
                  :rules="[
                    () =>
                      !(manfAlreadyExist && manufacturerId) ||
                      'This manufacturer already has all forms loaded',
                  ]"
                >
                  <template v-slot:no-data>
                    <v-list dense class="py-0">
                      <v-list-item>
                        <v-list-item-content>
                          <v-list-item-title>
                            Manufacturer not found
                            <span class="float-right">
                              <a
                                href="#"
                                @click="
                                  openSupportSite(
                                    'https://support.mtmpro.com/26'
                                  )
                                "
                                >Request to add a manufacturer</a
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
                  <template v-slot:item="data">
                    <v-list dense class="py-0 w-100">
                      <template>
                        <v-list-item class="px-0 d-flex align-center">
                          <v-list-item-content>
                            <v-list-item-title
                              >{{ data.item.name }}
                            </v-list-item-title>
                          </v-list-item-content>
                          <div
                            v-if="data.item.hasManagedForms"
                            class="d-flex justify-self-end"
                          >
                            <v-chip
                              style="cursor: pointer"
                              outlined
                              small
                              label
                              color="success"
                              class="px-2"
                            >
                              <v-icon size="16" color="success" class="mr-1"
                                >mdi-check-decagram</v-icon
                              >
                              Preloaded Order Forms</v-chip
                            >
                          </div>
                        </v-list-item>
                      </template>
                    </v-list>
                  </template>
                </v-autocomplete>
              </div>
               <div class="mb-5">
              <v-row
                ><v-col class="col-md-5">
                  <v-card elevation="2"
                    ><div class="d-flex px-3 pb-3 pt-2">
                      <v-avatar size="50" color="blue" class="mr-3 mt-1">
                        <img
                          src="https://scontent-iad3-2.xx.fbcdn.net/v/t39.30808-6/228397977_1573094543029796_7515549502173837145_n.png?_nc_cat=107&ccb=1-5&_nc_sid=09cbfe&_nc_ohc=BKbiVrFAZOIAX8Ux2mr&_nc_ht=scontent-iad3-2.xx&oh=00_AT8ioCBAcl9zrtvtqvjbKtBfNlJrkSe1oY1nBTPbvbyxSg&oe=624408D6"
                          alt="alt"
                        />
                      </v-avatar>
                      <div>
                        <div class="caption font-weight-bold">Kapra Fabrics</div>
                        <div class="caption hover-links">
                          <a
                            href="http://www.canvasapparelgroup.com"
                            target="_blank"
                            >kaprafabrics.com</a
                          >
                          <v-icon size="16" color="grey" class="ml-1"
                            >mdi-open-in-new</v-icon
                          >
                        </div>
                        <div>
                          <v-btn color="primary" outlined small class="mt-3"
                            >Load Source</v-btn
                          >
                        </div>
                      </div>
                    </div>
                  </v-card>
                </v-col></v-row
              >
            </div>
              <div class="mb-5">
                <v-btn
                  color="primary"
                  elevation="0"
                  :disabled="
                    manufacturerId == null ||
                    manufacturerId == '' ||
                    manfAlreadyExist
                  "
                  @click="formStep = 2"
                  class="mr-2"
                >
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
            </v-stepper-content>
            <v-stepper-step step="2">
              <span v-if="manufacturerId && formStep === 2"
                >Select Garments for {{ manufacturerName }}</span
              >
              <span v-else>Select Garments</span>
            </v-stepper-step>
            <v-stepper-content step="2">
              <v-card-text class="pa-0" v-if="!isVerified" id="add-garments">
                Which order forms would you like to add?
              </v-card-text>
              <v-card-text class="pt-2 pb-10" v-else id="preloaded">
                Good news! MTMPRO will automatically load all of the necessary
                forms for this manufacturer. Click "Add Forms" to continue.
              </v-card-text>
              <v-row>
                <v-col
                  v-for="(column, columnIndex) in garmentArray"
                  :key="columnIndex"
                  class="py-0"
                >
                  <v-col
                    v-for="(gt, index) in column"
                    :key="index"
                    class="py-0"
                  >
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
                          color="accent"
                        ></v-checkbox>
                        <v-checkbox
                          v-else
                          dense
                          v-model="garmentTypeId"
                          :value="gt.id"
                          :label="gt.name"
                          hide-details
                          color="accent"
                        ></v-checkbox>
                      </template>
                    </div>
                  </v-col>
                </v-col>
              </v-row>
              <div class="pb-3">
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
                  Add Order Forms
                </v-btn>
                <v-btn text @click="formStep = 1"> Back </v-btn>
              </div>
            </v-stepper-content>
          </v-stepper> -->
        </v-card>
      </v-container>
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
      mfrSelected: false,
      formStep: 1,
      steps: 2,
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
        searchResult = this.manufacturers.filter((word) =>
          word.name.toLowerCase().includes(searchTerm)
        );
      }

      return searchResult
        .filter((el) => el.isSearchable)
        .slice(0, 12)
        .sort(compare);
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
      if (!this.$auth.isGlobalAdmin) {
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
          ],
          [
            //Womens Specialty
            { separator: true, name: "Womens Specialty" },
            gta[17], // Womens Dress
            gta[44], // Womens Couture
            gta[22], // Womens Custom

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
      } else {
        return this.garmentTypes;
      }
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
      this.formStep = 1;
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
      this.formStep = 1;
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
    searchInput(newVal) {
      if (!newVal) {
        this.loading = false; // Hide loading spinner when searchInput is empty
        return;
      }

      this.loading = true;
      setTimeout(() => {
        this.loading = false;
      }, 2800); // 3 seconds delay
    },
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
.v-dialog__content::v-deep .scroll-bar {
  overflow-y: scroll !important;
}

.mfrCard {
  min-height: 134px;
}
.hover-card-outline {
  .checkmark {
    opacity: 0;
    transition: none;
    // margin-bottom: -8px;
  }
  &:hover .checkmark {
    opacity: 1;
    margin-bottom: 0px;
  }
}

.v-stepper::v-deep {
  .v-stepper__step--active {
    padding-bottom: 12px;
  }
  .v-stepper__content {
    padding-top: 0;
  }
}
.garment-list {
  -webkit-columns: 4;
  -moz-columns: 4;
  columns: 4;
  -webkit-column-gap: 0;
  -moz-column-gap: 0;
  column-gap: 0;
}
.garment-item {
  // &:hover {
  //   background: rgba(0, 0, 0, 0.05);
  // }
  border-radius: $border-radius-root;
  min-height: 26px;
  overflow: visible;
  min-width: -webkit-fill-available;
}
.v-input--checkbox::v-deep {
  margin-top: 1px;
  padding-top: 0;
  .v-input--selection-controls__ripple:before {
    display: none;
  }
}
</style>
