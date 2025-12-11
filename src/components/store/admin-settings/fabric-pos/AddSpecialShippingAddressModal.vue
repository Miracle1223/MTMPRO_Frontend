<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="550"
    @keydown.enter="addSpecialShippingAddress(true)"
  >
    <v-card style="min-height: 470px">
      <v-btn
        style="position: absolute; z-index: 1; top: 18px; right: 18px"
        icon
        small
        @click="close()"
      >
        <v-icon size="19">mdi-close</v-icon>
      </v-btn>
      <v-card-title>Special Shipping Address</v-card-title>

      <v-stepper v-model="formStep" vertical style="box-shadow: none">
        <v-stepper-step step="1" :complete="formStep > 1">
          Manufacturer
          <v-slide-x-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 1">
              {{ selectedManufacturerName }}
            </v-card-text>
          </v-slide-x-transition>
        </v-stepper-step>
        <v-stepper-content step="1" class="pt-0">
          <v-fade-transition>
            <v-sheet v-if="formStep === 1">
              <v-card-text class="pa-0">
                Which manufacturer will be receiving the fabric?
              </v-card-text>
              <div class="mt-4">
                <v-autocomplete
                  style="max-width: 350px"
                  :items="manufacturers"
                  item-text="name"
                  item-value="id"
                  placeholder="Manufacturer"
                  v-model="manufacturerId"
                  outlined
                  @keydown.enter.prevent="handleEnter"
                  ref="fabricSourceInput"
                  hide-details
                ></v-autocomplete>
              </div>
              <div class="mt-4 mb-5">
                <v-btn
                  elevation="0"
                  color="primary"
                  class="mr-2"
                  @click="formStep = 2"
                  :disabled="!manufacturerId"
                >
                  Next
                </v-btn>
                <v-btn text @click="close()">Cancel</v-btn>
              </div>
            </v-sheet>
          </v-fade-transition>
        </v-stepper-content>

        <v-stepper-step dark step="2" :complete="formStep > 2">
          Fabric Suppliers
          <v-slide-x-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 2">
              {{ selectedFabricSupplierName }}
            </v-card-text>
          </v-slide-x-transition>
        </v-stepper-step>

        <v-stepper-content step="2" class="pt-0">
          <v-fade-transition>
            <v-sheet v-if="formStep === 2">
              <v-card-text class="pa-0">
                Which fabric supplier is shipping to the updated address?
                <div class="mt-4 chip-autocomplete">
                  <v-autocomplete
                    style="max-width: 350px"
                    :items="fabricSources"
                    item-text="name"
                    item-value="id"
                    placeholder="Select fabric supplier"
                    v-model="fabricSourceId"
                    outlined
                    @keydown.enter.prevent="handleEnter"
                    ref="fabricSourceInput"
                    hide-details
                    deletable-chips
                    chips
                    multiple
                  ></v-autocomplete>
                </div>
              </v-card-text>

              <div class="mt-4 mb-5">
                <v-btn
                  color="primary"
                  elevation="0"
                  @click="formStep = 3"
                  class="mr-2"
                  :disabled="!fabricSourceId"
                >
                  Next
                </v-btn>
                <v-btn text color="primary" class="mr-2" @click="formStep = 1">
                  Previous
                </v-btn>
              </div>
            </v-sheet>
          </v-fade-transition>
        </v-stepper-content>
        <v-stepper-step step="3">Shipping Address</v-stepper-step>
        <v-stepper-content step="3" class="pt-0">
          <v-card-text class="pa-0">
            Enter the complete shipping address for
            {{ selectedFabricSupplierName }} to ship fabrics to
            {{ selectedManufacturerName }}. Include line breaks using the Enter
            key.
          </v-card-text>
          <div class="mt-4">
            <v-textarea
              outlined
              autofocus
              hide-details
              auto-grow
              rows="6"
              v-model="shippingAddress"
            ></v-textarea>
          </div>
          <div class="mt-4 pb-3">
            <v-btn
              depressed
              color="primary"
              class="mr-2"
              @click="addSpecialShippingAddress()"
              :disabled="!shippingAddress"
            >
              Save Address
            </v-btn>
            <v-btn text color="primary" class="mr-2" @click="formStep = 2">
              Previous
            </v-btn>
          </div>
        </v-stepper-content>
      </v-stepper>
      <!-- <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
        </v-form>
      </v-card-text> -->
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        dialog: false,
        fabricSources: [],
        manufacturers: [],
        savingFabricSource: false,
        valid: false,
        fabricSourceId: null,
        manufacturerId: null,
        shippingAddress: '',
        formStep: 1,
        steps: 3,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      selectedFabricSupplierName() {
        if (!this.fabricSourceId || this.fabricSourceId.length === 0) return '';

        if (Array.isArray(this.fabricSourceId)) {
          const names = this.fabricSources
            .filter((src) => this.fabricSourceId.includes(src.id))
            .map((src) => src.name);

          return names.join(', ');
        }

        const selected = this.fabricSources.find(
          (supplier) => supplier.id === this.fabricSourceId
        );

        return selected ? selected.name : '';
      },
      selectedManufacturerName() {
        const selectedManufacturer = this.manufacturers.find(
          (manufacturer) => manufacturer.id === this.manufacturerId
        );
        return selectedManufacturer ? selectedManufacturer.name : '';
      },
    },
    methods: {
      open() {
        this.dialog = true;
        this.formStep = 1;

        this.fetchSelectedFabricSourcesForUnit();
        this.getManufacturers();
      },
      close() {
        this.dialog = false;
        this.resetForm();
      },
      async fetchSelectedFabricSourcesForUnit() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/select-for-unit/${this.storeId}`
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
      resetForm() {
        this.savingFabricSource = false;
        this.fabricSources = [];
        this.manufacturers = [];
        this.fabricSourceId = null;
        this.manufacturerId = null;
        this.shippingAddress = '';
      },
      async addSpecialShippingAddress(enterKey = false) {
        if (
          enterKey &&
          this.$refs.fabricSourceInput.$el.contains(
            window.document.activeElement
          )
        ) {
          return;
        }
        const vm = this;
        if (vm.fabricSourceId && vm.manufacturerId && vm.shippingAddress) {
          const payload = {
            storeId: vm.storeId,
            fabricSourceId: vm.fabricSourceId,
            manufacturerId: vm.manufacturerId,
            shippingAddress: vm.shippingAddress,
          };
          try {
            vm.savingFabricSource = true;
            const resp = await vm.$http.post(
              `/fabric-sources/special-shipping`,
              payload
            );
            const obj = {
              message: 'Special shipping address added',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.resetForm();
            vm.$emit('added');
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingFabricSource = false;
          vm.step = 1;
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
          const respShows = await vm.$http.get(
            `/manufacturers/show/${vm.storeId}`
          );
          resp.data.forEach((manu) => {
            const manuShow = respShows.data.find(
              (show) => show.manu.id == manu.id
            );
            if (manuShow) {
              manu.active = manuShow.isShow;
            } else {
              manu.active = true;
            }
          });
          vm.manufacturers = resp.data;
          vm.manufacturers.forEach((el) => {
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === vm.storeId) {
                  el['showName'] = ele.displayName ? ele.displayName : null;
                }
              });
            } else {
              el['showName'] = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleEnter() {},
    },
  };
</script>
<style scoped lang="scss">
  .chip-autocomplete ::v-deep .v-input__slot {
    max-height: none !important; /* expansion allowed */
    align-items: center !important; /* align placeholder properly */
    flex-wrap: wrap !important;
  }

  .chip-autocomplete ::v-deep .v-select__selections:not(:empty) {
    height: auto !important;
    min-height: 0 !important;
  }

  .chip-autocomplete ::v-deep .v-autocomplete.v-select--chips input {
    max-height: 24px !important; /* restores placeholder visibility */
  }

  .chip-autocomplete ::v-deep .v-select__selections .v-chip {
    margin-bottom: 4px !important; /* avoid tight stacking */
  }
</style>
