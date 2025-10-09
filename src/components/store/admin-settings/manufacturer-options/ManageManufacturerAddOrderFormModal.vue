<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="1000">
    <v-card class="pa-2">
      <!-- <template v-if="itemsforTemplate.length !== 0"> -->
      <!-- <v-btn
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
      </v-btn> -->

      <v-card-title class="pb-2">Add Garments</v-card-title>
      <v-card-text class="pt-0">
        Please select additional garments to add for {{ manufacturerName }}.
      </v-card-text>
      <v-card-text>
        <v-row class="ml-n6" v-if="!isVerified">
          <v-col
            v-for="(column, columnIndex) in garmentArray"
            :key="columnIndex"
            class="py-0 col-break"
          >
            <div class="mt-n8">
              <div v-for="(gt, index) in column" :key="index" class="py-0">
                <div class="garment-item d-inline-block" v-if="gt">
                  <template v-if="gt.separator">
                    <v-card-subtitle class="caps px-0 pt-8 pb-2">
                      {{ gt.name }}
                    </v-card-subtitle>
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
            </div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text v-if="$auth.isGlobalAdmin">
        <v-card outlined>
          <v-card-text class="d-flex align-center">
            <v-icon color="orange darken-2" class="mr-4">mdi-earth</v-icon>
            <v-autocomplete
              v-model="garmentTypeId"
              :items="garmentTypes"
              item-text="name"
              item-value="id"
              outlined
              hide-details
              chips
              closable-chips
              multiple
            ></v-autocomplete>
          </v-card-text>
        </v-card>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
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
          Add Garments
        </v-btn>
        <!-- !isMfrLimited -->
        <v-btn
          text
          @click="
            reset();
            resetManf();
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import Axios from 'axios';
  import { formInputRules } from '@/utils/utils.js';
  export default {
    name: 'CreateOrderFormModal',
    props: {
      activator: String,
      existingforms: {
        type: Array,
      },
      manu: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        formStep: 2,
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
        searchInput: '',
        isGlobalAdmin: false,
        isVerified: false,
        existingVerifiedManufacturer: [],
        manfAlreadyExist: false,
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isMfrLimited']),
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
              word.name.toLowerCase().indexOf(this.searchInput.toLowerCase()) >
              -1
          );
        }
        return searchResult.slice(0, 4).sort(compare);
      },
      garmentArray() {
        const gta = this.garmentTypes;
        if (!gta.length) {
          return [];
        }

        return [
          [
            // Suits
            { separator: true, name: 'Mens Suits' },
            gta[0], // Jacket
            gta[1], // Vest
            gta[2], // Trousers

            // Shirts
            { separator: true, name: 'Men Shirts' },
            gta[3], // Shirt
            gta[49], // Short Sleeve Shirt 50
            gta[4], // Shirt Jacket 5

            //Outerwear
            { separator: true, name: 'Outerwear' },
            gta[5], // Overcoat 6
            gta[42], // Topcoat 43
            gta[7], // Leather Jacket 8
            gta[37], // Bomber Jacket 38
            gta[51], // Safari Jacket 52
            gta[41], // Raincoat 42
            gta[6], // Outerwear 7
          ],
          [
            //Womens Suits
            { separator: true, name: 'Womens Suits' },
            gta[13], // Womens Jacket
            gta[14], // Womens Vest
            gta[15], // Womens Pants
            gta[16], // Womens Skirt

            //Womens Shirts
            { separator: true, name: 'Womens Shirts' },
            gta[18], // Womens Shirt
            gta[19], // Womens Blouse
          ],
          [
            //Womens Outerwear
            { separator: true, name: 'Womens Outerwear' },
            gta[20], // Womens Overcoat
            gta[21], // Womens Outerwear

            //Womens Specialty
            { separator: true, name: 'Womens Specialty' },
            gta[17], // Womens Dress
            gta[22], // Womens Custom
          ],
          [
            //Casualwear
            { separator: true, name: 'Casualwear' },
            gta[24], // Polo
            gta[8], // Knitwear
            gta[43], // T-Shirt 44
            gta[9], // Jeans
            gta[29], // Chinos
            gta[25], // Casual Pants
            gta[30], // Shorts

            //Accessories
            { separator: true, name: 'Accessories' },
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
      open() {
        this.dialog = true;
        this.existingforms.forEach((element) => {
          if (
            element.manufacturer.hasManagedForms &&
            !this.existingVerifiedManufacturer.includes(
              element.manufacturer.name
            )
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
        this.formStep = 2;
      },
      async createForm() {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'multipart/form-data',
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
          const resp = await vm.$http.post('/forms', data);
          const obj = {
            message: this.manufacturerName + ' order forms added',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.$emit('newForm', resp.data);
          vm.creating = false;
          vm.reset();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.reset();
          vm.creating = false;
        }
        this.formStep = 2;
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
          const manufacturer = this.manufacturers.filter(
            (el) => el.id === value
          );
          this.searchInput = manufacturer[0].name;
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
                  vm.manufacturerId = vm.manu.id;
                })
              )
              .catch((errors) => {
                for (let err of errors) {
                  const obj = {
                    message: err,
                    color: 'error',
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
    .v-stepper__step--active {
      padding-bottom: 12px;
    }

    .v-stepper__content {
      padding-top: 0;
    }
  }

  .col-break {
    padding-left: 24px;

    &:not(:last-of-type) {
      border-right: $table-col-right-border;
    }
  }

  .v-input--checkbox::v-deep {
    margin-top: 1px;
    padding-top: 0;

    .v-input--selection-controls__ripple:before {
      display: none;
    }
  }
</style>
