<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="1000">
    <v-card class="pt-3 pl-3 pr-5 pb-5">
      <!-- <template v-if="itemsforTemplate.length !== 0"> -->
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
      <v-stepper
        class="pb-5"
        v-model="formStep"
        vertical
        style="box-shadow: none"
      >
        <v-stepper-step dark step="1" :complete="formStep > 1">
          Select a Manufacturer
          <v-fade-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 1">{{
              manufacturerName
            }}</v-card-text>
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
              dense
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
              :hide-no-data="!searchInput || searchInput === manufacturerName"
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
                              openSupportSite('https://support.mtmpro.com/26')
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

          <!-- <div class="mb-5">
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
          </div> -->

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
            Good news! MTMPRO will automatically load all of the necessary forms
            for this manufacturer. Click "Add Forms" to continue.
          </v-card-text>

          <v-row class="garment-list d-block mt-3 mb-7" v-if="!isVerified">
            <v-col
              col="12"
              v-for="(gt, index) in garmentArray"
              :key="index"
              class="py-0"
            >
              <!-- <div v-if="garmentArray[5]" :key="`${i}-divider`">hiiii</div> -->
              <div class="garment-item d-inline-block" v-if="gt">
                <template v-if="gt.separator">
                  <v-card-subtitle class="caps pa-0">{{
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
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { openSupportSite } from "@/utils/supportSite.js";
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
    };
  },
  computed: {
    ...mapGetters(["storeId", "isMfrLimited"]),
    //manufacturer list array
    sortedArray() {
      function compare(a, b) {
        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
      }
      let searchResult = [];
      // const hasSpace = /\s/g.test(this.searchInput);
      // if (this.searchInput && !hasSpace) {
      if (this.searchInput) {
        searchResult = this.manufacturers.filter(
          (word) =>
            word.name.toLowerCase().indexOf(this.searchInput.toLowerCase()) > -1
        );
      }
      return searchResult.slice(0, 4).sort(compare);
    },
    garmentArray() {
      const gta = this.garmentTypes;
      if (!this.$auth.isGlobalAdmin) {
        if (!gta.length) {
          return [];
        }

        return [
          //Suits
          { separator: true, name: "Suits" },
          gta[0], // Jacket
          gta[1], // Vest
          gta[2], // Pants

          //Shirts
          { separator: true, name: "Shirts" },
          gta[3], // Shirt
          gta[4], // Shirt Jacket

          //Outerwear
          { separator: true, name: "Outwear" },
          gta[5], // Overcoat
          gta[42], // Topcoat
          gta[7], // Leather Jacket
          gta[41], // Raincoat
          gta[6], // Outerwear

          //Womens Suits
          { separator: true, name: "Womens Suits" },
          gta[13], //Womens Jacket
          gta[14], //Womens Vest
          gta[15], //Womens Pants
          gta[16], //Womens Skirt

          //Womens Specialty
          { separator: true, name: "Womens Specialty" },
          gta[17], // Womens Dress
          gta[44], // Womens Couture
          gta[22], // Womens Custom

          //Womens Shirts
          { separator: true, name: "Womens Shirts" },
          gta[18], // Womens Shirt
          gta[19], // Womens Blouse

          //Womens Outerwear
          { separator: true, name: "Womens Outerwear" },
          gta[20], // Womens Overcoat
          gta[21], // Womens Outerwear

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
        ];
      } else {
        return this.garmentTypes;
      }
    },
  },
  methods: {
    openSupportSite,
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
          let manuReq;
          if (this.$auth.isGlobalAdmin) {
            manuReq = vm.$http.get(`/manufacturers`);
          } else {
            manuReq = vm.$http.get(
              `/manufacturers/new-form-manufacturers?storeId=${vm.storeId}`
            );
          }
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
.v-stepper::v-deep {
  .step-subtitle {
    font-family: "Lato";
    color: rgba(0, 0, 0, 0.38) !important;
  }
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
