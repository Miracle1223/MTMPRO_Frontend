<template>
  <v-dialog
    v-model="dialog"
    persistent
    fullscreen
    transition="dialog-bottom-transition"
  >
    <v-card class="background rounded-0">
      <v-container class="with-help-bar">
        <!-- <v-row no-gutters>
          <v-col>
            <router-link :to="'/admin-settings?tab=forms'" class="router-btn">
              <v-btn plain :ripple="false">
                <v-icon left size="18">
                  mdi-arrow-left
                </v-icon>
                Back to Manage Forms
              </v-btn>
            </router-link> </v-col
          ><v-spacer></v-spacer>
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
        </v-row> -->
        <v-card outlined>
          <!-- {{ manufacturer ? manufacturer.name : null }} {{ garmentType.name }} -->
          <v-card-title
            class=""
            :class="$vuetify.breakpoint.xs ? 'pb-8' : 'headline pb-10'"
            ><span
              data-tour-step="1"
              :class="$vuetify.breakpoint.xs ? 'pb-3' : ''"
              ><span v-if="$vuetify.breakpoint.smAndUp">Edit Form: </span
              >{{ manufacturer ? manufacturer.name : null }}
              {{ garmentType }}</span
            ><v-spacer></v-spacer>
            <v-btn
              outlined
              @click="save"
              color="primary"
              class="mr-2 mt-2"
              data-tour-step="10"
              :block="$vuetify.breakpoint.xs"
            >
              Save
            </v-btn>
            <v-btn
              @click="saveAndExit"
              color="primary"
              class="mr-2 mt-2"
              data-tour-step="10"
              :block="$vuetify.breakpoint.xs"
            >
              Save and Exit
            </v-btn>
            <!-- <v-btn
              text
              @click="close()"
              color="primary"
              class="mt-2"
              data-tour-step="11"
              :block="$vuetify.breakpoint.xs"
            >
              Done
            </v-btn> -->
          </v-card-title>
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
              <v-row
                no-gutters
                style="position: absolute"
                class="w-100"
                :class="$vuetify.breakpoint.xs ? 'pl-6' : 'px-7'"
              >
                <v-col
                  col="12"
                  class="col-sm-12 col-md-6"
                  style="margin: 0 auto"
                >
                  <v-sheet class="mt-12">
                    <v-btn
                      depressed
                      class="primary--text"
                      id="newFieldDialog"
                      @click="createNewField"
                      @mouseover="hideFieldHint = false"
                      @mouseout="hideFieldHint = true"
                      data-tour-step="8"
                    >
                      <v-icon left color="primary">mdi-plus</v-icon>Add New
                      Field</v-btn
                    >

                    <v-btn
                      text
                      color="primary"
                      :class="
                        $vuetify.breakpoint.xs ? 'float-right mr-6' : 'ml-4'
                      "
                      data-tour-step="9"
                      @click="activePreviewMode"
                    >
                      <v-icon left v-if="$vuetify.breakpoint.smAndUp"
                        >mdi-eye-outline</v-icon
                      >Preview Form</v-btn
                    >
                  </v-sheet>
                </v-col>
              </v-row>
              <v-tab-item
                :class="$vuetify.breakpoint.xs ? 'px-3' : 'px-7'"
                value="measurements"
                style="padding-top: 100px"
                transition="fade-left"
                reverse-transition="fade-left"
              >
                <v-row v-if="isReady" no-gutters>
                  <!-- Selected Field Card -->
                  <selected-fields-card
                    ref="mfcMeasurement"
                    :hint="{ hideFieldHint: hideFieldHint }"
                    :currentStep="currentTab"
                    :newFieldObject="newMsmntFieldObject"
                    @deletefield="dfMeasurement"
                    @updateSortOrder="updateMeasurementOrder"
                    :fields="measurementFields"
                  ></selected-fields-card>
                </v-row>
              </v-tab-item>
              <v-tab-item
                :class="$vuetify.breakpoint.xs ? 'px-3' : 'px-7'"
                value="design"
                style="padding-top: 100px"
                transition="fade-left"
                reverse-trasition="fade-left"
              >
                <v-row v-if="isReady" no-gutters>
                  <selected-fields-card
                    ref="mfcDesign"
                    @deletefield="dfDesign"
                    @updateSortOrder="updateDesignOrder"
                    :hint="{ hideFieldHint: hideFieldHint }"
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
    <v-tour name="formsTour" :steps="steps" :options="tourOptions"></v-tour>

    <!-- full screen dialog for editing Design -->
    <edit-design-modal
      v-if="tab === 'design'"
      :fields="fields"
      :previewMode="previewMode"
      @closePreviewMode="closePreviewMode"
      ref="editDesign"
    />
    <!-- full screen dialog for editing Master Measurements -->
    <edit-measurement-modal
      v-if="tab === 'measurements'"
      :garment="garment"
      :previewMode="previewMode"
      @closePreviewMode="closePreviewMode"
      ref="addMeasurementsModal"
    />
  </v-dialog>
</template>

<script>
import SelectedFieldsCard from "@/components/manage-fields/SelectedFieldsCard.vue";
import EditMeasurementModal from "@/components/store/edit-measurement/EditMeasurementModal";
import EditDesignModal from "@/components/store/edit-design/EditDesignModal";
import bookendDesign from "@/utils/bookendDesign.json";
import bookendMeasurement from "@/utils/bookendMeasurment.json";
import { isNotNullish } from "@/utils/utils.js";
import { mapActions, mapGetters } from "vuex";
import { openSupportSite } from "@/utils/supportSite";
import Vue from "vue";
import VueTour from "vue-tour";
import "@/scss/tour.scss";
Vue.use(VueTour);

export default {
  components: {
    SelectedFieldsCard,
    EditMeasurementModal,
    EditDesignModal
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
      hideFieldHint: false,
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
      tourOptions: {
        labels: {
          buttonSkip: "End Tour",
          buttonPrevious: "Previous",
          buttonNext: "Next",
          buttonStop: "Finish"
        }
      },
      previewMode: false,
      fields: null,
      garment: null,
      steps: [
        {
          target: '[data-tour-step="1"]',
          content: `
          <div class="tour-inst">You can navigate this tour using right and left arrow keys <i class="v-icon mdi mdi-arrow-left-bold-box-outline ml-1" style="font-size: 20px;"></i><i class="v-icon mdi mdi-arrow-right-bold-box-outline" style="font-size: 20px;"></i></div>
          Welcome to the form builder! This is where you can customize order forms for each garment.</br></br>
          Keep in mind, this is not where you enter measurements or design details for a specific order.`
        },
        {
          target: '[data-tour-step="1"]',
          content: `This is the name of the form you are currently editing.`
        },
        {
          target: '[data-tour-step="2"]',
          content: `Every form has two parts, Measurements and Design Details. You can click the tabs along the top to switch between the two parts of the form.</br></br>
          <i class="v-icon mdi mdi-cursor-default-click mr-2" style="font-size: 25px;"></i>Click <b>Measurements</b>, then click Next.`
        },
        {
          target: '[data-tour-step="2"]',
          header: {
            title: "Measurements"
          },
          content: `The Measurements tab is where you can manage the specific measurements for this garment. Measurement can be managed in the list below.`
        },
        {
          target: '[data-tour-step="3"]',
          header: {
            title: "Design Details"
          },
          content: `The Design Details tab is where you can manage design details for this garment. For example, on a jacket this may include options for lapels, lining, and pocketing.`
        },
        {
          target: '[data-tour-step="4"]',
          content: `Some fields cannot be edited because they must be included on every form.`
        },
        {
          target: '[data-tour-step="5"]',
          params: {
            placement: "top"
          },
          // header: {
          //   title: "Photos"
          // },
          content: `...this includes a place for photos at the bottom of each form.`
        },
        {
          target: '[data-tour-step="6"]',
          // header: {
          //   title: "Custom Field"
          // },
          content: `Hover your cursor over any field to show the Edit and Delete buttons.`
        },
        {
          target: '[data-tour-step="6"]',
          content: `The 'Edit' action allows you to change the name and type of the field. <a href="https://my.mtmpro.com/support-site#/68" target="_blank">Click here</a><i class="v-icon mdi mdi-open-in-new mx-1 grey--text" style="font-size: 16px;"></i> to learn more about field types.`
        },
        {
          params: {
            placement: "bottom"
          },
          target: '[data-tour-step="7"]',
          // header: {
          //   title: "Sort"
          // },
          content: `Click-and-drag the handle next to any field to move it up or down in your form.`
        },
        {
          target: '[data-tour-step="8"]',
          header: {
            title: "Add New Field"
          },
          content: `This action allows you to add a new field to your form. New fields will be added at the top of the list below, where they can be edited or moved.`
        },
        {
          target: '[data-tour-step="9"]',
          header: {
            title: "Preview Form"
          },
          content: `This action will display an interactive preview of your finished form.</br></br>
          Previews are different for Measurements and Design Details.`
        },
        {
          target: '[data-tour-step="10"]',
          // header: {
          //   title: "Save"
          // },
          content: `Click 'Done' when you are finished editing your form.`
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
          message: `${error.response.statusText}`,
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
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      vm.savingData = false;
    },
    saveAndExit() {
      this.save();
      this.dialog = false;
    },
    async dfMeasurement(field) {
      const res = await this.deleteFormField(field.id);
      if (res) {
        this.measurementFields = this.measurementFields.filter(
          f => f.id !== field.id
        );
        this.measurementFields.forEach(el => {
          if (el.sortOrder > field.sortOrder) {
            el.sortOrder = el.sortOrder - 1;
          }
        });
      }
      this.$refs.mfcMeasurement.resetRemovePrompt();
    },
    async dfDesign(field) {
      const res = await this.deleteFormField(field.id);
      if (res) {
        this.designOptionFields = this.designOptionFields.filter(
          d => d.id !== field.id
        );
        this.designOptionFields.forEach(el => {
          if (el.sortOrder > field.sortOrder) {
            el.sortOrder = el.sortOrder - 1;
          }
        });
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
          message: `${error.response.statusText}`,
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
    },
    updateMeasurementOrder(val) {
      this.measurementFields.forEach(el => {
        if (el.sortOrder >= val.sortOrder && el.id !== val.id) {
          el.sortOrder = el.sortOrder + 1;
        }
      });
    },
    updateDesignOrder(val) {
      this.designOptionFields.forEach(el => {
        if (el.sortOrder >= val.sortOrder && el.id !== val.id) {
          el.sortOrder = el.sortOrder + 1;
        }
      });
    },
    activePreviewMode() {
      const vm = this;
      vm.previewMode = true;
      vm.fields = {};
      vm.garment = [];
      if (vm.tab === "measurements") {
        this.garment = bookendMeasurement;
        if (this.garment[1].emFor === "master-set") {
          this.garment[1].form = this.measurementFields;
          this.garment[1].name = vm.garmentType;
        }
      } else if (vm.tab === "design") {
        vm.fields = {
          compositeGarmentType: null,
          garmentType: {
            name: vm.garmentType,
            childFields: JSON.parse(JSON.stringify(bookendDesign))
          }
        };
        vm.designOptionFields.forEach(userfield => {
          const found = vm.fields.garmentType.childFields.filter(
            el => el.name === userfield.name
          );
          if (found && !found.length) {
            vm.fields.garmentType.childFields.push(userfield);
          }
        });
      }
      if (vm.tab === "measurements") {
        vm.garment[1].form.map(mapel => {
          if (mapel.inputType === "MULTI_SELECT") {
            let selectedArray = [];
            if (selectedArray && selectedArray.length === 0) {
              for (let index = 0; index < mapel.options.length; index++) {
                if (mapel.options[index].defaultStatus) {
                  selectedArray.push(index);
                }
              }
            }
            mapel["selected"] = selectedArray;
          } else if (mapel.inputType === "SINGLE_SELECT") {
            let selectedArray = [];
            if (selectedArray && selectedArray.length === 0) {
              for (let index = 0; index < mapel.options.length; index++) {
                if (mapel.options[index].defaultStatus) {
                  selectedArray.push(index);
                }
              }
            }
            mapel["selected"] = selectedArray[0];
          }
          return mapel;
        });
        setTimeout(() => {
          vm.$refs.addMeasurementsModal.open();
        }, 0);
      } else {
        vm.fields.garmentType.childFields.map(mapel => {
          if (mapel.inputType === "MULTI_SELECT") {
            let selectedArray = [];
            if (selectedArray && selectedArray.length === 0) {
              for (let index = 0; index < mapel.options.length; index++) {
                if (mapel.options[index].defaultStatus) {
                  selectedArray.push(index);
                }
              }
            }
            mapel["selected"] = selectedArray;
          } else if (mapel.inputType === "SINGLE_SELECT") {
            let selectedArray = [];
            if (selectedArray && selectedArray.length === 0) {
              for (let index = 0; index < mapel.options.length; index++) {
                if (mapel.options[index].defaultStatus) {
                  selectedArray.push(index);
                }
              }
            }
            mapel["selected"] = selectedArray[0];
          }
          return mapel;
        });
        setTimeout(() => {
          vm.$refs.editDesign.open();
        }, 0);
      }
    },
    closePreviewMode() {
      this.previewMode = false;
    }
  },
  beforeDestroy() {
    if (
      this.measurementFields &&
      this.measurementFields.length &&
      this.designOptionFields &&
      this.designOptionFields.length
    ) {
      this.save();
    }
  }
};
</script>

<style scoped lang="scss"></style>
