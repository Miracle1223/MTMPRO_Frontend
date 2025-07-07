<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    :width="filteredMeasurements.length !== 0 ? 750 : 500"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
    content-class="modal-max-height"
  >
    <v-card class="pa-1">
      <template v-if="filteredMeasurements.length !== 0">
        <v-card-title>Measure Multiple Garments</v-card-title>
        <v-card-text class="pt-2 pb-0">
          <v-row class="mb-0">
            <v-col>
              <v-card
                outlined
                class="scrollable custom-scroll pb-6"
                style="min-height: 360px; max-height: 500px"
              >
                <div
                  v-for="(manufacturerName, i) in sortedManufacturerNames"
                  :key="i"
                >
                  <v-card-subtitle class="caps pb-0">
                    {{ manufacturerName }}
                  </v-card-subtitle>
                  <v-list dense>
                    <v-list-item
                      class="px-6"
                      v-for="item in groupedMeasurements[manufacturerName]"
                      :key="item.name"
                      @click="moveToRightList(item)"
                      :disabled="item.disabled"
                    >
                      <v-list-item-content>{{ item.name }}</v-list-item-content>
                    </v-list-item>
                  </v-list>
                </div>
              </v-card>
            </v-col>
            <v-col>
              <!-- Sorting Card -->
              <v-card
                :flat="!selectedItems.length"
                :elevation="selectedItems.length ? 5 : 0"
                height="100%"
              >
                <v-card-text
                  v-if="!selectedItems.length"
                  class="grey--text d-flex align-start pl-2"
                >
                  <v-icon size="16" class="mr-2 mt-1" color="grey">
                    mdi-information-outline
                  </v-icon>
                  <div>
                    Select the garments that you would like to measure. Once
                    selected, you can sort them in a sequence that you would
                    like to measure them by dragging up and down.
                  </div>
                </v-card-text>
                <v-list v-else>
                  <draggable
                    :list="selectedItems"
                    animation="200"
                    handle=".handle"
                    force-fallback="true"
                    @change="updateDragSortOrder"
                  >
                    <transition-group name="field" tag="div">
                      <v-list-item
                        v-for="selectedItem in selectedItems"
                        :key="selectedItem.tid"
                        class="pl-4 pr-4"
                      >
                        <v-list-item-content
                          style="max-width: 20px; margin-right: 8px"
                          class="move vertical"
                          @click.stop
                        >
                          <v-icon
                            @click.stop="handleClickDrag"
                            @mousedown.stop
                            @touchstart.stop
                            class="handle move vertical"
                            size="20"
                            v-ripple="false"
                            color="grey lighten-1"
                          >
                            mdi-drag-vertical
                          </v-icon>
                        </v-list-item-content>
                        <v-list-item-content>
                          <div class="d-flex flex-column">
                            <div class="caption">
                              {{ selectedItem.showName }}
                            </div>
                            <div>{{ selectedItem.name }}</div>
                          </div>
                        </v-list-item-content>
                        <v-list-item-action>
                          <v-btn
                            @click="removeFromRightList(selectedItem)"
                            text
                            small
                          >
                            Remove
                          </v-btn>
                        </v-list-item-action>
                      </v-list-item>
                    </transition-group>
                  </draggable>
                </v-list>
                <div
                  v-if="selectedItems.length && isFromCustomerMeasurements"
                  class="absolute"
                  style="bottom: 0; left: 0; right: 0"
                >
                  <v-divider></v-divider>
                  <v-card-text class="pa-5">
                    <div class="d-flex align-center">
                      <v-checkbox
                        v-model="isRememberMyPreference"
                        class="pt-0 mt-0"
                        dense
                        label="Remember my preference"
                        hide-details
                      ></v-checkbox>
                    </div>
                  </v-card-text>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>

        <ModalButtons
          @cancel="cancel"
          @save="continueAddOrder"
          saveText="Continue"
          :loading="isLoading"
          :disableBtn="!selectedItems.length"
        />
      </template>

      <template v-else>
        <v-card-title>Garment Form Required</v-card-title>
        <v-card-text class="pt-0 pb-8">
          You must first
          <router-link :to="'/settings#forms'">add a garment form</router-link>
          before you can add any customer measurements.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text large @click="cancel()" class="px-12">Cancel</v-btn>
          <v-btn
            large
            depressed
            color="primary"
            :to="'/settings'"
            class="px-12"
          >
            Add A Form
          </v-btn>
        </v-card-actions>
      </template>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import draggable from 'vuedraggable';
  import { mapGetters } from 'vuex';
  export default {
    components: {
      ModalButtons,
      draggable,
    },
    props: {
      activator: String,
      itemsForMeasurements: {
        type: Array,
        default: () => [],
      },
      preselect: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        isOpen: false,
        isLoading: false,
        selectedSequence: [],
        measurementsData: [],
        rememberedOption: [],
        disableBtn: false,
        headers: [
          // { text: "Manufacturer", value: "manufacturer.showName" },
          { text: 'Add', value: 'action', sortable: false },
          { text: 'Garment', value: 'name' },
        ],
        isLoadedManuShows: false,
        manuShows: [],
        selectedItems: [],
        counter: 1,
        isRememberMyPreference: false,
        isFromCustomerMeasurements: false,
      };
    },
    watch: {
      selectedSequence(val) {
        if (val && val.length) {
          this.disableBtn = false;
        } else {
          this.disableBtn = true;
        }
      },
      itemsForMeasurements() {
        this.measurementsData = [...this.itemsForMeasurements];
        this.measurementsData.forEach((el) => {
          if (el.action) {
            el.action = false;
          }
          el.disabled = false;
          el.tid = Math.random();
        });
      },
    },
    computed: {
      ...mapGetters({
        ongoingCustomer: 'ongoingCustomer',
        storeId: 'storeId',
      }),
      sortedManufacturerNames() {
        // Get unique manufacturer names and sort them alphabetically
        return [
          ...new Set(
            this.filteredMeasurements.map((item) => item.manufacturer.showName)
          ),
        ].sort((a: string, b: string) => a.localeCompare(b));
      },
      groupedMeasurements() {
        const grouped = {};
        for (const item of this.filteredMeasurements) {
          const manufacturer = item.manufacturer.showName;
          if (!grouped[manufacturer]) {
            grouped[manufacturer] = [];
          }
          // Use a unique identifier (e.g., item.id) for each item
          const newItem = { ...item };
          grouped[manufacturer].push(newItem);
        }
        // Sort the items alphabetically within each manufacturer group
        for (const manufacturer in grouped) {
          grouped[manufacturer].sort((a, b) => {
            return a.name.localeCompare(b.name);
          });
        }
        return grouped;
      },
      filteredMeasurements() {
        return this.measurementsData.filter((item) => {
          const manuId = item.manufacturer.id;
          const manuShow = this.manuShows.find(
            (show) => show.manu.id == manuId
          );

          if (manuShow) {
            return manuShow.isShow;
          }
          return true;
        });
      },
    },

    created() {
      this.getManuShows();
    },
    methods: {
      // async getManuShows() {
      //   const vm = this;
      //   try {
      //     const respShows = await vm.$http.get(
      //       `/manufacturers/show/${vm.storeId}`
      //     );
      //     this.manuShows = respShows.data;
      //     this.isLoadedManuShows = true;
      //   } catch (error) {
      //     const obj = {
      //       message: `${error.response.statusText}`,
      //       color: "error",
      //     };
      //     vm.$root.openSnackbar(obj);
      //   }
      // },
      async getManuShows() {
        try {
          const respShows = await this.$http.get(
            `/manufacturers/show/${this.storeId}`
          );
          this.manuShows = respShows.data;
          this.isLoadedManuShows = true;
        } catch (error) {
          const errorMessage = error.response
            ? error.response.statusText
            : 'An error occurred';
          this.openSnackbar({ message: errorMessage, color: 'error' });
        }
      },

      open(isFromCustomerMeasurements = false) {
        this.isOpen = true;
        this.disableBtn = true;
        this.isRememberMyPreference = false;
        this.measurementsData = [...this.itemsForMeasurements];
        this.measurementsData.forEach((el) => {
          if (el.action) {
            el.action = false;
          }
          el.disabled = false;
          el.tid = Math.random();
        });
        this.rememberedOption = [];
        this.selectedItems = [];
        this.isFromCustomerMeasurements = isFromCustomerMeasurements;
        if (isFromCustomerMeasurements) {
          this.fetchMeasurementOption();
        }
      },
      async fetchMeasurementOption() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/auto-link/${vm.$auth.user.sub}`
          );
          const { measurementOption } = resp.data;
          try {
            vm.rememberedOption = JSON.parse(measurementOption);
            for (const data of vm.rememberedOption) {
              const item = vm.measurementsData.find((el) => {
                return el.id == data.id && el.manufacturer.id == data.manuId;
              });
              if (item) {
                item.disabled = true;
                vm.selectedItems.push({
                  tid: item.tid,
                  id: item.id,
                  form: item.form,
                  showName: item.manufacturer.showName,
                  manufacturer: item.manufacturer,
                  garmentType: item.garmentType,
                  name: item.name,
                  sortOrder: data.sortOrder,
                });
              }
            }
            vm.selectedItems.sort((a, b) => a.sortOrder - b.sortOrder);
            vm.measurementsData = [...vm.measurementsData];
            vm.isRememberMyPreference = true;
          } catch (error) {
            console.error(error);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async saveCustomerFieldOption() {
        const vm = this;
        try {
          const measurementOption = vm.selectedItems.map((el) => {
            return {
              id: el.id,
              manuId: el.manufacturer.id,
              sortOrder: el.sortOrder,
            };
          });
          await vm.$http.post(
            `/stores/measurement-option/${vm.$auth.user.sub}`,
            {
              measurementOption: JSON.stringify(measurementOption),
            }
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      cancel() {
        this.isOpen = false;
        this.selectedSequence = [];
        this.disableBtn = false;
      },
      async continueAddOrder() {
        const vm = this;
        vm.isLoading = true;
        // const items = vm.selectedSequence;
        const items = [...vm.selectedItems];
        items.sort((a, b) => a.sortOrder - b.sortOrder);
        if (vm.isRememberMyPreference) {
          await vm.saveCustomerFieldOption();
        }
        vm.$emit('continue', vm.selectedItems, undefined, false, () => {
          vm.isLoading = false;
          vm.cancel();
        });
      },
      // Select Item
      // moveToRightList(item) {
      //   // Disable the clicked item
      //   item.disabled = true;
      //   this.isRememberMyPreference = false;

      //   // Add the clicked item to the right list
      //   this.selectedItems.push({
      //     tid: item.tid,
      //     id: item.id,
      //     form: item.form,
      //     showName: item.manufacturer.showName,
      //     manufacturer: item.manufacturer,
      //     name: item.name,
      //     sortOrder: this.selectedItems.length + 1,
      //   });
      // },
      moveToRightList(item) {
        // Disable the clicked item
        item.disabled = true;
        this.isRememberMyPreference = false;

        // Add the clicked item to the right list
        const newItem = {
          tid: item.tid,
          id: item.id,
          form: item.form,
          showName: item.manufacturer.showName,
          manufacturer: item.manufacturer,
          garmentType: item.garmentType,
          name: item.name,
          sortOrder: this.selectedItems.length + 1,
        };
        this.selectedItems.push(newItem);
      },
      removeFromRightList(selectedItem) {
        // Enable the corresponding item in the left list
        this.isRememberMyPreference = false;
        const items = this.groupedMeasurements[selectedItem.showName];
        for (const item of items) {
          if (item.tid === selectedItem.tid) {
            item.disabled = false;
            break;
          }
        }

        // Remove the item from the right list
        const index = this.selectedItems.indexOf(selectedItem);
        if (index !== -1) {
          this.selectedItems.splice(index, 1);
        }
      },

      // selectItem(val, call) {
      //   if (call === "Table") {
      //     this.filteredMeasurements.forEach((el) => {
      //       if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
      //         el.action = !el.action;
      //       }
      //     });
      //   }
      //   if (val.action) {
      //     this.selectedSequence.push(val);
      //   } else {
      //     this.selectedSequence = this.selectedSequence.filter(
      //       (el) =>
      //         el.id !== val.id ||
      //         (el.id === val.id && el.manufacturer.id !== val.manufacturer.id)
      //     );
      //   }
      // },
      selectItem(val, call) {
        if (call === 'Table') {
          this.filteredMeasurements.forEach((el) => {
            if (
              el.id === val.id &&
              el.manufacturer.id === val.manufacturer.id
            ) {
              el.action = !el.action;
            }
          });
        }

        if (val.action) {
          this.selectedSequence.push(val);
        } else {
          this.selectedSequence = this.selectedSequence.filter(
            (el) => !this.isMatchingItem(el, val)
          );
        }
      },

      isMatchingItem(item1, item2) {
        return (
          item1.id === item2.id &&
          item1.manufacturer.id === item2.manufacturer.id
        );
      },
      setPreselect() {
        if (
          this.preselect &&
          this.filteredMeasurements &&
          this.filteredMeasurements.length
        ) {
          this.filteredMeasurements.forEach((el) => {
            this.selectedSequence.push(el);
          });
        }
      },
      updateDragSortOrder() {
        this.selectedItems.forEach((el, index) => {
          el.sortOrder = index + 1;
        });
      },
      handleClickDrag(e) {
        e.stopPropagation();
      },
    },
  };
</script>

<style scoped lang="scss">
  .move.vertical {
    cursor: ns-resize !important;
  }
  .handle:after {
    opacity: 0 !important;
  }
  .v-list-item::v-deep {
    button.mdi-drag-vertical {
      transition: color 0s;
    }

    &.sortable-chosen {
      &:before {
        display: none; //hides background color on click
      }

      button.mdi-drag-vertical {
        color: black !important;
      }
    }
    &.sortable-drag {
      display: none;
    }
  }
</style>
