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
                    @keydown="handleKeyDown"
                  >
                  </v-text-field>
                  <v-fade-transition leave-absolute>
                    <div
                      v-if="loading && searchInput"
                      class="text-center"
                      key="1"
                    >
                      <v-progress-circular
                        class="mt-10"
                        indeterminate
                        color="grey lighten-2"
                        size="40"
                        width="2"
                      ></v-progress-circular>
                    </div>
                    <div v-else-if="!loading && searchInput" key="2">
                      <v-card-text class="px-0 pb-6">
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
                            <!-- Make v-card disabled if mfr already exists -->
                            <v-card
                              @click="selectManufacturer(manufacturer)"
                              class="hover-card-outline selectable"
                              :outlined="
                                existingVerifiedManufacturer.includes(
                                  manufacturer.name
                                )
                              "
                              :class="{
                                'elevation-0':
                                  existingVerifiedManufacturer.includes(
                                    manufacturer.name
                                  ),
                              }"
                              :disabled="
                                existingVerifiedManufacturer.includes(
                                  manufacturer.name
                                )
                              "
                            >
                              <div class="d-flex flex-row align-center">
                                <v-card-title>
                                  {{ manufacturer.name }}
                                </v-card-title>
                                <div
                                  v-if="
                                    existingVerifiedManufacturer.includes(
                                      manufacturer.name
                                    )
                                  "
                                  class="ml-auto pr-6"
                                >
                                  <v-card-text class="pa-0 font-italic"
                                    >Added</v-card-text
                                  >
                                </div>
                                <div v-else class="ml-auto pr-6">
                                  <v-icon
                                    color="primary"
                                    size="22"
                                    class="ml-auto checkmark"
                                    >mdi-check-circle</v-icon
                                  >
                                </div>
                              </div>
                              <v-card-text class="mfrCard pb-7">
                                <!-- <div class="mb-4">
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
                                </div> -->
                                <!-- <div class="mb-4">
                                  <v-card-subtitle
                                    class="caps pa-0"
                                    style="margin-bottom: -2px"
                                    >Order Submission</v-card-subtitle
                                  >Portal entry required/Emailed/Direct Connect
                                </div> -->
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
                              </v-card-text>
                            </v-card>
                          </v-fade-transition>
                        </v-col>
                      </v-row>
                    </div>
                    <div v-else key="3">
                      <!-- <v-card-title class="px-0 pb-6"> Popular </v-card-title> -->
                      <!-- <v-row>
                        <v-col
                          v-for="(manufacturer, index) in popularArray"
                          :key="index"
                          cols="12"
                          sm="12"
                          md="12"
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
                                <v-row>
                                  <v-col md="6">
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
                                    <div class="mt-4">
                                      <v-card-subtitle
                                        class="caps pa-0"
                                        style="margin-bottom: -2px"
                                        >2 Piece Suit CMT Price</v-card-subtitle
                                      >{{ manufacturer.pricePoint }}
                                    </div>
                                  </v-col>
                                  <v-col md="6"
                                    ><div>
                                      {{ manufacturer.additionalText }}
                                    </div>
                                    <div class="manufacturer-image">
                                      <img
                                        :src="manufacturer.imageUrl"
                                        alt="Manufacturer Image"
                                      />
                                    </div>
                                    <div class="mt-6"></div>
                                  </v-col>
                                </v-row>
                              </v-card-text>
                            </v-card>
                          </v-fade-transition>
                        </v-col>
                      </v-row> -->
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
                  <v-col
                    v-for="(column, columnIndex) in garmentArray"
                    :key="columnIndex"
                    class="py-0"
                  >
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
                <div class="mt-12 mb-6">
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
                  <v-btn text @click="mfrSelected = false">Go Back</v-btn>
                </div>
              </div>
            </v-slide-y-reverse-transition>
          </div>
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
      popMfrInfo: {
        3: {
          text: "YongZehng, or YZ, is has a reputation as the finest MTM garment made in China today. While billing and customer service practices may sometimes require patience, their production capability, handwork, and basted fitting processes are second to none on the continent.",
          imageUrl: "https://example.com/image3.jpg",
          pricePoint: "$645",
        },
        4: {
          text: "Additional information for manufacturer 4.",
          imageUrl: "https://example.com/image4.jpg",
          pricePoint: "$445",
        },
        // Add more entries as needed
      },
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
    searchInput(newVal) {
      if (!newVal) {
        this.loading = false; // Hide loading spinner when searchInput is empty
        return;
      }

      this.loading = true;
      setTimeout(() => {
        this.loading = false;
      }, 2800); // search delay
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

.v-input::v-deep {
  .v-input__prepend-inner {
    padding-right: 8px;
  }
  input {
    font-size: 1.2rem !important;
    padding: 8px 0 14px;
  }
  .v-icon {
    font-size: 23px;
    margin-bottom: 2px;
  }
}
.mfrCard {
  min-height: 74px; //134
}
.hover-card-outline {
  .checkmark {
    opacity: 0;
    transition: none;
    margin-top: -4px;
  }
  &:hover .checkmark {
    opacity: 1;
    // margin-bottom: 0px;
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
