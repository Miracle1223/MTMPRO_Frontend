<template>
  <v-dialog
    v-model="dialog"
    persistent
    fullscreen
    no-click-animation
    transition="dialog-bottom-transition"
    content-class="overflow-scroll"
  >
    <v-card tile>
      <v-container>
        <v-row>
          <v-col class="col-12 col-md-8" style="margin: 0 auto">
            <v-card flat class="pt-4 d-flex flex-row">
              <div class="d-flex flex-column">
                <v-card-title class="px-0 pt-0 pb-2 headline">
                  Customize Master Measurement Form
                </v-card-title>
                <v-card-text class="explainer pa-0" style="margin-bottom: -2px">
                  {{ manufacturer ? manufacturer.name : null }}
                </v-card-text>
                <v-card-title class="pa-0">
                  {{ garmentType }}
                </v-card-title>
              </div>
              <div class="d-flex ml-auto">
                <v-btn
                  @click="saveAndExit"
                  color="primary"
                  class="mr-2"
                  :block="$vuetify.breakpoint.xs"
                  elevation="0"
                >
                  Save and Exit
                </v-btn>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
      <div class="mt-4">
        <v-container>
          <v-row v-if="isReady">
            <!-- Selected Field Card -->
            <field-list-for-master-measurement
              ref="mfcMeasurement"
              :newFieldObject="newMsmntFieldObject"
              @deletefield="dfMeasurement"
              @updateSortOrder="updateMeasurementOrder"
              @updatedSortOrder="updateSortOrder"
              @preview-form="selectFieldInPreviewMode"
              @enable-preview="activePreviewMode"
              @publish-all="publishAll"
              @fetch-fields="fetchFields"
              :sectionFields="sectionFields"
              @updateSectionFields="
                (updatedSectionField) => (sectionFields = updatedSectionField)
              "
              @updateMainFields="
                (updatedMainField) => {
                  mainFields = updatedMainField;
                }
              "
              :fields="measurementFields"
              :mainFields="mainFields"
              :showManuCode="showManuCode"
              :formId="formId"
              :isDisplayPostureFieldValue="isDisplayPostureField"
              :garment-type="garmentType"
              :manufacturer-name="manufacturer ? manufacturer.name : ''"
            ></field-list-for-master-measurement>
          </v-row>
          <v-row v-else>
            <div
              class="w-100 d-flex justify-center align-center"
              style="height: 80px"
            >
              <v-progress-circular
                indeterminate
                color="grey lighten-2"
                size="30"
                width="2"
              ></v-progress-circular>
            </div>
          </v-row>
        </v-container>
      </div>

      <!-- full screen dialog for editing Master Measurements -->
      <edit-measurement-modal
        :garment="garment"
        :previewMode="previewMode"
        :active-field="activeField"
        @closePreviewMode="closePreviewMode"
        ref="editMeasurements"
      />
      <publish-all @publish-all="publishAllFieldsandOptions" ref="publishAll" />
    </v-card>
  </v-dialog>
</template>

<script>
  import EditMeasurementModal from '@/components/store/edit-form/DialogEditMeasurements';
  import bookendMeasurement from '@/utils/bookendMeasurment.json';
  import { mapActions, mapGetters } from 'vuex';
  import FieldListForMasterMeasurement from '@/components/store/admin-settings/master-form/FieldListForMasterMeasurement.vue';
  import PublishAll from '@/components/form-builder/DialogPublishAll.vue';

  export default {
    components: {
      FieldListForMasterMeasurement,
      EditMeasurementModal,
      PublishAll,
    },
    props: {
      manufacturer: {
        type: Object,
        default: () => {},
      },
      garmentType: {
        type: String,
        default: null,
      },
      showManuCode: {
        type: Boolean,
        default: true,
      },
    },
    data() {
      return {
        garmentTypeId: null,
        garmentTypeTemplateId: 0,
        newMsmntFieldObject: null,
        measurementFields: null,
        mainFields: null,
        sectionFields: null,
        isLoading: false,
        dialog: false,
        savingData: false,
        previewMode: false,
        fields: null,
        activeField: null,
        garment: null,
        hideFieldHint: false,
        prevGt: null,
        prevItem: null,
      };
    },

    computed: {
      ...mapGetters(['storeId']),
      isReady() {
        return (
          !this.isLoading && this.newMsmntFieldObject && this.measurementFields
        );
      },
      formId() {
        return this.prevItem ? this.prevItem.id : null;
      },
      isDisplayPostureField() {
        return this.prevItem ? this.prevItem.isDisplayPostureField : true;
      },
    },
    watch: {
      dialog(v) {
        if (!v) {
          this.$emit('closed');
        }
      },
    },
    methods: {
      ...mapActions(['setParentGarInfo']),
      close() {
        this.dialog = false;
      },
      async open() {
        const vm = this;
        vm.dialog = true;
        vm.newMsmntFieldObject = {
          name: '',
          inputType: 'NUMERIC',
          options: [],
          isGlobal: true,
          type: 'MEASUREMENT',
          parentGarmentTypeId: null,
          isTopField: false,
          isHideEmpty: false,
          logic: '',
        };
        this.setParentGarInfo(null);

        await vm.fetchMasterMeasurementFormFields();

        // const measurementFields = [];
        // for (let i = 0; i < 5; i++) {
        //   measurementFields.push({
        //     id: i + 1,
        //     ...vm.newMsmntFieldObject,
        //     name: `field${i}`,
        //   });
        // }
        // vm.measurementFields = measurementFields;
        // const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
        // let apiUrl = "";
        // let gttfbody = { parentGarmentTypeId: vm.garmentTypeId };
        // if (vm.$route.name === "admin-settings") {
        //   apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}&parentManufacturerId=${item.manufacturer.id}&storeId=${vm.storeId}`;
        //   gttfbody["parentManufacturerId"] = item.manufacturer.id;
        //   gttfbody["storeId"] = vm.storeId;
        // } else if (vm.$route.name === "garment-types") {
        //   apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}`;
        // } else {
        //   apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}&parentManufacturerId=${item.manufacturer.id}`;
        // }
        // try {
        //   const gtReq = await vm.$http.get(apiUrl);
        //   const gtFields = gtReq.data;
        //
        //   // const gttReq = await vm.$http.post(
        //   //   `/garment-type-templates/fields`,
        //   //   gttfbody
        //   // );
        //   // const gttFields = gttReq.data;
        //   // const gttFieldIds = gttFields.map(f => f.fieldId);
        //   // gtFields.forEach(f => {
        //   //   if (gttFieldIds.includes(f.id)) {
        //   //     vm.$set(f, "isSelected", true);
        //   //     vm.$set(
        //   //       f,
        //   //       "displayOrder",
        //   //       gttFields.find(field => field.fieldId === f.id).displayOrder
        //   //     );
        //   //   } else {
        //   //     vm.$set(f, "isSelected", false);
        //   //   }
        //   // });
        //   const measurementFields = gtFields.filter(
        //     (f) => f.type === "MEASUREMENT" && !f.isTopField
        //   );
        //   const topFields = gtFields.filter(
        //     (f) => f.type === "MEASUREMENT" && f.isTopField
        //   );
        //   const designOptionFields = gtFields.filter(
        //     (f) => f.type === "DESIGN_OPTION"
        //   );
        //
        //   this.measurementFields = measurementFields;
        //   this.designOptionFields = designOptionFields;
        //   this.topFields = topFields;
        //
        //   this.isLoading = false;
        //   // get selected fields, set fields and selected arrays as props to modals
        // } catch (error) {
        //   const obj = {
        //     message: `${error.response.statusText}`,
        //     color: "error",
        //   };
        //   vm.$root.openSnackbar(obj);
        // }
      },
      async fetchMasterMeasurementFormFields() {
        const vm = this;

        vm.isLoading = true;
        try {
          const resp = await vm.$http.get(
            `/stores/mm-form-fields/${vm.storeId}`
          );
          vm.measurementFields = resp.data;
          vm.mainFields = vm.measurementFields.filter((el) => !el.sectionId);
          vm.sectionFields = vm.measurementFields.filter((el) => el.sectionId);
          vm.isLoading = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async save() {
        const vm = this;
        vm.savingData = true;
        const options = {
          headers: {
            'Content-Type': 'application/json',
          },
        };
        const msmntGttToFields = vm.measurementFields.map((f, i) => {
          const obj = {};
          obj.fieldId = f.id;
          obj.displayOrder = i + 1;
          return obj;
        });
        const sectionGttToFields = vm.sectionFields.map((f, i) => {
          const obj = {};
          obj.fieldId = f.id;
          obj.displayOrder = i + 1;
          obj.sectionId = f.sectionId;
          return obj;
        });
        const gttToFields = msmntGttToFields.concat(sectionGttToFields);
        let payload = {
          fields: gttToFields,
        };
        if (vm.$route.name === 'admin-settings') {
          payload['parentManufacturerId'] = vm.parentGarInfo
            ? vm.parentGarInfo.manufacturer.id
            : null;
          payload['storeId'] = vm.storeId;
        }
        try {
          await vm.$http.put(
            '/garment-type-templates/save-fields/' + vm.garmentTypeTemplateId,
            payload,
            options
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.savingData = false;
      },
      async updateSortOrder(fields) {
        const vm = this;
        vm.savingData = true;
        const options = {
          headers: {
            'Content-Type': 'application/json',
          },
        };
        const msmntGttToFields = fields.map((f, i) => {
          const obj = {};
          obj.fieldId = f.id;
          obj.displayOrder = i + 1;
          return obj;
        });
        let payload = {
          fields: msmntGttToFields,
        };
        if (vm.$route.name === 'admin-settings') {
          payload['parentManufacturerId'] = vm.parentGarInfo
            ? vm.parentGarInfo.manufacturer.id
            : null;
          payload['storeId'] = vm.storeId;
        }
        try {
          await vm.$http.put(
            '/garment-type-templates/save-fields/' + vm.garmentTypeTemplateId,
            payload,
            options
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.savingData = false;
      },
      saveAndExit() {
        this.dialog = false;
      },
      async dfMeasurement(field) {
        const res = await this.deleteFormField(field.id);
        if (res) {
          this.measurementFields = this.measurementFields.filter(
            (f) => f.id !== field.id
          );
          this.measurementFields.forEach((el) => {
            if (el.sortOrder > field.sortOrder) {
              el.sortOrder = el.sortOrder - 1;
            }
          });
        }
        this.$refs.mfcMeasurement.resetRemovePrompt();
      },
      async deleteFormField(id) {
        const vm = this;
        try {
          await vm.$http.delete('/field/' + id);
          const obj = {
            message: 'Field deleted',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          return true;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      },
      updateMeasurementOrder(val) {
        this.measurementFields.forEach((el) => {
          if (el.sortOrder >= val.sortOrder && el.id !== val.id) {
            el.sortOrder = el.sortOrder + 1;
          }
        });
        this.save();
      },
      async activePreviewMode(field = null) {
        const vm = this;
        vm.previewMode = true;
        vm.activeField = field;
        vm.fields = {};
        vm.garment = [];
        vm.garment = bookendMeasurement;
        if (vm.garment[1].emFor === 'master-set') {
          const resp = await this.$http.post('/measurement/master/sections', {
            storeId: vm.storeId,
          });
          const formObj = resp.data[0];
          vm.garment[1].form = _.cloneDeep([
            ...vm.sectionFields,
            ...vm.mainFields,
          ]);
          vm.garment[1].name = 'Master Measurements';
          vm.garment[1].sections = [];
          vm.garment[1].formObj = formObj;
          vm.garment[1].measurementSection = null;
          vm.garment[1].garmentType = null;
          vm.garment[1].manufacturer = null;
        }
        this.checkMeasurementSections();
        setTimeout(() => {
          vm.$refs.editMeasurements.open(
            false,
            vm.manufacturer ? vm.manufacturer.id : null,
            true
          );
        }, 0);
      },
      closePreviewMode() {
        this.previewMode = false;
        this.activeField = null;
      },
      fetchFields() {
        this.open(this.prevGt, this.prevItem);
      },
      async publishAllFieldsandOptions() {
        const vm = this;
        const fieldIds = [];
        const optionIds = [];
        const allFields = [...vm.measurementFields, ...vm.sectionFields];

        allFields.forEach((field) => {
          if (field.status === 'draft') {
            fieldIds.push(field.id);
          }

          if (Array.isArray(field.options)) {
            field.options.forEach((option) => {
              if (option.status === 'draftItem') {
                optionIds.push(option.id);
              }
            });
          }
        });

        try {
          const resp = await vm.$http.post('/field/publish-all', {
            fieldIds,
            optionIds,
          });

          const obj = {
            message: 'All fields and items are now published',
            color: 'success',
          };
          this.fetchFields();
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      publishAll() {
        this.$refs.publishAll.open();
      },
      checkMeasurementSections() {
        for (const item of this.garment) {
          const form = item.formObj;

          if (!form || !form.toggleSection) {
            continue;
          }

          let sections = [];

          try {
            sections = JSON.parse(form.toggleSection);
          } catch (error) {
            console.error('checkMeasurementSections =>', form.toggleSection);
          }
          item.sections = sections;
          if (item.measurementSection) {
            item.activeSectionId = item.measurementSection.sectionId;
          } else if (item.sections.length) {
            const activeSection = item.sections.find((el) => el.selected);
            if (activeSection) {
              item.activeSectionId = activeSection.id;
            }
          }
        }
      },
      selectFieldInPreviewMode(field = null) {
        this.activePreviewMode(field);
      },
    },
  };
</script>

<style scoped lang="scss">
  ::v-deep .overflow-scroll {
    overflow: scroll !important;
  }
  .v-item-group::v-deep {
    overflow: visible !important; //must be visible to display sticky

    &::after {
      //hack to hide content at bottom of screen when set to visible
      content: '';
      position: absolute;
      z-index: 4;
      left: 0;
      right: 0;
      height: 24px;
      width: 100%;
      bottom: -22px;
      background: white;
    }
  }

  .v-tab::v-deep {
    max-width: 408px;
  }
  .v-tabs::v-deep {
    .v-slide-group__content {
      margin-left: 0 !important;
    }
    .v-tabs-bar__content {
      max-width: calc(66.666667% + 12px);
      margin: 0 auto !important;
    }
  }
</style>
