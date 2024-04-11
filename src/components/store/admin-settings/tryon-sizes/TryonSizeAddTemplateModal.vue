<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="800"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card class="pt-5 pl-5 pr-7 pb-7">
      <!-- <template v-if="itemsforTemplate.length !== 0"> -->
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
          <v-fade-transition>
            <div v-if="formStep > 1">
              {{ selectedManfGarment.manufacturer }}
              {{ selectedManfGarment.garment }}
            </div>
            <div v-else>Select a Garment</div>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="1">
          <v-card-text class="px-0 pt-0"
            >Which garment would you like to create a try-on size
            for?</v-card-text
          >
          <v-data-table
            :search="search"
            :headers="headers"
            :items="itemsforTemplate"
            item-key="name+manufacturer.name"
            :sort-by="'manufacturer.name'"
            :sort-asc="true"
            :loading="false"
            no-data-text="No garments available"
            :items-per-page="5"
            @click:row="(item) => selectItem(item)"
          >
            <template v-slot:top>
              <v-text-field
                class="mt-2 mb-3"
                outlined
                prepend-inner-icon="mdi-magnify"
                v-model="search"
                placeholder="Search Garments"
                clear-icon="pb-10"
                hide-details
                style="max-width: 200px"
                dense
              ></v-text-field>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-radio-group
                dense
                v-model="item.action"
                hide-details
                style="width: min-content"
                class="mr-0"
              >
                <v-radio @click="selectItem(item)" :value="true" />
              </v-radio-group>
            </template>
          </v-data-table>
          <div class="mt-0 mb-5">
            <v-btn
              color="primary"
              @click="formStep = 2"
              class="mr-2"
              :disabled="disableBtn"
              elevation="0"
            >
              Next
            </v-btn>
            <v-btn text @click="cancel()"> Cancel </v-btn>
          </div>
        </v-stepper-content>
        <v-stepper-step step="2" :complete="formStep > 2">
          <v-fade-transition>
            <div v-if="formStep > 2">
              {{ size }}
              {{ length }}
            </div>
            <div v-else>Select Try-on Size</div>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="2">
          <v-card-text class="pa-0"
            >What is the size and length? <br /><span
              >Example: '42 Reg'</span
            ></v-card-text
          >
          <div class="mt-6 mb-5 d-flex align-center">
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              v-on:keypress="isNumber($event)"
              inputmode="decimal"
              pattern="[0-9]*"
              placeholder="Number"
              v-model="size"
              style="max-width: 200px"
            ></v-text-field>
            <v-select
              class="text-capitalize ml-4"
              placeholder="Length"
              :items="filteredLengths"
              v-model="length"
              required
              outlined
              dense
              hide-details
              :menu-props="{ offsetY: true }"
              style="max-width: 200px"
            ></v-select>
          </div>
          <div class="mb-5">
            <v-btn
              color="primary"
              elevation="0"
              class="mr-2"
              @click="formStep = 3"
              :disabled="!size || !length"
            >
              Next
            </v-btn>
            <v-btn text @click="formStep = 1"> Back </v-btn>
          </div>
        </v-stepper-content>
        <v-stepper-step step="3"> Add Dimensions </v-stepper-step>
        <v-stepper-content step="3">
          <v-card-text class="px-0 pt-0 pb-5"
            >Click below to add dimensions for this try-on size.</v-card-text
          >
          <div>
            <v-btn
              color="primary"
              elevation="0"
              class="mr-2"
              @click="continueAddTemplate()"
              large
            >
              Continue<v-icon right size="16">mdi-arrow-right</v-icon>
            </v-btn>
            <v-btn text @click="formStep = 2"> Back </v-btn>
          </div>
        </v-stepper-content>
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";

export default {
  components: {},
  props: {
    activator: String,
    itemsforTemplate: {
      type: Array,
      default: () => [],
    },
    templates: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      search: "",
      formStep: 1,
      steps: 3,
      templateName: "",
      isOpen: false,
      isLoading: true,
      allowSpaces: [],
      disableBtn: false,
      selectedManfGarment: {},
      headers: [
        {
          text: "",
          value: "action",
          sortable: false,
        },
        { text: "Manufacturer", value: "manufacturer.name" },
        { text: "Garment", value: "garmentName" },
      ],
      size: "",
      length: null,
      lengths: ["X-Short", "Short", "Reg", "Long", "X-Long"],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    filteredLengths() {
      if (!this.allowSpaces.length) {
        return this.lengths.map((item) => {
          return {
            text: item,
            disabled: false,
          };
        });
      }
      const garmentTypeId = this.allowSpaces[0].garmentType.id;
      const manufacturerId = this.allowSpaces[0].manufacturer.id;
      if (!this.size) {
        return this.lengths.map((item) => {
          return {
            text: item,
            disabled: false,
          };
        });
      }
      return this.lengths.map((length) => {
        let disabled = false;
        if (
          this.templates.some(
            (template) =>
              template.size == this.size &&
              template.length == length &&
              template.garmentType.id == garmentTypeId &&
              template.manufacturer.id === manufacturerId
          )
        ) {
          disabled = true;
        }
        return {
          text: length,
          disabled,
        };
      });
    },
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
    checkDisabled(item) {
      console.log(item);
      return true;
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
    open() {
      this.isOpen = true;
      this.disableBtn = true;
      this.itemsforTemplate.forEach((el) => {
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
      this.templateName = "";
    },
    async continueAddTemplate() {
      const vm = this;
      vm.disableBtn = true;
      const item = vm.allowSpaces[0];
      const payload = {
        size: vm.size,
        length: vm.length,
        storeId: item.store.id,
        manufacturerId: item.manufacturer.id,
        garmentTypeId: item.garmentType.id,
      };
      try {
        const resp = await vm.$http.post("/tryon-size-template", payload);
        if (resp.data && resp.data.length) {
          resp.data.forEach((el) => {
            el.name = `${el.size} ${el.length}`;
          });
          vm.$emit("continue", {
            size: vm.size,
            length: vm.length,
            response: resp.data,
          });
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.cancel();
    },
    selectItem(val) {
      this.selectedManfGarment.manufacturer = val.manufacturer.name;
      this.selectedManfGarment.garment = val.garmentName;
      this.itemsforTemplate.forEach((el) => {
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
  td:first-of-type,
  th:first-of-type {
    width: 50px;
  }
  td:nth-of-type(2),
  th:nth-of-type(2) {
    width: 190px;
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
