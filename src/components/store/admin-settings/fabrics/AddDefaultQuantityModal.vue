<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="600"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
    @keydown.enter="handleEnter"
  >
    <v-card class="pt-3 pl-3 pr-5 pb-5">
      <!-- <template v-if="garmentTypesForStore.length !== 0"> -->
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="cancel()"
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
          <div>Select a Garment</div>
          <v-fade-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 1">
              {{ selectedManfGarment.manufacturer }}
              {{ selectedManfGarment.garment }}
            </v-card-text>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="1">
          <v-card-text class="px-0 pt-0">
            Which garment would you like to create a default fabric length?
          </v-card-text>
          <v-data-table
            :search="search"
            class="action-icon"
            :headers="headers"
            :items="garmentTypesForStore"
            item-key="name+manufacturer.name"
            :sort-by="['manufacturer.name', 'name']"
            :sort-desc="[false, false]"
            multi-sort
            :loading="false"
            no-data-text="No Data"
            :items-per-page="5"
            @click:row="(item) => selectItem(item)"
            hide-default-header
          >
            <template v-slot:top>
              <v-text-field
                class="ml-n3"
                flat
                solo
                prepend-inner-icon="mdi-magnify"
                v-model="search"
                label="Search"
                clear-icon="pb-10"
                hide-details
              ></v-text-field>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-radio-group dense v-model="item.action" hide-details>
                <v-radio @click="selectItem(item)" :value="true" />
              </v-radio-group>
            </template>
          </v-data-table>
          <div class="mb-5">
            <v-btn
              color="primary"
              @click="formStep = 2"
              class="mr-2"
              :disabled="disableBtn"
              elevation="0"
            >
              Next
            </v-btn>
            <v-btn text @click="cancel()">Cancel</v-btn>
          </div>
        </v-stepper-content>
        <v-stepper-step step="2" :complete="formStep > 2">
          <div>Default Length</div>
        </v-stepper-step>
        <v-stepper-content step="2">
          <v-card-text class="pa-0">
            Please input default length for the garment.
          </v-card-text>
          <div class="mt-10 mb-5" style="max-width: 400px">
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              v-on:keypress="isNumber($event)"
              inputmode="decimal"
              pattern="[0-9]*"
              placeholder="Default Length"
              v-model="defaultQuantity"
            ></v-text-field>
          </div>
          <div class="mb-5">
            <v-btn
              color="primary"
              elevation="0"
              class="mr-2"
              @click="addDefaultQuantity"
              :disabled="defaultQuantity == ''"
            >
              Add
            </v-btn>
            <v-btn text @click="formStep = 1">Back</v-btn>
          </div>
        </v-stepper-content>
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    components: {},
    props: {
      activator: String,
      garmentTypesForStore: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        search: '',
        formStep: 1,
        steps: 3,
        defaultQuantity: '',
        isOpen: false,
        isLoading: true,
        allowSpaces: [],
        disableBtn: false,
        selectedManfGarment: {},
        headers: [
          { text: 'Manufacturer', value: 'manufacturer.name', width: '50%' },
          { text: 'Garments', value: 'garmentName', width: '50%' },
          {
            text: '',
            value: 'action',
            sortable: false,
            align: 'right',
            width: '50px',
          },
        ],
      };
    },
    watch: {
      allowSpaces(val) {
        if (val && val.length) {
          this.disableBtn = false;
        } else {
          this.disableBtn = true;
        }
      },
    },
    methods: {
      open() {
        this.isOpen = true;
        this.disableBtn = true;
        this.garmentTypesForStore.forEach((el) => {
          if (el.action) {
            el.action = false;
          }
        });
      },
      cancel() {
        this.isOpen = false;
        this.allowSpaces = [];
        this.disableBtn = false;
        this.formStep = 1;
        this.defaultQuantity = '';
      },
      handleEnter() {
        if (this.formStep == 1 && this.allowSpaces.length) {
          this.formStep = 2;
        } else if (this.formStep == 2) {
          this.addDefaultQuantity();
        }
      },
      async addDefaultQuantity() {
        if (this.formStep != 2 || this.defaultQuantity == '') {
          return;
        }
        const vm = this;
        vm.disableBtn = true;
        const item = vm.allowSpaces[0];
        const payload = {
          formId: item.id,
          defaultQuantity: this.defaultQuantity,
        };
        try {
          const resp = await vm.$http.post('/forms/default-quantity', payload);
          if (resp.data && resp.data.length) {
            vm.$emit('updated');
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.cancel();
      },
      selectItem(val) {
        this.selectedManfGarment.manufacturer = val.manufacturer.name;
        this.selectedManfGarment.garment = val.garmentName;
        this.garmentTypesForStore.forEach((el) => {
          if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
            el.action = true;
          } else {
            el.action = false;
          }
        });
        this.allowSpaces = [];
        this.allowSpaces.push(val);
        this.$forceUpdate();
      },
      isNumber(evt) {
        if (this._isDestroyed) {
          return;
        }
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          charCode !== 46 &&
          charCode !== 45
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-input.v-input--radio-group {
    margin-top: 0;
    padding-top: 0;
  }
  .v-stepper::v-deep {
    .v-stepper__step--active {
      padding-bottom: 12px;
    }
    .v-stepper__content {
      padding-top: 0;
    }
  }
  .v-data-table::v-deep {
    td:last-of-type,
    th:last-of-type {
      width: 30px;
    }

    thead th span,
    thead th i {
      visibility: visible;
      position: absolute;
      background: blue;
    }
    .v-data-table__wrapper {
      min-height: 200px;
    }
    .v-data-footer {
      justify-content: right;
      padding-top: 3px;

      .v-data-footer__select {
        display: none; //hides optional number of rows to display
      }
    }
    tr {
      cursor: pointer;
      i {
        font-size: 18px;
      }
    }
  }
  // }
</style>
