<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="600"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card class="pt-3 pl-3 pr-5 pb-5">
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
          <div>Select a Garment</div>
          <v-fade-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 1"
              >{{ selectedManfGarment.manufacturer }}
              {{ selectedManfGarment.garment }}</v-card-text
            >
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="1">
          <v-card-text class="px-0 pt-0"
            >Which garment would you like to create a template for?</v-card-text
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
            :footer-props="{
              prevIcon: 'mdi-arrow-left',
              nextIcon: 'mdi-arrow-right',
            }"
          >
            <template v-slot:top>
              <v-text-field
                class="mt-2 mb-3"
                outlined
                prepend-inner-icon="mdi-magnify"
                v-model="search"
                label="Search Garments"
                clear-icon="pb-10"
                hide-details
                style="max-width: 200px"
                dense
              ></v-text-field>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-simple-checkbox
                v-model="item.action"
                @click="selectItem(item)"
                :value="true"
                dense
                style="width: min-content"
                class="mr-0"
              />
            </template>
          </v-data-table>
          <div class="mt-n8 mb-5">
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
          <div>Template Name</div>
          <v-fade-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 2">{{
              templateName
            }}</v-card-text>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="2">
          <v-card-text class="pa-0"
            >What is the name of this new template? <br /><span
              >Example: '2 Button Notch Lapel'</span
            ></v-card-text
          >
          <div class="mt-6 mb-3" style="max-width: 300px">
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              placeholder="My Awesome Template"
              v-model="templateName"
            ></v-text-field>
          </div>
          <div class="mb-5">
            <v-btn
              color="primary"
              elevation="0"
              class="mr-2"
              @click="formStep = 3"
              :disabled="templateName == ''"
            >
              Next
            </v-btn>
            <v-btn text @click="formStep = 1"> Back </v-btn>
          </div>
        </v-stepper-content>
        <v-stepper-step step="3"> Style Template </v-stepper-step>
        <v-stepper-content step="3">
          <v-card-text class="px-0 pt-0 pb-5"
            >Almost done! Click below to create your template and begin
            styling.</v-card-text
          >
          <div>
            <v-btn
              color="primary"
              elevation="0"
              class="mr-2"
              @click="continueAddTemplate()"
            >
              <v-icon left>mdi-playlist-edit</v-icon> Style This Template
            </v-btn>
            <v-btn text @click="formStep = 2"> Back </v-btn>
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
    itemsforTemplate: {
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
        name: vm.templateName,
        storeId: item.store.id,
        manufacturerId: item.manufacturer.id,
        garmentTypeId: item.garmentType.id,
      };
      try {
        const resp = await vm.$http.post("/template", payload);
        if (resp.data && resp.data.length) {
          vm.$emit("continue", {
            templateName: vm.templateName,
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
.v-data-table::v-deep {
  td:first-of-type,
  th:first-of-type {
    width: 70px;
  }
  td:nth-of-type(2),
  th:nth-of-type(2) {
    width: 160px;
  }

  // thead th span,
  // thead th i {
  //   visibility: visible;
  //   position: absolute;
  //   background: blue;
  // }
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
