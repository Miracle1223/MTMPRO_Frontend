<template>
  <v-dialog
    v-model="dialog"
    persistent
    fullscreen
    transition="dialog-bottom-transition"
  >
    <v-card class="background">
      <v-container class="with-help-bar">
        <v-row no-gutters>
          <!-- <v-col>
            <router-link :to="'/admin-settings?tab=forms'" class="router-btn">
              <v-btn plain :ripple="false">
                <v-icon left size="18">
                  mdi-arrow-left
                </v-icon>
                Back to Manage Forms
              </v-btn>
            </router-link> </v-col
          ><v-spacer></v-spacer> -->
          <v-col class="text-right">
            <v-btn plain :ripple="false" @click="startTour()">
              <v-icon left size="18">
                mdi-map-marker-outline
              </v-icon>
              Quick Tour
            </v-btn>
            <v-btn
              plain
              :ripple="false"
              @click="
                openSupportSite('https://support.mtmpro.com/customer-profile/')
              "
            >
              <v-icon left size="18">
                mdi-play-circle-outline
              </v-icon>
              Watch Demo
            </v-btn>
          </v-col>
        </v-row>
        <v-card outlined>
          <!-- {{ manufacturer ? manufacturer.name : null }} {{ garmentType.name }} -->
          <v-card-title class="headline pb-10"
            ><span data-tour-step="1"
              >Edit Form: {{ manufacturer ? manufacturer.name : null }}
              {{ garmentType }}</span
            ><v-spacer></v-spacer>
            <v-btn
              depressed
              @click="save"
              color="primary"
              class="mr-2 mt-2"
              data-tour-step="1"
            >
              Save </v-btn
            ><v-btn
              text
              @click="close()"
              color="primary"
              class="mt-2"
              data-tour-step="1"
            >
              Done
            </v-btn></v-card-title
          >
          <v-tabs fixed-tabs ref="tabs" v-model="tab" icons-and-text>
            <v-tab href="#measurements" data-tour-step="2">
              Measurements
              <v-icon size="30">mdi-human-male-height</v-icon>
            </v-tab>
            <v-tab href="#design" data-tour-step="3">
              Design Details
              <v-icon size="30">mdi-palette-swatch</v-icon>
            </v-tab>

            <v-tabs-items :value="tab">
              <v-divider></v-divider>
              <v-row style="position:absolute" class="w-100" no-gutters>
                <v-col
                  col="12"
                  class="col-sm-12 col-md-6"
                  style="margin: 0 auto;"
                >
                  <v-sheet class="mt-12">
                    <v-btn
                      text
                      color="primary"
                      id="newFieldDialog"
                      @click="createNewField"
                      data-tour-step="1"
                    >
                      <v-icon left>mdi-plus</v-icon>Add New Field</v-btn
                    >
                    <!-- <v-btn
                      text
                      color="primary"
                      class="ml-2"
                    >
                      <v-icon left>mdi-eye-outline</v-icon>Preview Form</v-btn
                    > -->
                  </v-sheet>
                </v-col>
              </v-row>
              <v-tab-item
                value="measurements"
                class="tab-item-element"
                style="padding-top:100px"
                transition="fade-left"
                reverse-transition="fade-left"
              >
                <v-row v-if="isReady" no-gutters>
                  <selected-fields-card
                    ref="mfcMeasurement"
                    :currentStep="currentTab"
                    :newFieldObject="newMsmntFieldObject"
                    @deletefield="dfMeasurement"
                    :fields="measurementFields"
                  ></selected-fields-card>
                </v-row>
              </v-tab-item>
              <v-tab-item
                value="design"
                style="padding-top:100px"
                transition="fade-left"
                reverse-trasition="fade-left"
              >
                <v-row v-if="isReady" no-gutters>
                  <selected-fields-card
                    ref="mfcDesign"
                    @deletefield="dfDesign"
                    :currentStep="currentTab"
                    :newFieldObject="newDesignFieldObject"
                    :fields="designOptionFields"
                  ></selected-fields-card>
                </v-row>
              </v-tab-item>
            </v-tabs-items>
          </v-tabs>
        </v-card>
      </v-container>
    </v-card>
    <v-tour name="formsTour" :steps="steps"></v-tour>
  </v-dialog>
</template>

<script>
import SelectedFieldsCard from "@/components/manage-fields/SelectedFieldsCard.vue";
import { isNotNullish } from "@/utils/utils.js";
import { mapActions, mapGetters } from "vuex";
import { openSupportSite } from "@/utils/supportSite";
import Vue from "vue";
import VueTour from "vue-tour";
import "@/scss/tour.scss";
Vue.use(VueTour);

export default {
  components: {
    SelectedFieldsCard
  },
  props: {
    manufacturer: {
      type: Object,
      default: () => {}
    },
    garmentType: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      garmentTypeId: null,
      garmentTypeTemplateId: null,
      newMsmntFieldObject: null,
      newDesignFieldObject: null,
      measurementFields: null,
      designOptionFields: null,
      isLoading: false,
      tab: null,
      dialog: false,
      savingData: false,
      steps: [
        {
          target: '[data-tour-step="1"]',
          content: `<i class="v-icon mdi mdi-cursor-default-click mr-2" style="font-size: 25px;"></i>Click the <b>Customer Details</b> tab, then click Next.`
          // params: {
          // highlight: true
          // }
        },
        {
          target: '[data-tour-step="2"]',
          header: {
            title: "Customer Details Tab"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          target: '[data-tour-step="3"]',
          header: {
            title: "Customer Details Tab"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          target: '[data-tour-step="4"]',
          header: {
            title: "Disable Field"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          target: '[data-tour-step="5"]',
          params: {
            placement: "top"
          },
          header: {
            title: "Photos"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          target: '[data-tour-step="6"]',
          header: {
            title: "Field 1"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          target: '[data-tour-step="6"]',
          header: {
            title: "Field 2"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          params: {
            placement: "bottom"
          },
          target: '[data-tour-step="7"]',
          header: {
            title: "Click and Drag"
          },
          content: `This is where you can view and edit the customer's contact details.`
        },
        {
          target: '[data-tour-step="8"]',
          header: {
            title: "Add New Field"
          },
          content: `This is where you can view and edit the customer's contact details.`
        }
      ]
    };
  },
  computed: {
    ...mapGetters({
      parentGarInfo: "parentGarInfo",
      storeId: "storeId"
    }),
    isReady() {
      return (
        !this.isLoading &&
        isNotNullish(this.garmentTypeId) &&
        isNotNullish(this.garmentTypeTemplateId) &&
        this.newMsmntFieldObject &&
        this.measurementFields &&
        this.designOptionFields
      );
    },
    currentTab() {
      if (this.tab === "measurements") {
        return 0;
      } else {
        return 1;
      }
    }
  },
  methods: {
    openSupportSite,
    startTour() {
      this.$tours["formsTour"].start();
    },
    ...mapActions({
      setParGarInfo: "setParentGarInfo" // will setOngoingCustomer
    }),
    close() {
      this.dialog = false;
    },
    async open(gt, item = null) {
      if (item) {
        // update this to store
        this.setParGarInfo(item);
      }
      const vm = this;
      vm.isLoading = true;
      vm.dialog = true;
      vm.garmentTypeId = gt.id;
      vm.garmentTypeTemplateId = gt.id;

      vm.newMsmntFieldObject = {
        name: "",
        inputType: null,
        options: [],
        isGlobal: true,
        type: "MEASUREMENT",
        parentGarmentTypeId: this.garmentTypeId
      };
      vm.newDesignFieldObject = {
        name: "",
        inputType: null,
        options: [],
        isGlobal: true,
        type: "DESIGN_OPTION",
        parentGarmentTypeId: this.garmentTypeId
      };
      const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
      let apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}`;
      let gttfbody = { parentGarmentTypeId: vm.garmentTypeId };
      if (vm.$route.name === "admin-settings") {
        apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}&parentManufacturerId=${item.manufacturer.id}&storeId=${vm.storeId}`;
        gttfbody["parentManufacturerId"] = item.manufacturer.id;
        gttfbody["storeId"] = vm.storeId;
      }
      try {
        const gtReq = await vm.$http.get(apiUrl);
        const gtFields = gtReq.data;

        const gttReq = await vm.$http.post(
          `/garment-type-templates/fields`,
          gttfbody
        );
        const gttFields = gttReq.data;

        const gttFieldIds = gttFields.map(f => f.fieldId);
        gtFields.forEach(f => {
          if (gttFieldIds.includes(f.id)) {
            vm.$set(f, "isSelected", true);
            vm.$set(
              f,
              "displayOrder",
              gttFields.find(field => field.fieldId === f.id).displayOrder
            );
          } else {
            vm.$set(f, "isSelected", false);
          }
        });
        const measurementFields = gtFields.filter(
          f => f.type === "MEASUREMENT"
        );
        const designOptionFields = gtFields.filter(
          f => f.type === "DESIGN_OPTION"
        );

        this.measurementFields = measurementFields;
        this.designOptionFields = designOptionFields;

        this.isLoading = false;
        // get selected fields, set fields and selected arrays as props to modals
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async save() {
      const vm = this;
      vm.savingData = true;
      const options = {
        headers: {
          "Content-Type": "application/json"
        }
      };
      const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
      const msmntGttToFields = vm.measurementFields.map((f, i) => {
        const obj = {};
        obj.fieldId = f.id;
        obj.displayOrder = i + 1;
        return obj;
      });
      const designGttToFields = vm.designOptionFields.map((f, i) => {
        const obj = {};
        obj.fieldId = f.id;
        obj.displayOrder = i + 1;
        return obj;
      });

      const gttToFields = msmntGttToFields.concat(designGttToFields);
      let payload = {
        fields: gttToFields
      };
      if (vm.$route.name === "admin-settings") {
        payload["parentManufacturerId"] = vm.parentGarInfo.manufacturer.id;
        payload["storeId"] = vm.storeId;
      }
      try {
        const gttfReq = await vm.$http.put(
          "/garment-type-templates/save-fields/" + this.garmentTypeTemplateId,
          payload,
          options
        );
        const obj = {
          message: "Form saved",
          color: "success"
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      vm.savingData = false;
    },
    async dfMeasurement(field) {
      const res = await this.deleteFormField(field.id);
      if (res) {
        this.measurementFields = this.measurementFields.filter(
          f => f.id !== field.id
        );
      }
      this.$refs.mfcMeasurement.resetRemovePrompt();
    },
    async dfDesign(field) {
      const res = await this.deleteFormField(field.id);
      if (res) {
        this.designOptionFields = this.designOptionFields.filter(
          d => d.id !== field.id
        );
      }
      this.$refs.mfcDesign.resetRemovePrompt();
    },
    async deleteFormField(id) {
      const vm = this;
      try {
        const res = await vm.$http.delete("/field/" + id);
        const obj = {
          message: "Field deleted",
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        return true;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    createNewField() {
      if (this.tab === "measurements") {
        this.$refs.mfcMeasurement.createNewField();
      } else {
        this.$refs.mfcDesign.createNewField();
      }
    }
  }
};
</script>

<style scoped lang="scss"></style>
