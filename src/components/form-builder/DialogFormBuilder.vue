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
                  Customize Form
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
                  text
                  @click="downloadForm()"
                  class="mr-2 mb-7"
                  :block="$vuetify.breakpoint.xs"
                  :disabled="isGarmentTypePage"
                >
                  <v-icon size="17" left>mdi-table</v-icon>
                  Download Excel Worksheet
                </v-btn>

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
        <v-tabs fixed-tabs ref="tabs" v-model="tab">
          <v-tab href="#design" id="design">
            Style Form
            <!-- <v-icon size="30">mdi-palette-swatch</v-icon> -->
          </v-tab>
          <v-tab href="#measurements" id="measurements">
            Measurement Form
            <!-- <v-icon size="22">mdi-human-male-height</v-icon> -->
          </v-tab>
          <v-tabs-items :value="tab">
            <v-tab-item
              :class="$vuetify.breakpoint.xs ? 'px-3' : 'px-7'"
              value="design"
            >
              <v-container>
                <v-row v-if="isReady">
                  <field-list-for-style
                    ref="mfcDesign"
                    @deletefield="dfDesign"
                    @updateSortOrder="updateDesignOrder"
                    @updatedSortOrder="save"
                    @preview-form="selectFieldInPreviewMode"
                    @enable-preview="activePreviewMode"
                    @publish-all="publishAll"
                    @fetch-fields="fetchFields"
                    :newFieldObject="newDesignFieldObject"
                    :fields="designOptionFields"
                    :showManuCode="showManuCode"
                    :garment-type="garmentType"
                    :manufacturer-name="
                      (manufacturer && manufacturer.name) || ''
                    "
                  ></field-list-for-style>
                </v-row>
                <v-row v-else>
                  <div
                    class="w-100 d-flex justify-center align-center"
                    style="height: 80px"
                  >
                    <v-progress-circular
                      indeterminate
                      color="grey lighten-1"
                      size="30"
                      width="2"
                    ></v-progress-circular>
                  </div>
                </v-row>
              </v-container>
            </v-tab-item>
            <v-tab-item
              :class="$vuetify.breakpoint.xs ? 'px-3' : 'px-7'"
              value="measurements"
            >
              <v-container>
                <v-row v-if="isReady">
                  <!-- Selected Field Card -->
                  <field-list-for-measurement
                    ref="mfcMeasurement"
                    :newFieldObject="newMsmntFieldObject"
                    @deletefield="dfMeasurement"
                    @updateSortOrder="updateMeasurementOrder"
                    @updatedSortOrder="save"
                    @preview-form="selectFieldInPreviewMode"
                    @enable-preview="activePreviewMode"
                    @publish-all="publishAll"
                    @fetch-fields="fetchFields"
                    @updateMainFields="
                      (updatedMainField) => (mainFields = updatedMainField)
                    "
                    :fields="measurementFields"
                    :mainFields="mainFields"
                    :sectionFields="sectionFields"
                    :topFields="topFields"
                    :showManuCode="showManuCode"
                    :form="prevItem || prevGt"
                    :formId="formId"
                    :isDisplayPostureFieldValue="isDisplayPostureField"
                    :garment-type="garmentType"
                    :manufacturer-name="
                      (manufacturer && manufacturer.name) || ''
                    "
                  ></field-list-for-measurement>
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
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </div>

      <!-- full screen dialog for editing Design -->
      <edit-design-modal
        v-if="tab === 'design'"
        :fields="fields"
        :previewMode="previewMode"
        :active-field="activeField"
        :trimmingLibraries="trimmingLibraries"
        @closePreviewMode="closePreviewMode"
        ref="editDesign"
      />
      <!-- full screen dialog for editing Master Measurements -->
      <edit-measurement-modal
        v-if="tab === 'measurements'"
        :garment="garment"
        :previewMode="previewMode"
        :active-field="activeField"
        :trimmingLibraries="trimmingLibraries"
        @closePreviewMode="closePreviewMode"
        ref="editMeasurements"
      />
      <publish-all @publish-all="publishAllFieldsandOptions" ref="publishAll" />
    </v-card>
  </v-dialog>
</template>

<script>
  import PublishAll from '@/components/form-builder/DialogPublishAll.vue';
  import FieldListForStyle from '@/components/form-builder/FieldListForStyle.vue';
  import FieldListForMeasurement from '@/components/form-builder/FieldListForMeasurement.vue';
  import EditMeasurementModal from '@/components/store/edit-form/DialogEditMeasurements';
  import EditDesignModal from '@/components/store/edit-form/DialogEditDesign';
  import bookendDesign from '@/utils/bookendDesign.json';
  import bookendMeasurement from '@/utils/bookendMeasurment.json';
  import { isNotNullish } from '@/utils/utils.js';
  import { mapActions, mapGetters } from 'vuex';
  import FileSaver from 'file-saver';

  export default {
    components: {
      FieldListForStyle,
      FieldListForMeasurement,
      EditMeasurementModal,
      EditDesignModal,
      PublishAll,
    },
    props: {
      manufacturer: {
        type: Object,
        default: () => ({}),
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
        garmentTypeTemplateId: null,
        newMsmntFieldObject: null,
        topFields: null,
        newDesignFieldObject: null,
        measurementFields: null,
        sectionFields: null,
        mainFields: null,
        designOptionFields: null,
        isLoading: false,
        tab: 0,
        dialog: false,
        savingData: false,
        previewMode: false,
        activeField: null,
        fields: null,
        garment: null,
        hideFieldHint: false,
        prevGt: null,
        prevItem: null,
        trimmingLibraries: [],
        savedScrollPosition: 0,
      };
    },

    computed: {
      ...mapGetters({
        parentGarInfo: 'parentGarInfo',
        storeId: 'storeId',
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
        if (this.tab === 'design') {
          return 0;
        } else {
          return 1;
        }
      },
      formId() {
        return this.prevItem ? this.prevItem.id : this.prevGt.id;
      },
      isDisplayPostureField() {
        return this.prevItem
          ? this.prevItem.isDisplayPostureField
          : this.prevGt
          ? this.prevGt.isDisplayPostureField
          : true;
      },
      isGarmentTypePage() {
        return this.$route.name == 'garment-types';
      },
    },
    // mounted() {
    //   document.addEventListener("keydown", this.saveKey);
    // },
    // beforeDestroy() {
    //   document.removeEventListener("keydown", this.saveKey);
    // },
    watch: {
      dialog(value) {
        if (!value) {
          this.$emit('closed'); // Emit the closed event when the dialog is closed
        }

        if (value) {
          document.body.style.overflow = 'hidden';
          this.preventDocScroll();
        } else {
          document.body.style.overflow = '';
          this.resetDocScroll();
        }
      },
    },
    methods: {
      ...mapActions({
        setParGarInfo: 'setParentGarInfo', // will setOngoingCustomer
      }),
      preventDocScroll() {
        // Add logic here to prevent document scroll
        document.body.style.overflow = 'hidden';
      },
      resetDocScroll() {
        // Add logic here to allow document scroll again
        document.body.style.overflow = '';
      },
      async selectFieldInPreviewMode(field = null) {
        await this.getTrimmingLibraries();
        this.activePreviewMode(field);
      },
      close() {
        this.dialog = false;
      },
      async open(gt, item = null) {
        if (item) {
          // update this to store
          this.setParGarInfo(item);
        }
        const vm = this;
        vm.prevGt = gt;
        vm.prevItem = item;
        vm.isLoading = true;
        vm.dialog = true;
        vm.garmentTypeId = gt.id;
        vm.garmentTypeTemplateId = gt.id;

        vm.newMsmntFieldObject = {
          name: '',
          inputType: null,
          options: [],
          isGlobal: true,
          type: 'MEASUREMENT',
          parentGarmentTypeId: this.garmentTypeId,
          isTopField: false,
          isHideEmpty: false,
          logic: '',
          sectionId: null,
        };
        vm.newDesignFieldObject = {
          name: '',
          inputType: null,
          options: [],
          isGlobal: true,
          type: 'DESIGN_OPTION',
          parentGarmentTypeId: this.garmentTypeId,
          isTopField: false,
          isHideEmpty: false,
          logic: '',
          sectionId: null,
        };
        const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
        let apiUrl = '';
        let gttfbody = { parentGarmentTypeId: vm.garmentTypeId };
        if (vm.$route.name === 'admin-settings') {
          apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}&parentManufacturerId=${item.manufacturer.id}&storeId=${vm.storeId}`;
          gttfbody['parentManufacturerId'] = item.manufacturer.id;
          gttfbody['storeId'] = vm.storeId;
        } else if (vm.$route.name === 'garment-types') {
          apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}`;
        } else {
          apiUrl = `/field?parentGarmentTypeId=${vm.garmentTypeId}&parentManufacturerId=${item.manufacturer.id}`;
        }
        try {
          const gtReq = await vm.$http.get(apiUrl);
          const gtFields = gtReq.data;

          const measurementFields = gtFields.filter(
            (f) => f.type === 'MEASUREMENT' && !f.isTopField
          );
          const topFields = gtFields.filter(
            (f) => f.type === 'MEASUREMENT' && f.isTopField
          );
          const designOptionFields = gtFields.filter(
            (f) => f.type === 'DESIGN_OPTION'
          );

          this.measurementFields = measurementFields;
          this.mainFields = measurementFields.filter((el) => !el.sectionId);
          this.sectionFields = measurementFields.filter((el) => el.sectionId);
          this.designOptionFields = designOptionFields;
          this.topFields = topFields;

          this.isLoading = false;
          // get selected fields, set fields and selected arrays as props to modals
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
        const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
        const msmntGttToFields = vm.mainFields.map((f, i) => {
          const obj = {};
          obj.fieldId = f.id;
          obj.displayOrder = f.sortOrder;
          obj.sectionId = null;
          return obj;
        });
        const sectionGttToFields = vm.sectionFields.map((f, i) => {
          const obj = {};
          obj.fieldId = f.id;
          obj.displayOrder = i + 1;
          obj.sectionId = f.sectionId;
          return obj;
        });
        const topGttToFields = vm.topFields.map((f, i) => {
          const obj = {};
          obj.fieldId = f.id;
          obj.displayOrder = i + 1;
          obj.sectionId = null;
          return obj;
        });
        const designGttToFields = vm.designOptionFields.map((f, i) => {
          const obj = {};
          obj.fieldId = f.id;
          obj.displayOrder = f.sortOrder;
          obj.sectionId = null;
          return obj;
        });

        const gttToFields = msmntGttToFields.concat(
          sectionGttToFields,
          topGttToFields,
          designGttToFields
        );
        let payload = {
          fields: gttToFields,
        };
        if (vm.$route.name === 'admin-settings') {
          payload['parentManufacturerId'] = vm.parentGarInfo.manufacturer.id;
          payload['storeId'] = vm.storeId;
        }
        try {
          const gttfReq = await vm.$http.put(
            '/garment-type-templates/save-fields/' + this.garmentTypeTemplateId,
            payload,
            options
          );
          this.$emit('field-update', {
            ...this.prevGt,
            length: sectionGttToFields.length + designGttToFields.length,
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.savingData = false;
      },
      async saveAndExit() {
        const vm = this;
        if (vm.prevItem?.id) {
          let payload = {
            formId: vm.prevItem?.id,
            lastEditedBy:
              vm.$auth.user['https://api.mtmpro.com/firstName'] +
              ' ' +
              vm.$auth.user['https://api.mtmpro.com/lastName'],
          };
          try {
            const res = await vm.$http.post('/forms/lastEditedBy/', payload);
            // emit updated form back to parent
            this.$emit('formUpdated', res.data);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
        }
        // this.save();
        setTimeout(() => {
          this.tab = 0;
        }, 300);
        this.dialog = false;
      },
      async dfMeasurement(field) {
        const res = await this.deleteFormField(field.id);
        if (!res) {
          this.$refs.mfcMeasurement.deleteMeasurementField(false, field);
          return;
        }
        if (res) {
          if (field.isTopField) {
            this.topFields = this.topFields.filter((f) => f.id !== field.id);
            this.topFields.forEach((el) => {
              if (el.sortOrder > field.sortOrder) {
                el.sortOrder = el.sortOrder - 1;
              }
            });
          } else {
            this.measurementFields = this.measurementFields.filter(
              (f) => f.id !== field.id
            );
            if (!field.sectionId) {
              this.mainFields = this.mainFields.filter(
                (f) => f.id !== field.id
              );
              this.mainFields.forEach((el) => {
                if (el.sortOrder > field.sortOrder) {
                  el.sortOrder = el.sortOrder - 1;
                }
              });
            } else {
              const updatedSectionFields = _.cloneDeep(
                this.sectionFields
              ).filter((f) => f.id !== field.id);
              this.sectionFields = updatedSectionFields;
            }
          }
        }
        this.$refs.mfcMeasurement.deleteMeasurementField(true, field);
      },
      async dfDesign(field) {
        let res;
        if (field.subSection) {
          const result = await Promise.all([
            this.deleteDesignParentSectionId(field.parentSectionId, field.id),
            this.deleteFormField(field.id),
          ]);
          res = result.every(Boolean);
        } else {
          res = await this.deleteFormField(field.id);
        }
        if (res) {
          this.designOptionFields = this.designOptionFields.filter(
            (d) => d.id !== field.id
          );
          if (field.subSection) {
            const el = this.designOptionFields.find(
              (el) => el.id === field.parentSectionId
            );
            if (el) {
              let arrayEl = JSON.parse(el.wrapSection);
              arrayEl = arrayEl.filter((el) => el !== field.id);
              el.wrapSection = JSON.stringify(arrayEl);
            }
          }
          this.designOptionFields.forEach((el) => {
            if (el.sortOrder > field.sortOrder) {
              el.sortOrder = el.sortOrder - 1;
            }
          });
        }
        this.$refs.mfcDesign.resetRemovePrompt();
        await this.save();
      },
      async deleteDesignParentSectionId(parentId, fieldId) {
        try {
          const clonedDesignOptionFields = _.cloneDeep(this.designOptionFields);
          const fieldEl = clonedDesignOptionFields.find(
            (el) => el.id === parentId
          );
          if (fieldEl) {
            fieldEl.parentGarmentTypeId = fieldEl.parentGarmentType
              ? fieldEl.parentGarmentType.id
              : null;
            let arrayEl = JSON.parse(fieldEl.wrapSection);
            arrayEl = arrayEl.filter((el) => el !== fieldId);
            fieldEl.wrapSection = JSON.stringify(arrayEl);
            const payload = { ...fieldEl };
            await this.$http.put('/field/' + payload.id, payload);
            return true;
          } else {
            return false;
          }
        } catch (err) {
          return false;
        }
      },
      async deleteFormField(id) {
        const vm = this;
        try {
          const res = await vm.$http.delete('/field/' + id);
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
      createNewField() {
        if (this.tab === 'measurements') {
          this.$refs.mfcMeasurement.createNewField();
        } else {
          this.$refs.mfcDesign.createNewField();
        }
      },
      updateMeasurementOrder(val) {
        if (val.isTopField) {
          this.topFields.forEach((el) => {
            if (el.sortOrder >= val.sortOrder && el.id !== val.id) {
              el.sortOrder = el.sortOrder + 1;
            }
          });
        } else {
          if (!val.sectionId) {
            this.mainFields.forEach((el) => {
              if (el.sortOrder >= val.sortOrder && el.id !== val.id) {
                el.sortOrder = el.sortOrder + 1;
              }
            });
          } else {
            this.sectionFields.forEach((el) => {
              if (el.sortOrder >= val.sortOrder && el.id !== val.id) {
                el.sortOrder = el.sortOrder + 1;
              }
            });
          }
        }
        this.save();
      },
      updateDesignOrder(val) {
        this.designOptionFields.forEach((el) => {
          if (el.sortOrder >= val.sortOrder && el.id !== val.id) {
            el.sortOrder = el.sortOrder + 1;
          }
        });
        this.save();
      },
      async publishAllFieldsandOptions() {
        const vm = this;
        if (vm.tab === 'design') {
          const fieldIds = [];
          const optionIds = [];
          vm.designOptionFields.forEach((field) => {
            if (field.status === 'draft') {
              fieldIds.push(field.id);
            }
          });
          vm.designOptionFields.forEach((field) => {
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
        } else if (vm.tab === 'measurements') {
          const fieldIds = [];
          const optionIds = [];
          const allFields = [...vm.measurementFields, ...vm.topFields];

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
        }
      },
      publishAll() {
        this.$refs.publishAll.open();
      },
      async activePreviewMode(field = null) {
        const scrollContainer = document.querySelector('.overflow-scroll');
        if (scrollContainer) {
          this.savedScrollPosition = scrollContainer.scrollTop;
        } else {
          this.savedScrollPosition = 0;
        }
        await this.getTrimmingLibraries();
        await this.$nextTick();
        const vm = this;
        vm.activeField = field;
        vm.previewMode = true;
        vm.fields = {};
        vm.garment = [];
        if (vm.tab === 'measurements') {
          vm.garment = bookendMeasurement;
          if (vm.garment[1].emFor === 'master-set') {
            vm.garment[1].form = _.cloneDeep([
              ...vm.topFields,
              ...vm.sectionFields,
              ...vm.mainFields,
            ]);
            vm.garment[1].name = vm.garmentType || vm.prevGt.name;
            vm.garment[1].sections = [];
            vm.garment[1].formObj = vm.prevItem || vm.prevGt;
            vm.garment[1].measurementSection = null;
            vm.garment[1].garmentType = vm.prevItem?.garmentType || vm.prevGt;
            vm.garment[1].manufacturer = vm.prevItem?.manufacturer || {};
          }
          this.checkMeasurementSections();
          setTimeout(() => {
            vm.$refs.editMeasurements.open(
              false,
              vm.manufacturer ? vm.manufacturer.id : null
            );
          }, 0);
        } else if (vm.tab === 'design') {
          const insertInSortedOrder = (arr, el) => {
            const index = arr.findIndex((e) => e.sortOrder > el.sortOrder);
            if (index === -1) {
              arr.push(el);
            } else {
              arr.splice(index, 0, el);
            }
          };
          vm.fields = {
            compositeGarmentType: null,
            garmentType: {
              name: vm.garmentType,
              childFields: JSON.parse(JSON.stringify(bookendDesign)),
            },
          };
          vm.designOptionFields.forEach((userfield) => {
            const found = vm.fields.garmentType.childFields.filter(
              (el) => el.name === userfield.name && el.id === userfield.id
            );
            if (found && !found.length) {
              insertInSortedOrder(
                vm.fields.garmentType.childFields,
                JSON.parse(JSON.stringify(userfield))
              );
            }
          });
          setTimeout(() => {
            vm.$refs.editDesign.open(
              vm.manufacturer ? vm.manufacturer.id : null
            );
          }, 0);
        }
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
      async getTrimmingLibraries() {
        const vm = this;
        const payload = {};

        // derive manufacturer id from multiple possible sources
        const manuId =
          vm.parentGarInfo?.manufacturer?.id ||
          vm.prevItem?.manufacturer?.id ||
          vm.manufacturer?.id;
        if (manuId) {
          payload.manufacturerId = manuId;
        }

        const storeId = vm.parentGarInfo?.store?.id || vm.prevItem?.store?.id;
        if (storeId) {
          payload.storeId = storeId;
          payload.includeTemplates = true;
        }

        // payload may be empty; backend will interpret that as "all global libs".
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);
          vm.trimmingLibraries = resp.data;
        } catch (error) {
          const obj = {
            message: `${
              error.response?.statusText ?? 'Error fetching trimming libraries'
            }`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      closePreviewMode() {
        this.previewMode = false;
        this.activeField = null;
        this.$nextTick(() => {
          const scrollContainer = document.querySelector('.overflow-scroll');
          if (scrollContainer) {
            scrollContainer.scrollTop = this.savedScrollPosition;
          }
        });
        // this.fetchFields();
      },
      fetchFields() {
        this.open(this.prevGt, this.prevItem);
      },
      async downloadForm() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/forms/export/${vm.formId}`, {
            responseType: 'blob',
          });
          FileSaver.saveAs(
            resp.data,
            `${vm.manufacturer.name} - ${vm.garmentType}.xlsx`
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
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
