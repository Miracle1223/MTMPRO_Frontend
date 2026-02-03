<template>
  <v-dialog v-model="dialog" persistent max-width="550">
    <v-card style="min-height: 470px">
      <v-btn
        style="position: absolute; z-index: 1; top: 18px; right: 18px"
        icon
        small
        @click="close()"
      >
        <v-icon size="19">mdi-close</v-icon>
      </v-btn>
      <v-card-title>Add Timer</v-card-title>

      <v-stepper v-model="formStep" vertical style="box-shadow: none">
        <!-- Step 1: Scope Selection -->
        <v-stepper-step step="1" :complete="formStep > 1">
          Timer Scope
          <v-slide-x-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 1">
              {{ scopeLabel }}
            </v-card-text>
          </v-slide-x-transition>
        </v-stepper-step>
        <v-stepper-content step="1" class="pt-0">
          <v-fade-transition>
            <v-sheet v-if="formStep === 1">
              <v-card-text class="pa-0">
                How should this timer be applied?
              </v-card-text>
              <div class="mt-4">
                <v-radio-group v-model="timerScope" column>
                  <v-radio label="All garments" value="all"></v-radio>
                  <v-radio
                    label="Specific manufacturers and garments"
                    value="specific"
                  ></v-radio>
                </v-radio-group>
              </div>
              <div class="mt-4 mb-5">
                <v-btn
                  elevation="0"
                  color="primary"
                  class="mr-2"
                  @click="formStep = timerScope === 'all' ? 3 : 2"
                >
                  Next
                </v-btn>
                <v-btn text @click="close()">Cancel</v-btn>
              </div>
            </v-sheet>
          </v-fade-transition>
        </v-stepper-content>

        <!-- Step 2: Manufacturer & Garment Selection (only for specific scope) -->
        <v-stepper-step
          v-if="timerScope === 'specific'"
          step="2"
          :complete="formStep > 2"
        >
          Manufacturers & Garments
          <v-slide-x-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 2">
              <span v-if="selectedManufacturer">
                {{ selectedManufacturer.name }}
              </span>
              <span v-if="selectedGarmentTypeIds.length" class="ml-2">
                ({{ selectedGarmentTypeIds.length }} garment{{
                  selectedGarmentTypeIds.length !== 1 ? 's' : ''
                }})
              </span>
            </v-card-text>
          </v-slide-x-transition>
        </v-stepper-step>
        <v-stepper-content
          v-if="timerScope === 'specific'"
          step="2"
          class="pt-0"
        >
          <v-fade-transition>
            <v-sheet v-if="formStep === 2">
              <v-card-text class="pa-0">
                Select manufacturer and garment types for this timer.
              </v-card-text>

              <!-- Manufacturer Selection -->
              <div class="mt-4">
                <v-card-subtitle class="px-0">Manufacturer</v-card-subtitle>
                <v-autocomplete
                  style="max-width: 100%"
                  :items="manufacturers"
                  item-text="name"
                  item-value="id"
                  placeholder="Select manufacturer"
                  v-model="selectedManufacturerId"
                  outlined
                  hide-details
                  :disabled="loading"
                ></v-autocomplete>
              </div>

              <!-- Garment Types Selection (Multi-select with chips) -->
              <div class="mt-4">
                <v-card-subtitle class="px-0">Garment Types</v-card-subtitle>
                <div class="chip-autocomplete">
                  <v-autocomplete
                    style="max-width: 100%"
                    :items="filteredAvailableGarmentTypes"
                    item-text="name"
                    item-value="id"
                    item-disabled="disabled"
                    placeholder="Select garment types"
                    v-model="selectedGarmentTypeIds"
                    outlined
                    hide-details
                    deletable-chips
                    chips
                    multiple
                    :disabled="!selectedManufacturerId || loading"
                  ></v-autocomplete>
                </div>
              </div>

              <div class="mt-4 mb-5">
                <v-btn
                  color="primary"
                  elevation="0"
                  @click="formStep = 3"
                  class="mr-2"
                  :disabled="
                    !selectedManufacturerId ||
                    selectedGarmentTypeIds.length === 0
                  "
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

        <!-- Step 3: Timer Duration -->
        <v-stepper-step step="3">Confirm</v-stepper-step>
        <v-stepper-content step="3" class="pt-0">
          <v-card-text class="pa-0">
            <div v-if="timerScope === 'all'">
              This timer will apply to
              <strong>all garments</strong>
              in this status.
            </div>
            <div v-else>
              This timer will apply to:
              <div class="mt-2">
                <v-chip small label class="mr-1">
                  {{
                    selectedManufacturer
                      ? selectedManufacturer.name
                      : 'Select manufacturer'
                  }}
                </v-chip>
                <div class="mt-2">
                  <v-chip
                    v-for="garmentId in selectedGarmentTypeIds"
                    :key="garmentId"
                    small
                    label
                    class="mr-1 mb-1"
                  >
                    {{ getGarmentTypeName(garmentId) }}
                  </v-chip>
                </div>
              </div>
            </div>

            <!-- Timer Days Input -->
            <div class="mt-6">
              <v-card-subtitle class="px-0">
                Timer Duration (Days)
              </v-card-subtitle>
              <v-text-field
                v-model.number="timerDays"
                type="number"
                min="1"
                placeholder="Enter number of days"
                outlined
                dense
                hide-details
              ></v-text-field>
            </div>
          </v-card-text>
          <div class="mt-4 pb-3">
            <v-btn
              depressed
              color="primary"
              class="mr-2"
              @click="addTimer()"
              :disabled="loading || !timerDays"
              :loading="loading"
            >
              Add Timer
            </v-btn>
            <v-btn
              text
              color="primary"
              class="mr-2"
              @click="formStep = timerScope === 'all' ? 1 : 2"
            >
              Previous
            </v-btn>
          </div>
        </v-stepper-content>
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      timers: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        dialog: false,
        formStep: 1,
        timerScope: 'all', // 'all' or 'specific'
        timerDays: 5, // Timer duration in days
        manufacturers: [],
        selectedManufacturerId: null,
        selectedGarmentTypeIds: [], // Multi-select array
        garmentTypesByManufacturer: {}, // Map of manufacturerId -> garmentTypes
        availableGarmentTypes: [],
        loading: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      scopeLabel() {
        return this.timerScope === 'all'
          ? 'All garments'
          : 'Specific manufacturer and garment';
      },
      selectedManufacturer() {
        return this.manufacturers.find(
          (m) => m.id === this.selectedManufacturerId
        );
      },
      selectedGarmentTypes() {
        return this.availableGarmentTypes.filter((g) =>
          this.selectedGarmentTypeIds.includes(g.id)
        );
      },
      filteredAvailableGarmentTypes() {
        // Show all garment types but disable ones that already have timers for this manufacturer
        if (!this.selectedManufacturerId) {
          return this.availableGarmentTypes;
        }

        // Get all garment types that already have timers for this manufacturer
        const usedGarmentTypeIds = new Set();
        if (this.timers && this.timers.length > 0) {
          this.timers.forEach((timer) => {
            if (timer.manufacturerId === this.selectedManufacturerId) {
              if (timer.garmentTypeId) {
                usedGarmentTypeIds.add(timer.garmentTypeId);
              }
            }
          });
        }

        // Map garment types with disabled flag for already-used ones
        return this.availableGarmentTypes.map((garmentType) => ({
          ...garmentType,
          disabled: usedGarmentTypeIds.has(garmentType.id),
        }));
      },
    },
    watch: {
      selectedManufacturerId(newVal) {
        // Reset garment types when manufacturer changes
        this.selectedGarmentTypeIds = [];
        if (newVal) {
          // Fetch garment types for this specific manufacturer
          this.fetchGarmentTypes(newVal);
        } else {
          this.availableGarmentTypes = [];
        }
      },
      dialog(newVal) {
        // Emit event when dialog opens/closes
        this.$emit(newVal ? 'modal-opened' : 'modal-closed');
      },
      async formStep(newVal) {
        // When transitioning to Step 2 (specific scope), load manufacturers if needed
        if (
          newVal === 2 &&
          this.timerScope === 'specific' &&
          this.manufacturers.length === 0
        ) {
          await this.fetchManufacturers();
        }
      },
    },
    methods: {
      async open() {
        this.dialog = true;
        this.formStep = 1;
        this.resetForm();
        // Don't fetch manufacturers yet - user hasn't selected scope
      },

      close() {
        this.dialog = false;
        this.resetForm();
      },

      resetForm() {
        this.timerScope = 'all';
        this.timerDays = 5;
        this.selectedManufacturerId = null;
        this.selectedGarmentTypeIds = [];
        this.availableGarmentTypes = [];
        this.manufacturers = [];
        this.garmentTypesByManufacturer = {};
        this.formStep = 1;
      },

      async fetchManufacturers() {
        // Only fetch if not already loaded and user selected specific scope
        if (this.timerScope === 'specific' && this.manufacturers.length === 0) {
          this.loading = true;
          try {
            // Fetch only manufacturers - don't fetch garment types yet
            const respManufacturers = await this.$http.get(
              `/manufacturers?storeId=${this.storeId}`
            );
            this.manufacturers = respManufacturers.data;
          } catch (error) {
            const obj = {
              message: `${
                error.response?.statusText || 'Failed to load manufacturers'
              }`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          } finally {
            this.loading = false;
          }
        }
      },

      async fetchGarmentTypes(manufacturerId) {
        // Fetch garment types for a specific manufacturer
        if (!manufacturerId) return;

        this.loading = true;
        try {
          const respGarments = await this.$http.get(
            `/garment-types?manufacturerId=${manufacturerId}`
          );
          this.availableGarmentTypes = respGarments.data;
        } catch (error) {
          this.availableGarmentTypes = [];
          const obj = {
            message: `${
              error.response?.statusText || 'Failed to load garment types'
            }`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.loading = false;
        }
      },

      getGarmentTypeName(garmentTypeId) {
        const garment = this.availableGarmentTypes.find(
          (g) => g.id === garmentTypeId
        );
        return garment ? garment.name : 'Unknown';
      },

      addTimer(enterKey = false) {
        if (enterKey && this.dialog) {
          // Prevent triggering if in input field (let form handle it)
          // Only trigger if not in a text input
          const activeElement = window.document.activeElement;
          if (
            activeElement &&
            (activeElement.tagName === 'INPUT' ||
              activeElement.tagName === 'TEXTAREA')
          ) {
            return;
          }
        }

        // Validate timer days
        if (!this.timerDays || this.timerDays < 1) {
          this.$root.openSnackbar({
            message: 'Please enter valid timer days (must be at least 1)',
            color: 'error',
          });
          return;
        }

        // Validate based on scope
        if (this.timerScope === 'all') {
          // All garments - emit with isGlobalTimer flag
          this.$emit('timer-added', {
            isGlobalTimer: true,
            timerDays: this.timerDays,
          });
        } else {
          // Specific scope - need both manufacturer and at least one garment type
          if (
            !this.selectedManufacturerId ||
            this.selectedGarmentTypeIds.length === 0
          ) {
            this.$root.openSnackbar({
              message:
                'Please select both manufacturer and at least one garment type',
              color: 'error',
            });
            return;
          }

          // Create a separate timer for each selected garment type
          for (const garmentTypeId of this.selectedGarmentTypeIds) {
            const garmentType = this.availableGarmentTypes.find(
              (g) => g.id === garmentTypeId
            );
            const newTimer = {
              manufacturerId: this.selectedManufacturerId,
              garmentTypeId: garmentTypeId,
              manufacturerName: this.selectedManufacturer?.name || null,
              garmentTypeName: garmentType?.name || null,
              timerDays: this.timerDays,
            };
            this.$emit('timer-added', newTimer);
          }
        }

        this.close();
      },
    },
  };
</script>

<style scoped lang="scss">
  .step-subtitle {
    font-size: 0.875rem;
    color: rgba(0, 0, 0, 0.6);
  }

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
