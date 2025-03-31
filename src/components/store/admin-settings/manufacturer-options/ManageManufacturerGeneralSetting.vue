<template>
  <v-card ref="options" flat>
    <v-row>
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Active Status</v-card-title>
        <v-card-text class="pt-0 pb-10">
          Show or hide {{ manu.name }} everywhere in MTMPRO.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <v-switch
            v-model="active"
            @click="updateManufacturerShow"
            dense
            inset
            color="success"
            :label="active ? 'Active' : 'Inactive'"
            class="pt-0"
            hide-details
          ></v-switch>
        </v-card-text>
      </v-col>
    </v-row>
    <v-divider class="ml-6"></v-divider>
    <v-row class="pt-5 pb-7">
      <v-col class="col-md-5">
        <v-card-title class="pb-2">Custom Name</v-card-title>
        <v-card-text class="pt-0">
          Setting a custom name will replace the name '{{ manu.name }}'
          everywhere in MTMPRO. However, the original manufacturer name will
          still be visible in the settings and in the Fabric Purchase Order
          module.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <div class="d-flex align-center pt-2 pb-2">
            <v-text-field
              v-model="displayName"
              placeholder="Custom Name"
              outlined
              style="max-width: 250px"
              hide-details
              clearable
            ></v-text-field>
            <v-btn
              depressed
              :disabled="isDuplicateName"
              class="ml-3 primary--text"
              @click="saveDisplayName()"
            >
              Save
            </v-btn>
          </div>
          <v-card-text
            v-if="isDuplicateName"
            class="explainer notice-error error--text"
          >
            This display name is already in use!
          </v-card-text>
        </v-card-text>
      </v-col>
    </v-row>
    <v-divider class="ml-5"></v-divider>
    <!-- Garment Numbers -->
    <v-row class="pt-5 pb-7">
      <v-col class="col-md-5">
        <v-card-title class="pb-2">Automatic Garment Numbers</v-card-title>
        <!-- v-if below div if mfr has portal -->
        <div v-if="isConnectedToPortal" class="mt-n1 mb-4 ml-6">
          <v-tooltip bottom max-width="250">
            <template v-slot:activator="{ on }">
              <v-chip v-on="on" label class="notice-info notice-info-text">
                <v-icon size="15" class="mr-2" style="margin-top: -1px">
                  mdi-factory
                </v-icon>
                Manufacturer Controlled
              </v-chip>
            </template>
            <span>
              {{ manu.name }} has control of this setting. Controlled settings
              are disabled (grey).
            </span>
          </v-tooltip>
        </div>
        <v-card-text class="pt-0">
          Automatically generates a unique garment number for each new garment.
          Garment numbers can be edited even after they are automatically
          created. If this option is not selected, garment numbers will be blank
          by default.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <!-- show disabled and always true if mfr has portal -->
          <v-switch
            dense
            inset
            color="primary darken-1"
            v-model="manufacturer.isAutomatic"
            label="Automatically generate garment numbers"
            @click="updateManufacturer"
            class="pt-2 mt-0"
            hide-details
            :disabled="isConnectedToPortal"
          ></v-switch>
        </v-card-text>
      </v-col>
    </v-row>
    <!-- Number Prefix -->
    <v-row class="mt-n14 pb-7" v-if="manufacturer.isAutomatic">
      <v-col class="col-md-5">
        <v-card-subtitle class="caps pb-2">Number Prefix</v-card-subtitle>
        <v-card-text class="pt-0">
          Adds a custom prefix to your garment numbers for
          {{ manu.name }}. For example, a prefix of ABC will create a garment
          number of ABC-xxxx. Leave this field blank to omit this option.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <div class="d-flex align-center">
            <!-- make text field disabled if portal, and show content from AcctDetail in mfr portal. -->
            <v-text-field
              v-if="manufacturer.isAutomatic"
              style="max-width: 250px"
              v-model="manufacturer.prefix"
              hide-details
              outlined
              placeholder="ABC"
              :disabled="isConnectedToPortal"
            ></v-text-field>
            <v-text-field
              v-else
              dense
              outlined
              style="max-width: 250px"
              hide-details
              placeholder="ABC"
            ></v-text-field>
            <!-- Hide save button if mfr has portal -->
            <v-btn
              v-if="!isConnectedToPortal"
              depressed
              class="primary--text ml-3"
              @click="updatePrefix"
            >
              Save
            </v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>
    <v-divider class="ml-6"></v-divider>
    <!-- Measurement Unit Conversion -->
    <v-row class="pt-5 pb-7">
      <v-col class="col-md-5">
        <v-card-title class="pb-2">Units and Conversion</v-card-title>
        <!-- v-if="manufacturer.isUserOption != 1" -->

        <div v-if="manufacturer.isUserOption != 1" class="mt-n1 mb-4 ml-6">
          <v-tooltip bottom max-width="250">
            <template v-slot:activator="{ on }">
              <v-chip v-on="on" label class="notice-info notice-info-text">
                <v-icon size="15" class="mr-2" style="margin-top: -1px">
                  mdi-factory
                </v-icon>
                Manufacturer Controlled
              </v-chip>
            </template>
            <span>
              {{ manu.name }} has control of this setting. Controlled settings
              are disabled (grey).
            </span>
          </v-tooltip>
        </div>

        <v-card-text class="pt-0 pb-8">
          When creating orders, measurements can be entered as imperial units,
          and automatically converted to metric units, or vice versa.
          <div class="mt-8">
            <v-icon
              size="30"
              class="mr-2"
              style="transition: all 0s"
              :color="
                manufacturer.unit !== manufacturer.targetUnit ||
                manufacturer.heightUnit !== manufacturer.targetHeightUnit
                  ? 'blue'
                  : ''
              "
            >
              {{
                manufacturer.unit !== manufacturer.targetUnit ||
                manufacturer.heightUnit !== manufacturer.targetHeightUnit
                  ? 'mdi-calculator-variant'
                  : 'mdi-calculator-variant-outline'
              }}
            </v-icon>
            <span
              :class="
                manufacturer.unit !== manufacturer.targetUnit ||
                (manufacturer.unit == 0 &&
                  manufacturer.heightUnit !== manufacturer.targetHeightUnit)
                  ? 'blue--text text--darken-1'
                  : ''
              "
            >
              Unit conversion is
              <span
                v-if="
                  manufacturer.unit !== manufacturer.targetUnit ||
                  (manufacturer.unit == 0 &&
                    manufacturer.heightUnit !== manufacturer.targetHeightUnit)
                "
              >
                on
              </span>
              <span v-else>off</span>
            </span>
          </div>
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <div class="d-flex flex-row pt-1">
            <div class="d-flex flex-column pr-7">
              <div>Enter measurements as</div>
              <v-radio-group
                v-model="manufacturer.unit"
                dense
                hide-details
                class="pt-0 mt-2"
              >
                <v-radio :value="0" label="Imperial" color="primary"></v-radio>
                <v-radio :value="1" label="Metric" color="primary"></v-radio>
              </v-radio-group>

              <v-slide-y-transition>
                <div v-if="manufacturer.unit == 0" class="pt-6">
                  <div>Enter height format as</div>
                  <v-radio-group
                    v-model="manufacturer.heightUnit"
                    dense
                    hide-details
                    class="pt-0 mt-2"
                  >
                    <v-radio
                      :value="0"
                      label="Feet and Inches (5' 11&quot;)"
                      color="primary"
                    ></v-radio>
                    <v-radio
                      :value="1"
                      label='Total Inches (142")'
                      color="primary"
                    ></v-radio>
                  </v-radio-group>
                </div>
              </v-slide-y-transition>
            </div>

            <v-divider vertical></v-divider>

            <div class="d-flex flex-column relative pl-8">
              <v-card flat :disabled="manufacturer.isUserOption != 1">
                <v-card-text class="pa-0">
                  <div>Order measurements as</div>
                  <v-radio-group
                    v-model="manufacturer.targetUnit"
                    dense
                    hide-details
                    class="pt-0 mt-2"
                  >
                    <v-radio
                      :value="0"
                      label="Imperial"
                      color="primary"
                    ></v-radio>
                    <v-radio
                      :value="1"
                      label="Metric"
                      color="primary"
                    ></v-radio>
                  </v-radio-group>
                  <template v-if="manufacturer.targetUnit == 0">
                    <div class="mt-6">Order height format as</div>
                    <v-radio-group
                      v-model="manufacturer.targetHeightUnit"
                      dense
                      hide-details
                      class="pt-0 mt-2"
                    >
                      <template v-if="!manufacturer.targetUnit">
                        <v-radio
                          :value="0"
                          label="Feet and Inches (5' 11&quot;)"
                          color="primary"
                        ></v-radio>
                        <v-radio
                          :value="1"
                          label='Total Inches (142")'
                          color="primary"
                        ></v-radio>
                      </template>
                    </v-radio-group>
                  </template>
                </v-card-text>
              </v-card>
            </div>
          </div>
          <div class="mt-8">
            <v-btn depressed @click="updateUnit()" :loading="updatingUnit">
              Save
            </v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  export default {
    props: {
      activator: String,
      manu: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        manufacturer: {
          isAutomatic: true,
          isUserOption: 1,
          prefix: '',
          unit: 0,
          targetUnit: 0,
          heightUnit: 0,
          targetHeightUnit: 0,
          portal: null,
          // showManuCode: false,
        },
        displayName: '',
        autoNumber: false,
        active: false,
        updatingUnit: false,
        manufacturers: [],
      };
    },
    async mounted() {
      this.getManufacturers();
      this.active = this.manu.active;
      if (this.manu.displayName && this.manu.displayName.length) {
        this.displayName = this.manu.showName;
      }
      this.manufacturer.isAutomatic = this.manu.isAutomatic;
      this.manufacturer.isUserOption = this.manu.isUserOption;
      this.manufacturer.prefix = this.manu.prefix;
      this.manufacturer.unit = this.manu.unit;
      this.manufacturer.targetUnit = this.manu.targetUnit;
      this.manufacturer.heightUnit = this.manu.heightUnit;
      this.manufacturer.targetHeightUnit = this.manu.targetHeightUnit;
      this.manufacturer.portal = this.manu.portal;
      this.manufacturer.id = this.manu.id;
      if (this.manufacturer.portal) {
        this.manufacturer.isAutomatic = true;
      }
    },
    methods: {
      close() {
        this.displayName = '';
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
            message: `${error.response?.statusText ?? error.message}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async saveDisplayName() {
        try {
          if (!this.displayName && this.manu.showName !== this.manu.name) {
            let deleteID;
            if (this.manu.displayName.length) {
              this.manu.displayName.forEach((el) => {
                if (el.displayName === this.manu.showName) {
                  deleteID = el.id;
                }
              });
            }
            await this.$http.delete(
              `/manufacturers/displayName/${this.storeId}/${deleteID}`
            );
          } else if (
            this.displayName &&
            this.displayName !== this.manu.showName
          ) {
            const payload = {
              displayName: this.displayName,
              storeId: this.storeId,
              manuId: this.manu.id,
            };
            await this.$http.put('/manufacturers', payload);
          }

          const obj = {
            message: `Custom name updated`,
            color: 'success',
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async updateManufacturer() {
        const vm = this;
        try {
          const payload = {
            isAutomatic: vm.manufacturer.isAutomatic,
            storeId: vm.storeId,
          };
          await vm.$http.put('/manufacturers/update/' + vm.manu.id, payload);

          const obj = {
            message: vm.manufacturer.isAutomatic
              ? 'Automatic garment numbers enabled'
              : !vm.manufacturer.isAutomatic
              ? 'Automatic garment numbers disabled'
              : '',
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
      async updatePrefix() {
        const vm = this;
        try {
          const payload = {
            prefix: vm.manufacturer.prefix,
            storeId: vm.storeId,
          };
          await vm.$http.put('/manufacturers/update/' + vm.manu.id, payload);

          const obj = {
            message: 'Number prefix updated',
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
      async updateManufacturerShow() {
        const vm = this;

        try {
          const manuId = vm.manu.id;
          await vm.$http.post(`/manufacturers/show/${vm.storeId}/${manuId}`, {
            isShow: vm.active,
          });
          const obj = {
            message: `Status updated`,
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
      async updateUnit() {
        const vm = this;
        try {
          vm.updatingUnit = true;
          const payload = {
            unit: vm.manufacturer.unit,
            targetUnit: vm.manufacturer.targetUnit,
            heightUnit: vm.manufacturer.heightUnit,
            targetHeightUnit: vm.manufacturer.targetHeightUnit,
            storeId: vm.storeId,
          };
          await vm.$http.put('/manufacturers/unit/' + vm.manu.id, payload);

          const obj = {
            message: 'Unit conversion updated',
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
        vm.updatingUnit = false;
      },
    },
    computed: {
      ...mapGetters(['storeId']),
      isConnectedToPortal() {
        if (this.manufacturer && this.manufacturer.portal) {
          return true;
        }
        return false;
      },
      isDuplicateName() {
        if (this.manufacturers.length) {
          return this.manufacturers.some(
            (manu) =>
              manu.id !== this.manufacturer.id &&
              manu.showName === this.displayName
          );
        }
        return false;
      },
    },
  };
</script>
