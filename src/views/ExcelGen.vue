<template>
  <v-btn color="primary" @click="generateExcel">Download Excel</v-btn>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import ExcelJS from 'exceljs';
  import { saveAs } from 'file-saver';

  import {
    getParsedJson,
    isNonSelected,
    isNotNullish,
    isGarmentShowBasted,
    parseWriteInContentForMultiSelect,
  } from '@/utils/utils';
  import { filters, trimZero } from '@/utils/filters';
  import {
    checkEmpty,
    getTryonValues,
    getNumericConv,
    getNumericAllowanceConv,
    getTryonSizeConv,
    getAlterationConv,
  } from '@/utils/pdfUtils';
  import { isVisibleField, checkVisibleFields } from '@/utils/logicUtils';
  import { SECOND_FABRIC, THIRD_FABRIC } from '@/utils/utils';
  import mixin from '@/utils/mixin';
  import _ from 'lodash';
  import { DATE_FORMATS } from '@/utils/constant';

  export default {
    components: {},
    mixins: [mixin],
    data() {
      return {
        garment: {},
        customer: {},
        store: {},
        lockedData: [],
        loading: true,
        finishedRendering: false,
        cols: 2,
        mCols: 2,
        fabricRotate: null,
        fabricRotate2: null,
        fabricRotate3: null,
        fabricSourceName: '',
        secondFabricObj: _.cloneDeep(SECOND_FABRIC),
        thirdFabricObj: _.cloneDeep(THIRD_FABRIC),
        lockedFields: [],
        tryonSizeFields: [],
        hasTopFields: null,
        fabric: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric2: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric3: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        isPOEnabled: false,
        manufacturerData: null,
        fabricSources: [],
        customerProfiles: [],
        defaultProfileFields: [],
        forms: [],
        customerMeasurementSections: [],
        trimmingLibraries: [],
      };
    },
    created() {
      this.secondFabricObj.form.splice(4, 1);
      this.thirdFabricObj.form.splice(4, 1);
      this.fetchGarmentCards();
    },
    filters,
    computed: {
      storeLocationName() {
        return this.garment.order && this.garment.order.storeLocation
          ? this.garment.order.storeLocation.location
          : '';
      },
      garmentName() {
        if (
          this.garment &&
          Object.keys(this.garment).length &&
          this.garment.form
        ) {
          if (this.garment.form.compositeGarmentType) {
            return this.garment.form.compositeGarmentType.name;
          } else {
            return this.garment.form.garmentType.name;
          }
        } else if (this.garment.garmentTypeName) {
          return this.garment.garmentTypeName;
        } else {
          return 'EMPTY garmentName';
        }
      },
      manufacturerDisplayName() {
        if (
          this.garment &&
          Object.keys(this.garment).length &&
          this.garment.form
        ) {
          let showName = null;
          if (
            this.garment.form.manufacturer.displayName &&
            this.garment.form.manufacturer.displayName.length
          ) {
            this.garment.form.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.store.id) {
                showName = ele.displayName;
              }
            });
          } else {
            showName = this.garment.form.manufacturer.name;
          }
          if (!showName) {
            showName = this.garment.form.manufacturer.name;
          }
          return showName;
        } else {
          return 'EMPTY manufacturerName';
        }
      },
      bookend_design_top() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = [
            'garment number',
            'priority',
            'expected by',
            'last order',
          ];
          const BDT = this.lockedData.filter((el) => allowed.includes(el.name));
          BDT.forEach((val) => {
            if (val.name === 'priority' && !val.value) {
              val.value = 'Standard';
            } else if (val.name === 'expected by' && val.value) {
              val.value = filters.filteredDate(val.value);
            }
          });
          return BDT;
        } else {
          return [];
        }
      },
      fabricImage() {
        if (this.lockedData && this.lockedData.length) {
          const BDT = this.lockedData.filter(
            (el) => el.name === 'fabric image'
          );
          //update fabric image
          if (BDT[0] && BDT[0].value) {
            BDT[0].value = this.UpdateFabricURL(BDT[0].value);
          }
          return BDT[0] ? BDT[0].value : '';
        } else {
          return '';
        }
      },
      bookend_design_top_garment_details() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = [
            'garment number',
            'priority',
            'expected by',
            'fabric image',
            'last order',
          ];
          const BDT = this.lockedData.filter(
            (el) =>
              !allowed.includes(el.name) && el.type === 'BOOKEND_DESIGN_TOP'
          );
          let newData = _.cloneDeep(BDT);
          if (this.isPOEnabled) {
            const item = newData.find((el) => el.name === 'fabric length');
            if (
              item &&
              !this.fabric.isStockFabric &&
              this.fabric.fabric_unit != this.fabric.fabric_target_unit
            ) {
              if (!this.fabric.fabric_unit) {
                item.value = item.value * 0.9144;
              } else {
                item.value = item.value * 1.09361;
              }
            }
            if (item) {
              item.value = +item.value;
              if (isNaN(item.value)) {
                item.value = 0;
              }
              if (this.fabric.isStockFabric) {
                if (this.fabric.fabric_unit) {
                  item.value = `${trimZero(item.value.toFixed(1))} m`;
                } else {
                  item.value = `${trimZero(item.value.toFixed(3))} y`;
                }
              } else {
                if (this.fabric.fabric_target_unit) {
                  item.value = `${trimZero(item.value.toFixed(1))} m`;
                } else {
                  item.value = `${trimZero(item.value.toFixed(3))} y`;
                }
              }
            }
          }
          // in case of manufacturer supplier only
          // if (this.garment.option == 1) {
          //   const sourceField = newData.find(
          //     (el) =>
          //       el.type === "BOOKEND_DESIGN_TOP" &&
          //       el.name == "source" &&
          //       el.header.includes("fabric")
          //   );
          //   if (sourceField) {
          //     sourceField.value = "Manufacturer";
          //   }
          // }
          if (
            !this.garment.hasCMTFabrics &&
            !this.garment.hasManufacturerOrderedFabrics &&
            !this.garment.hasManufacturerFabrics
          ) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'source' &&
                el.header.includes('fabric')
              );
            });
          }
          // check if in-stock fabric
          const sourceField = newData.find(
            (el) =>
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'source' &&
              el.header.includes('fabric')
          );
          if (
            sourceField &&
            (sourceField.value === 'In-Stock' ||
              sourceField.selectedItem === 'In-Stock') &&
            ((this.garment.isStockFabric && this.garment.fabric_source_id) ||
              (this.garment.isStockFabric2 && this.garment.fabric_source_id2) ||
              (this.garment.isStockFabric3 && this.garment.fabric_source_id3))
          ) {
            sourceField.selectedItem = 'Manufacturer';
            sourceField.value = 'Manufacturer';
          }
          if (!this.hasCollectionField) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'collection' &&
                el.header.includes('fabric')
              );
            });
          }
          if (!this.hasDescriptionField) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'description' &&
                el.header.includes('fabric')
              );
            });
          }
          if (!this.hasCompositionField) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'composition' &&
                el.header.includes('fabric')
              );
            });
          }
          if (!this.hasLengthField || !this.hasLengthField1) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'fabric length' &&
                el.header.includes('fabric')
              );
            });
          } else {
            const fabricLength = newData.filter(
              (el) => el.name === 'fabric length'
            );
            if (fabricLength?.length > 0) {
              fabricLength[0].value = fabricLength[0].value.replace(
                'm',
                ' meters'
              );
              fabricLength[0].value = fabricLength[0].value.replace(
                'y',
                ' yards'
              );
            }
          }
          return newData;
        } else {
          return [];
        }
      },
      designColumns() {
        if (
          this.lockedData &&
          this.lockedData.length &&
          ((this.garment.form && this.garment.form.garmentType) ||
            this.garment.garmentType === 'single')
        ) {
          const UDT = this.lockedData.filter(
            (el) =>
              el.type === 'DESIGN_OPTION' && el.inputType !== 'WRAP_SECTION'
          );
          UDT.forEach((el) => {
            if (el.inputType === 'MULTI_SELECT' && el.value) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              let gtfselArray;
              if (el.value.charAt(0) === '[') {
                gtfselArray = getParsedJson(el.value);
              } else {
                gtfselArray = el.value.split(',');
              }
              const selectedArray = [];
              gtfselArray.forEach((element) => {
                let selectedVal;
                if (typeof element !== 'string') {
                  element = element.value;
                }
                if (element.includes('>')) {
                  selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0] ? selectedVal[0] : '',
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                } else {
                  const option = el.options.find((op) => op.value === element);
                  selectedArray.push({
                    value: element ? element : '',
                    mfCode: '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
              });
              if (this.garment.garmentStatus !== 'locked') {
                el.selectedItem = selectedArray;
              } else {
                el.value = selectedArray;
              }
            }
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
          });
          let columns = [];
          let newUDT = [...UDT];
          if (this.store.isLogicField) {
            let fields = [...newUDT];
            for (const field of fields) {
              field.isVisible = true;
            }
            newUDT.forEach((field) => {
              field.isVisible = isVisibleField(
                this.store.isLogicField,
                field,
                newUDT
              );
            });
            checkVisibleFields(fields, true);
            newUDT = newUDT.filter((field) => field.isVisible);
            newUDT = newUDT.filter((field) => {
              if (field.isHideEmpty && checkEmpty(field)) {
                return false;
              }
              return true;
            });
          }
          let mid = Math.ceil(newUDT.length / this.cols);
          for (let col = 0; col < this.cols; col++) {
            columns.push(newUDT.slice(col * mid, col * mid + mid));
          }
          return columns;
        } else {
          return [];
        }
      },
      //computed property to construct new structure UI for composite garments merging 2 computed property
      structureComposite() {
        let compositeParentArray = [];
        if (this.measurementColumnsComposite && this.designColumnsComposite) {
          const measurement = this.measurementColumnsComposite;
          const design = this.designColumnsComposite;
          design.forEach((el, index) => {
            compositeParentArray.push({
              design: [el],
              measurement: [measurement[index]],
            });
          });
        }
        return compositeParentArray;
      },
      designColumnsComposite() {
        if (
          this.lockedData &&
          this.lockedData.length &&
          ((this.garment.form && this.garment.form.compositeGarmentType) ||
            this.garment.garmentType === 'composite')
        ) {
          const UDT = this.lockedData.filter(
            (el) => el.type === 'DESIGN_OPTION'
          );
          UDT.forEach((el) => {
            if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus !== 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              const arrayValue = el.value.split(',');
              const selectedArray = [];
              if (arrayValue && arrayValue.length) {
                for (const element of arrayValue) {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
                el.selectedItem = selectedArray;
              }
              el.value = arrayValue;
              // el.selectedItem = arrayValue;
            } else if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              let gtfselArray;
              if (el.value.charAt(0) === '[') {
                gtfselArray = getParsedJson(el.value);
              } else {
                gtfselArray = el.value.split(',');
              }
              const selectedArray = [];
              gtfselArray.forEach((element) => {
                let selectedVal;
                if (typeof element !== 'string') {
                  element = element.value;
                }
                if (element.includes('>')) {
                  selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0] ? selectedVal[0] : '',
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                } else {
                  const option = el.options.find((op) => op.value === element);
                  selectedArray.push({
                    value: element ? element : '',
                    mfCode: '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
              });
              el.value = selectedArray;
            }
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value.split('->');
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value.split('->');
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
          });
          let garmentType = [];
          if (this.garment.form) {
            this.garment.form.compositeGarmentType.garmentTypeData.forEach(
              (el) => {
                garmentType.push({ gType: el.name });
              }
            );
          } else {
            UDT.forEach((el) => {
              const found = garmentType.filter(
                (f) => f.gType === el.parentGarmentType.name
              );
              if (found && !found.length) {
                garmentType.push({ gType: el.parentGarmentType.name });
              }
            });
          }
          garmentType.forEach((ele) => {
            ele['childField'] = [];
            UDT.forEach((el) => {
              if (el.parentGarmentType?.name === ele.gType) {
                ele.childField.push(el);
              }
            });
          });
          garmentType.forEach((el) => {
            let columns = [];
            if (this.store.isLogicField) {
              let fields = [...el.childField];
              for (const field of fields) {
                field.isVisible = true;
              }
              fields.forEach((field) => {
                field.isVisible = isVisibleField(
                  this.store.isLogicField,
                  field,
                  el.childField
                );
              });
              checkVisibleFields(fields, true);
              el.childField = el.childField.filter((field) => field.isVisible);
              el.childField = el.childField.filter((field) => {
                if (field.isHideEmpty && checkEmpty(field)) {
                  return false;
                }
                return true;
              });
            }
            // const fields = el.childField.filter((field) =>
            //   isVisibleField(this.store.isLogicField, field, el.childField)
            // );
            let mid = Math.ceil(el.childField.length / this.cols);
            for (let col = 0; col < this.cols; col++) {
              columns.push(el.childField.slice(col * mid, col * mid + mid));
            }
            el.childField = columns;
          });
          return garmentType;
        } else {
          return [];
        }
      },
      backBookendDesign() {
        if (this.lockedData && this.lockedData.length) {
          const BDB = this.lockedData.filter(
            (el) => el.type === 'BOOKEND_DESIGN_BOTTOM' && el.value
          );
          return BDB;
        } else {
          return [];
        }
      },
      bookend_measurement_top() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = ['Height', 'Weight'];
          var BMT = this.lockedData.filter((el) => allowed.includes(el.name));
          BMT.forEach((item) => {
            item.manufacturerData = this.manufacturerData;
            item.isShowConversions = true;
          });
          return BMT;
        } else {
          return [];
        }
      },
      measurementColumns() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = ['Height', 'Weight'];
          const UMT = this.lockedData.filter(
            (el) =>
              el.type === 'MEASUREMENT' &&
              !allowed.includes(el.name) &&
              el.inputType !== 'IMAGE'
          );
          if (
            this.tryonSizeFields.length &&
            this.garment.garmentStatus !== 'locked'
          ) {
            const tryonSizeField = this.tryonSizeFields[0];
            UMT.unshift({
              adminSnapshot: true,
              createdBy: 'managedForm',
              extra: 'list,md,none,none',
              // fieldUid: "141b2191-2c49-4298-bcfc-b91fe7a0aa70",
              globalField: null,
              globalStatus: true,
              header: 'Custom form',
              hint: '',
              id: 0,
              inputType: 'TRY_ON_SIZE',
              tryonSizeField: true,
              isGlobal: true,
              isTopField: false,
              isVisible: true,
              logic: '',
              mfCode: null,
              name: 'Try-on Size',
              options: [],
              parentGarmentType: {},
              parentManufacturer: {},
              required: false,
              selectStatus: true,
              value: `${tryonSizeField.size} ${tryonSizeField.length}`,
              sortOrder: 0,
              store: null,
              tid: 0,
              toShow: true,
              type: 'MEASUREMENT',
            });
          }
          UMT.forEach((el) => {
            // in case of locked garment
            if (el.field) {
              el.sectionId = el.field.sectionId;
            }
            if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus !== 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              const arrayValue = el.value.split(',');
              const selectedArray = [];
              if (arrayValue && arrayValue.length) {
                for (const element of arrayValue) {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
                el.selectedItem = selectedArray;
              }
              el.value = arrayValue;
            } else if (
              el.inputType === 'MULTI_SELECT' &&
              typeof el.value == 'string' &&
              this.garment.garmentStatus === 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              el.value = getParsedJson(el.value) || [];
              const selectedArray = [];
              el.value.forEach((element) => {
                if (isNotNullish(element) && typeof element === 'object') {
                  selectedArray.push(element);
                  return;
                }
                const selectedVal = (element || '').split('->');
                const option = el.options.find(
                  (op) => op.value === selectedVal[0]
                );
                selectedArray.push({
                  value: selectedVal ? selectedVal[0] : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                  isWriteInContentField:
                    option && option.itemType === 'WRITE_IN',
                  writeInContent: option ? option.writeInContent : '',
                });
              });
              el.value = selectedArray;
            }
            const typeOF = typeof el.value;
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue = el.options.find(
                (el) => el.value === selectedVal[0]
              );
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.options[selectedVal[0]]
                      ? el.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue =
                el.field &&
                el.field.options.find((el) => el.value === selectedVal[0]);
              // A numeric value matching no option is used as an index into
              // the option list, which needs a live field. A deleted field has
              // none, so fall through to the raw snapshot value.
              if (
                el.field &&
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.field.options[selectedVal[0]]
                      ? el.field.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            }
          });
          let columns = [];
          const newUMT = this.checkTopFields(UMT);
          let mid = Math.ceil(newUMT.length / this.mCols);
          for (let col = 0; col < this.mCols; col++) {
            columns.push(newUMT.slice(col * mid, col * mid + mid));
          }
          return columns;
        } else {
          return [];
        }
      },
      measurementColumnsComposite() {
        if (
          this.lockedData &&
          this.lockedData.length &&
          ((this.garment.form && this.garment.form.compositeGarmentType) ||
            this.garment.garmentType === 'composite')
        ) {
          const allowed = ['Height', 'Weight'];
          const UMT = this.lockedData.filter(
            (el) =>
              el.type === 'MEASUREMENT' &&
              !allowed.includes(el.name) &&
              el.inputType !== 'IMAGE'
          );
          UMT.forEach((el) => {
            // in case of locked garment
            if (el.field) {
              el.sectionId = el.field.sectionId;
            }
            if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus !== 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              const arrayValue = el.value.split(',');
              const selectedArray = [];
              if (arrayValue && arrayValue.length) {
                for (const element of arrayValue) {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
                el.selectedItem = selectedArray;
              }
              el.value = arrayValue;
            } else if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              if (el.value.charAt(0) === '[') {
                el.value = getParsedJson(el.value);
                const selectedArray = [];
                el.value.forEach((element) => {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                });
                el.value = selectedArray;
              } else {
                const arrayValue = el.value.split(',');
                const selectedArray = [];
                if (arrayValue && arrayValue.length) {
                  for (const element of arrayValue) {
                    const selectedVal = element.split('->');
                    const option = el.options.find(
                      (op) => op.value === selectedVal[0]
                    );
                    selectedArray.push({
                      value: selectedVal[0],
                      mfCode: selectedVal[1] ? selectedVal[1] : '',
                      isWriteInContentField:
                        option && option.itemType === 'WRITE_IN',
                      writeInContent: option ? option.writeInContent : '',
                    });
                  }
                  el.value = selectedArray;
                }
              }
            }
            const typeOF = typeof el.value;
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue = el.options.find(
                (el) => el.value === selectedVal[0]
              );
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.options[selectedVal[0]]
                      ? el.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue =
                el.field &&
                el.field.options.find((el) => el.value === selectedVal[0]);
              // A numeric value matching no option is used as an index into
              // the option list, which needs a live field. A deleted field has
              // none, so fall through to the raw snapshot value.
              if (
                el.field &&
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.field.options[selectedVal[0]]
                      ? el.field.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            }
          });
          let garmentType = [];
          if (this.garment.form) {
            this.garment.form.compositeGarmentType.garmentTypeData.forEach(
              (el) => {
                garmentType.push({
                  id: el.id,
                  gType: el.name,
                });
              }
            );
          } else {
            UMT.forEach((el) => {
              const found = garmentType.filter(
                (f) =>
                  el.parentGarmentType && f.gType === el.parentGarmentType?.name
              );
              if (found && !found.length && el.parentGarmentType) {
                garmentType.push({
                  id: el.parentGarmentType.id,
                  gType: el.parentGarmentType.name,
                });
              }
            });
          }
          garmentType.forEach((ele, index) => {
            ele['childField'] = [];

            if (this.tryonSizeFields.length) {
              const tryonSizeField = this.tryonSizeFields.find(
                (el) => el.garmentTypeId == ele.id
              );
              if (tryonSizeField && this.garment.garmentStatus !== 'locked') {
                UMT.unshift({
                  adminSnapshot: true,
                  createdBy: 'managedForm',
                  extra: 'list,md,none,none',
                  // fieldUid: "141b2191-2c49-4298-bcfc-b91fe7a0aa70",
                  globalField: null,
                  globalStatus: true,
                  header: 'Custom form',
                  hint: '',
                  id: 0,
                  inputType: 'TRY_ON_SIZE',
                  tryonSizeField: true,
                  isGlobal: true,
                  isTopField: false,
                  isVisible: true,
                  logic: '',
                  mfCode: null,
                  name: 'Try-on Size',
                  options: [],
                  parentGarmentType: {
                    ...ele,
                    name: ele.gType,
                  },
                  parentManufacturer: {},
                  required: false,
                  selectStatus: true,
                  value: `${tryonSizeField.size} ${tryonSizeField.length}`,
                  sortOrder: 0,
                  store: null,
                  tid: 0,
                  toShow: true,
                  type: 'MEASUREMENT',
                });
              }
            }
            UMT.forEach((el) => {
              if (
                (el.parentGarmentType &&
                  el.parentGarmentType?.name === ele.gType) ||
                (!el.parentGarmentType && !index)
              ) {
                ele.childField.push(el);
              }
            });
          });
          garmentType.forEach((el) => {
            let columns = [];
            el.childField = this.checkTopFields(el.childField, true, el.id);
            let mid = Math.ceil(el.childField.length / this.cols);
            for (let col = 0; col < this.cols; col++) {
              columns.push(el.childField.slice(col * mid, col * mid + mid));
            }
            el.childField = columns;
          });
          return garmentType;
        } else {
          return [];
        }
      },
      bookend_measurement_bottom() {
        if (this.lockedData && this.lockedData.length) {
          const BMB = this.lockedData.filter(
            (el) =>
              el.type === 'MEASUREMENT' && el.inputType === 'IMAGE' && el.value
          );
          return BMB;
        } else {
          return [];
        }
      },
      hasSaleType() {
        return (
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing' ||
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing (Preloaded)' ||
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing Default'
        );
      },
      tryonFittingName() {
        const tryonFittingType = this.garment.tryonFittingType;
        let str = 'Try-On';
        if (tryonFittingType === 'rag') str = 'Rag';
        else if (tryonFittingType === 'basted') str = 'Basted';
        return `${str} Fitting`;
      },
      tryonFittingLabel() {
        if (this.garment.isTryonFitting) {
          const tryonFittingType = this.garment.tryonFittingType;
          let str = 'Try-On';
          switch (tryonFittingType) {
            case 'rag':
              str = 'Rag';
              break;
            case 'basted':
              str = 'Basted';
              break;
          }
          return `${str} Fitting Requested`;
        } else {
          return 'No';
        }
      },
      filteredDesignTopItems() {
        if (!this.garment) {
          return [];
        }
        let items = [...this.bookend_design_top];
        items = items.filter((el) => el.name !== 'expected by');
        if (isGarmentShowBasted(this.garment)) {
          items.push({
            name: this.tryonFittingName,
            value: this.tryonFittingLabel,
          });
        }
        if (!this.hasSaleType) {
          return items;
        }
        items.push({
          name: 'Sale Type',
          value: this.garment.order.saleType,
        });
        return items;
      },
      isDisplayPostureField() {
        if (!this.garment) {
          return true;
        }
        if (this.garment.garmentStatus === 'locked') {
          return this.garment.isDisplayPostureField;
        } else {
          return this.garment.form.isDisplayPostureField;
        }
      },
      hasCollectionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollection;
      },
      hasDescriptionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabDesc;
      },
      hasCompositionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabComposition;
      },
      hasLengthField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabLength;
      },
      secondFabricFields() {
        let items = [...this.secondFabricObj.form];
        if (!this.hasCollectionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'collection' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasDescriptionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'description' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasCompositionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'composition' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasLengthField || !this.hasLengthField2) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'fabric length' &&
              el.header.includes('fabric')
            );
          });
        } else {
          const fabricLength = items.filter(
            (el) => el.name === 'fabric length'
          );
          if (fabricLength?.length > 0) {
            fabricLength[0].value = fabricLength[0].value.replace(
              'm',
              ' meters'
            );
            fabricLength[0].value = fabricLength[0].value.replace(
              'y',
              ' yards'
            );
          }
        }
        return items;
      },
      thirdFabricFields() {
        let items = [...this.thirdFabricObj.form];
        if (!this.hasCollectionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'collection' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasDescriptionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'description' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasCompositionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'composition' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasLengthField || !this.hasLengthField3) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'fabric length' &&
              el.header.includes('fabric')
            );
          });
        } else {
          const fabricLength = items.filter(
            (el) => el.name === 'fabric length'
          );
          if (fabricLength?.length > 0) {
            fabricLength[0].value = fabricLength[0].value.replace(
              'm',
              ' meters'
            );
            fabricLength[0].value = fabricLength[0].value.replace(
              'y',
              ' yards'
            );
          }
        }
        return items;
      },
      hasLengthField1() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !this.fabric.isStockFabric;
        }
        return true;
      },
      hasLengthField2() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric2.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric2.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !this.fabric2.isStockFabric;
        }
        return true;
      },
      hasLengthField3() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric3.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric3.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !this.fabric3.isStockFabric;
        }
        return true;
      },
      showHeight() {
        return this.garment.showHeight;
      },
      showWeight() {
        return this.garment.showWeight;
      },
      showMeasurementType() {
        return (
          this.garment.showMeasurementType || this.garment.showMeasurementType1
        );
      },
      showHeightWeightField() {
        return this.showHeight || this.showWeight;
      },
      // active section id for single garments
      activeSectionId() {
        if (
          !this.garment ||
          !this.garment.form ||
          !this.garment.form.garmentType
        ) {
          return null;
        }

        return this.getActiveSectionId(this.garment.form.garmentType.id);
      },
    },
    methods: {
      getNumericConv,
      getNumericAllowanceConv,
      getTryonSizeConv,
      getAlterationConv,
      checkShowField(item) {
        if (item.name === 'Height') {
          return this.showHeight;
        } else if (item.name === 'Weight') {
          return this.showWeight;
        } else {
          return true;
        }
      },
      isCustomProfile(garmentTypeId) {
        return (
          this.store.isMeasurementProfileEnabled &&
          this.garment.isUseFitProfiles &&
          this.customerProfiles.some(
            (el) => el.parentGarmentType.id === garmentTypeId
          )
        );
      },
      isDifferentFromDefault(item) {
        if (
          item.parentGarmentType &&
          !this.isCustomProfile(item.parentGarmentType.id)
        ) {
          return false;
        }
        if (this.garment.garmentStatus === 'locked') {
          if (item.isTopField) {
            return false;
          }
          const el = this.defaultProfileFields.find(
            (el) => el.field.id === item.fieldId
          );
          if (!el) {
            return false;
          }

          if (item.inputType === 'MULTI_SELECT') {
            if (el.selected.length === 0 && item.value.length === 0) {
              return false;
            } else if (item.value.length === 0 || el.selected.length === 0) {
              return true;
            } else if (item.value.length !== el.selected.length) {
              return true;
            }
            const arr = el.selected.slice();
            arr.sort();
            for (let i = 0; i < arr.length; i++) {
              const selectedValue = this.getLockedMultiValueFromItem(
                el,
                arr[i]
              );
              if (
                !item.value.some((itemVal) => itemVal.value == selectedValue)
              ) {
                return true;
              }
            }
            return false;
          } else if (item.inputType === 'SINGLE_SELECT') {
            if (isNonSelected(el.selected) && isNonSelected(item.value.value)) {
              return false;
            } else if (isNonSelected(el.selected)) {
              return true;
            }
            return this.getSingleValueFromItem(el) !== item.value.value;
          } else if (item.inputType === 'TRIMMING_LIBRARY') {
            if (isNonSelected(el.selected) && isNonSelected(item.value.value)) {
              return false;
            } else if (isNonSelected(el.selected)) {
              return true;
            }
            return this.getSingleValueFromItem(el) !== item.value.value;
          } else {
            return el.selected !== item.value;
          }
        } else {
          if (item.isTopField) {
            return false;
          }
          const el = this.defaultProfileFields.find(
            (el) => el.field.id === item.id
          );
          if (!el || item.gtfsId === el.gtfs.id) {
            return false;
          }
          if (item.inputType === 'MULTI_SELECT') {
            if (el.selected.length === 0 && !item.value) {
              return false;
            } else if (!item.value || el.selected.length === 0) {
              return true;
            }
            const arr = el.selected.slice();
            arr.sort();
            for (let i = 0; i < arr.length; i++) {
              const selectedValue = this.getLockedMultiValueFromItem(
                el,
                arr[i]
              );
              if (
                !item.value.some((itemVal) => itemVal.value == selectedValue)
              ) {
                return true;
              }
            }
            return false;
          } else if (item.inputType === 'SINGLE_SELECT') {
            const optionValue = this.getSingleValueFromItem(
              item.options,
              el.selected
            );
            if (!optionValue && isNonSelected(item.value.value)) {
              return false;
            }
            return !optionValue || optionValue !== item.value.value;
          } else if (item.inputType === 'TRIMMING_LIBRARY') {
            const optionValue = this.getSingleValueFromItem(
              item.libraryOptions,
              el.selected
            );
            if (!optionValue && isNonSelected(item.value.value)) {
              return false;
            }
            return !optionValue || optionValue !== item.value.value;
          } else {
            return el.selected !== item.value;
          }
        }
      },
      formatDisplayDate(date) {
        const storeDateFormat = this.store.dateFormat;
        if (!date) return '';
        const d = new Date(date);
        if (isNaN(d)) return '';
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear().toString();
        const shortYear = year.slice(-2);
        switch (storeDateFormat) {
          case DATE_FORMATS.European:
            return `${day}/${month}/${shortYear}`;
          case DATE_FORMATS.ISO:
            return `${year}/${month}/${day}`;
          default: // US
            return `${month}/${day}/${shortYear}`;
        }
      },
      expandTrimmingLibraries(options, libraries) {
        const expanded = [];

        const sortedInputOptions = [...options].sort(
          (a, b) => a.displayOrder - b.displayOrder
        );

        for (const opt of sortedInputOptions) {
          if (opt.itemType === 'TRIMMING_LIBRARY') {
            const library = libraries.find((l) => l.id === opt.appendLibraryId);
            if (!library || !Array.isArray(library.options)) continue;

            const sortedLibOptions = [...library.options].sort(
              (a, b) => a.displayOrder - b.displayOrder
            );

            for (const libOpt of sortedLibOptions) {
              expanded.push({
                ...libOpt,
              });
            }
            continue;
          }
          expanded.push(opt);
        }

        return expanded.map((item, index) => ({
          ...item,
          displayOrder: index,
        }));
      },
      async getTrimmingLibraries() {
        const vm = this;
        let payload;
        payload = {
          manufacturerId: vm.manufacturerData?.manuId,
        };

        if (vm.store) {
          payload.storeId = vm.store?.id;
        }
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);
          vm.trimmingLibraries = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchGarmentCards() {
        this.fabricRotate = null;
        this.fabricRotate2 = null;
        this.fabricRotate3 = null;
        const vm = this;
        vm.loading = true;
        try {
          const resp = await vm.$http.get(
            `/garment/get-pdf-data?token=${vm.$route.query.token}`
          );
          vm.garment = resp.data.garment;
          vm.customer = resp.data.customer;
          vm.store = resp.data.store;
          vm.lockedData = resp.data.lockedData;
          vm.manufacturerData = resp.data.manufacturerData;
          vm.fabricSources = resp.data.fabricSources;
          vm.customerProfiles = resp.data.customerProfiles;
          await vm.getTrimmingLibraries();
          await vm.fitFabricImage(vm.fabricImage);
          await vm.fitFabricImage2(vm.garment.fabric_image2);
          await vm.fitFabricImage3(vm.garment.fabric_image3);
          vm.lockedData = vm.lockedData.map((field) => {
            if (Array.isArray(field.options)) {
              field.options = vm.expandTrimmingLibraries(
                field.options,
                vm.trimmingLibraries
              );
            }
            return field;
          });
          vm.defaultProfileFields = resp.data.defaultProfileFields.map(
            (item) => {
              const inputType = item.field.inputType;
              if (inputType === 'MULTI_SELECT') {
                item.selected = vm.setValueMultiselect(item);
              } else if (inputType === 'SINGLE_SELECT') {
                item.selected = vm.setValueSingleselect(item);
              } else if (inputType === 'TRIMMING_LIBRARY') {
                item.selected = vm.setValueTrimmingLibrary(item);
              } else {
                item.selected = item.gtfs.value;
              }
              item.field.selected = item.selected;
              return item;
            }
          );
          vm.lockedData.forEach((el) => {
            if (el.field) {
              el['measurementType'] = el.field.measurementType;
              el['logic'] = el.field.logic;
              el['fieldId'] = el.field.id;
              el['locked'] = true;
            }
          });
          vm.fabricSourceName = vm.garment.fabric_source;
          vm.lockedFields = resp.data.lastLockedData;
          vm.tryonSizeFields = resp.data.tryonSizeFields;
          vm.isPOEnabled = vm.store.isPOEnabled;
          vm.forms = resp.data.forms;
          vm.customerMeasurementSections =
            resp.data.customerMeasurementSections;

          vm.secondFabricObj.form[0].value = vm.garment.fabric_source2;
          vm.secondFabricObj.form[1].value = vm.garment.fabric_collection2;
          vm.secondFabricObj.form[2].value = vm.garment.fabric_number2;
          vm.secondFabricObj.form[3].value = vm.garment.fabric_description2;
          vm.secondFabricObj.form[4].value = vm.garment.fabric_composition2;
          vm.secondFabricObj.form[5].value = vm.garment.fabric_length2;
          if (
            vm.garment.hasManufacturerFabrics &&
            !vm.garment.hasManufacturerOrderedFabrics &&
            vm.garment.fabric_source2 === 'In-Stock'
          ) {
            vm.secondFabricObj.form[0].value = 'Manufacturer';
          }

          vm.thirdFabricObj.form[0].value = vm.garment.fabric_source3;
          vm.thirdFabricObj.form[1].value = vm.garment.fabric_collection3;
          vm.thirdFabricObj.form[2].value = vm.garment.fabric_number3;
          vm.thirdFabricObj.form[3].value = vm.garment.fabric_description3;
          vm.thirdFabricObj.form[4].value = vm.garment.fabric_composition3;
          vm.thirdFabricObj.form[5].value = vm.garment.fabric_length3;
          if (
            vm.garment.hasManufacturerFabrics &&
            !vm.garment.hasManufacturerOrderedFabrics &&
            vm.garment.fabric_source3 === 'In-Stock'
          ) {
            vm.thirdFabricObj.form[0].value = 'Manufacturer';
          }

          const { first, second, third } = resp.data;
          if (first) {
            vm.fabric.fabric_source = first.id;
            vm.fabric.fabric_unit = first.fabric_unit;
            vm.fabric.fabric_target_unit = first.fabric_target_unit;
            vm.fabric.isStockFabric = first.isStockFabric;
          } else {
            vm.fabric.fabric_source = 0;
            vm.fabric.isStockFabric = false;
          }

          if (second) {
            vm.fabric2.fabric_source = second.id;
            vm.fabric2.fabric_unit = second.fabric_unit;
            vm.fabric2.fabric_image = second.fabric_image;
            vm.fabric2.fabric_collection = second.fabric_collection;
            vm.fabric2.fabric_number = second.fabric_number;
            vm.fabric2.fabric_composition = second.fabric_composition;
            vm.fabric2.fabric_description = second.fabric_description;
            vm.fabric2.fabric_length = second.fabric_length;
            vm.fabric2.fabric_target_unit = second.fabric_target_unit;
            vm.fabric2.isStockFabric = second.isStockFabric;
            vm.secondFabric = true;
          } else {
            vm.fabric2.fabric_source = 0;
            vm.fabric2.fabric_unit = 0;
            vm.fabric2.fabric_target_unit = 0;
            vm.fabric2.fabric_image = '';
            vm.fabric2.fabric_collection = '';
            vm.fabric2.fabric_number = '';
            vm.fabric2.fabric_description = '';
            vm.fabric2.fabric_composition = '';
            vm.fabric2.fabric_length = '';
            vm.fabric2.isStockFabric = false;
            vm.secondFabric = false;
          }

          if (third) {
            vm.fabric3.fabric_source = third.id;
            vm.fabric3.fabric_unit = third.fabric_unit;
            vm.fabric3.fabric_image = third.fabric_image;
            vm.fabric3.fabric_collection = third.fabric_collection;
            vm.fabric3.fabric_number = third.fabric_number;
            vm.fabric3.fabric_composition = third.fabric_composition;
            vm.fabric3.fabric_description = third.fabric_description;
            vm.fabric3.fabric_length = third.fabric_length;
            vm.fabric3.fabric_target_unit = third.fabric_target_unit;
            vm.fabric3.isStockFabric = third.isStockFabric;
            vm.thirdFabric = true;
          } else {
            vm.fabric3.fabric_source = 0;
            vm.fabric3.fabric_unit = 0;
            vm.fabric3.fabric_target_unit = 0;
            vm.fabric3.fabric_image = '';
            vm.fabric3.fabric_collection = '';
            vm.fabric3.fabric_number = '';
            vm.fabric3.fabric_description = '';
            vm.fabric3.fabric_composition = '';
            vm.fabric3.fabric_length = '';
            vm.fabric3.isStockFabric = false;
            vm.thirdFabric = false;
          }

          // for second fabric
          if (vm.isPOEnabled) {
            const item = vm.secondFabricObj.form.find(
              (el) => el.name === 'fabric length'
            );
            if (
              item &&
              !vm.fabric2.isStockFabric &&
              vm.fabric2.fabric_unit != vm.fabric2.fabric_target_unit
            ) {
              if (!vm.fabric2.fabric_unit) {
                item.value = item.value * 0.9144;
              } else {
                item.value = item.value * 1.09361;
              }
            }
            if (item) {
              item.value = +item.value;
              if (isNaN(item.value)) {
                item.value = 0;
              }
              if (this.fabric2.isStockFabric) {
                if (this.fabric2.fabric_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              } else {
                if (this.fabric2.fabric_target_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              }
            }
          }

          // for third fabric
          if (vm.isPOEnabled) {
            const item = vm.thirdFabricObj.form.find(
              (el) => el.name === 'fabric length'
            );
            if (
              item &&
              !vm.fabric3.isStockFabric &&
              vm.fabric3.fabric_unit != vm.fabric3.fabric_target_unit
            ) {
              if (!vm.fabric3.fabric_unit) {
                item.value = item.value * 0.9144;
              } else {
                item.value = item.value * 1.09361;
              }
            }
            if (item) {
              item.value = +item.value;
              if (isNaN(item.value)) {
                item.value = 0;
              }
              if (vm.fabric3.isStockFabric) {
                if (vm.fabric3.fabric_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              } else {
                if (vm.fabric3.fabric_target_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              }
            }
          }

          if (vm.lockedData && vm.lockedData.length) {
            vm.lockedData.some((data) => {
              if (data.name === 'source') {
                data.value = this.fabricSourceName;
                return true;
              }
              return false;
            });
            const BDB = vm.lockedData.filter(
              (el) => el.type === 'BOOKEND_DESIGN_BOTTOM' && el.value
            );
            if (BDB.length) {
              await Promise.all(
                BDB.map(async (el) => {
                  if (el.value) {
                    el.value = await vm.UpdateURL(el.value);
                    const isDRotate = await vm.fitDesignImage(el.value);
                    // el["isRotate"] = isDRotate;
                    vm.$forceUpdate();
                  }
                })
              );
            }
            const BMB = vm.lockedData.filter(
              (el) =>
                el.type === 'MEASUREMENT' &&
                el.inputType === 'IMAGE' &&
                el.value
            );
            if (BMB.length) {
              await Promise.all(
                BMB.map(async (el) => {
                  if (el.value) {
                    el.value = await vm.UpdateCustomerURL(el.value);
                    const isMRotate = await vm.fitMeasurementImage(el.value);
                    // el["isRotate"] = isMRotate;
                    vm.$forceUpdate();
                  }
                })
              );
            }
          }
        } catch (error) {
          console.error('error', error);
          const obj = {
            message: `${error.response?.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.$forceUpdate();
          vm.generateExcel();
          vm.loading = false;
          vm.$nextTick(() => {
            vm.finishedRendering = true;
            window.close();
          });
          window.close();
        }
      },
      //Auto-rotate Image
      async fitMeasurementImage(imgSrc) {
        if (imgSrc) {
          let img = await this.getMeasurementMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            return true;
          } else {
            return false;
          }
        }
      },
      async fitDesignImage(imgSrc) {
        if (imgSrc) {
          let img = await this.getDesignMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            return true;
          } else {
            return false;
          }
        }
      },
      async fitFabricImage(imgSrc) {
        if (imgSrc) {
          let img = await this.getFabricMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            this.fabricRotate = true;
          } else {
            this.fabricRotate = false;
          }
        }
      },
      async fitFabricImage2(imgSrc) {
        if (imgSrc) {
          let img = await this.getFabricMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            this.fabricRotate2 = true;
          } else {
            this.fabricRotate2 = false;
          }
        }
      },
      async fitFabricImage3(imgSrc) {
        if (imgSrc) {
          let img = await this.getFabricMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            this.fabricRotate3 = true;
          } else {
            this.fabricRotate3 = false;
          }
        }
      },
      getMeasurementMeta(url) {
        return new Promise((resolve, reject) => {
          let img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject();
          img.src = url;
        });
      },
      getDesignMeta(url) {
        return new Promise((resolve, reject) => {
          let img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject();
          img.src = url;
        });
      },
      getFabricMeta(url) {
        if (url) {
          return new Promise((resolve, reject) => {
            let img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject();
            img.src = url;
          });
        }
      },
      UpdateURL(url) {
        const dynamicWidth = 'w_500,q_90,f_auto,e_auto_color,e_sharpen/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      UpdateCustomerURL(url) {
        if (!url) {
          return '';
        }

        if (url.indexOf('http://res.cloudinary.com/') == -1) {
          return '';
        }
        const dynamicWidth =
          'w_500,q_50,f_auto,e_auto_color,e_sharpen,e_blur_faces:500/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      UpdateFabricURL(url) {
        if (!url) {
          return '';
        }

        if (url.indexOf('http://res.cloudinary.com/') == -1) {
          return '';
        }
        const dynamicWidth = 'w_400,f_auto,q_auto:eco/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      hasLastLockedField(field) {
        // if (this.garment.garmentStatus != "locked") {
        //   return false;
        // }
        if (field.type !== 'MEASUREMENT' || !this.garment.showHighlight) {
          return false;
        }
        let lockedFields = this.lockedFields;
        if (this.garment.garmentType === 'composite') {
          let garmentType = field.parentGarmentType
            ? field.parentGarmentType.name
            : '';
          lockedFields = lockedFields.filter(
            (item) =>
              item.parentGarmentType &&
              item.parentGarmentType?.name === garmentType
          );
        }
        if (field.inputType === 'SINGLE_SELECT') {
          if (!field.value) {
            return false;
          }
          return lockedFields.some(
            (lockedField) =>
              lockedField.name === field.name &&
              this.$options.filters.selectValue(lockedField.value) !=
                this.$options.filters.selectValue(field.value)
          );
        }
        if (field.inputType === 'TRIMMING_LIBRARY') {
          if (!field.value) {
            return false;
          }
          return lockedFields.some(
            (lockedField) =>
              lockedField.name === field.name &&
              this.$options.filters.selectTrimmingValue(lockedField) !=
                this.$options.filters.selectTrimmingValue(field)
          );
        }
        if (field.inputType === 'MULTI_SELECT') {
          return lockedFields.some((lockedField) => {
            if (lockedField.name !== field.name) {
              return false;
            }
            let values = getParsedJson(lockedField.value) || [];
            let fieldValues = field.value;
            if (values.length !== fieldValues.length) {
              return true;
            }
            return fieldValues.some(
              (item, index) =>
                this.$options.filters.selectValue(item) !=
                this.$options.filters.selectValue(values[index])
            );
          });
        }

        if (field.inputType === 'TRY_ON_ADJUSTMENT') {
          const newV = getTryonValues(field.value);
          return this.lockedFields.some((lockedField) => {
            if (
              lockedField.name !== field.name ||
              lockedField.inputType !== field.inputType
            ) {
              return false;
            }
            const oldV = getTryonValues(lockedField.value);
            return newV[0] != oldV[0] || newV[1] != oldV[1];
          });
        }
        return lockedFields.some(
          (lockedField) =>
            lockedField.name == field.name && lockedField.value != field.value
        );
      },
      getLastLockedField(field) {
        let curLockedField = this.lockedFields.find(
          (lockedField) => lockedField.name == field.name
        );

        if (!curLockedField) {
          return '';
        }
        if (field.inputType === 'MULTI_SELECT') {
          return getParsedJson(curLockedField.value);
        }
        return curLockedField.value;
      },
      checkTopFields(fields, isComposite = false, garmentTypeId) {
        const nonTopFields = fields.filter((field) => !field.isTopField);
        const topFields = fields.filter((field) => field.isTopField);
        if (this.isDisplayPostureField) {
          if (!this.hasTopFields) {
            if (topFields.length) {
              this.hasTopFields = true;
            } else {
              this.hasTopFields = false;
            }
          }
        } else {
          this.hasTopFields = false;
        }
        if (topFields.length === 1) {
          topFields[0].topIndex = 'one';
        } else {
          topFields.forEach((field, index) => {
            field.topIndex = null;
            if (index === 0) {
              field.topIndex = 'start';
            } else if (index === topFields.length - 1) {
              field.topIndex = 'end';
            } else {
              field.topIndex = 'middle';
            }
          });
        }

        const tryOnSizeFields = nonTopFields.filter(
          (field) => field.inputType === 'TRY_ON_SIZE'
        );
        const mainFields = nonTopFields.filter(
          (el) =>
            (!el.sectionId || this.garment.garmentStatus === 'locked') &&
            el.inputType !== 'TRY_ON_SIZE'
        );
        let sectionFields = [];
        if (!isComposite && this.activeSectionId !== null) {
          sectionFields = nonTopFields.filter(
            (el) => el.sectionId === this.activeSectionId
          );
        } else if (isComposite) {
          const activeSectionId = this.getActiveSectionId(garmentTypeId);

          if (activeSectionId !== null) {
            sectionFields = nonTopFields.filter(
              (el) => el.sectionId === activeSectionId
            );
          }
        }

        let childFields = [];
        if (this.isDisplayPostureField) {
          childFields = [
            ...tryOnSizeFields,
            ...topFields,
            ...sectionFields,
            ...mainFields,
          ];
        } else {
          childFields = [...tryOnSizeFields, ...sectionFields, ...mainFields];
        }
        if (this.store.isLogicField) {
          let fields = [...childFields];
          for (const field of fields) {
            field.isVisible = true;
          }
          fields.forEach((field) => {
            field.isVisible = isVisibleField(
              this.store.isLogicField,
              field,
              childFields
            );
          });
          checkVisibleFields(fields, true);
          childFields = childFields.filter((field) => field.isVisible);
          childFields = childFields.filter((field) => {
            if (field.isHideEmpty && checkEmpty(field)) {
              return false;
            }
            return true;
          });
        }
        return childFields;
        // return [...topFields, ...nonTopFields].filter((field, index, _self) =>
        //   isVisibleField(this.store.isLogicField, field, _self)
        // );
      },
      // active section id for composite garments
      getActiveSectionId(garmentTypeId) {
        if (this.garment.garmentStatus === 'locked') {
          // const measurementSection = this.customerMeasurementSections.find(
          //   (el) => el.gId === garmentTypeId
          // );
          // if (measurementSection) {
          //   return measurementSection.sId;
          // }
          return null;
        }
        const measurementSection = this.customerMeasurementSections.find(
          (el) => el.parentGarmentType.id === garmentTypeId
        );
        if (measurementSection) {
          return measurementSection.sectionId;
        }

        const form = this.forms.find(
          (el) =>
            el.parentGarmentType && el.parentGarmentType.id === garmentTypeId
        );
        if (!form || !form.toggleSection) {
          return null;
        }

        let sections = [];

        try {
          sections = JSON.parse(form.toggleSection);
        } catch (error) {
          console.error('getActiveSectionId =>', form.toggleSection);
        }
        const activeSection = sections.find((el) => el.selected);
        if (activeSection) {
          return activeSection.id;
        }
        return null;
      },
      getLockedSingleValueFromItem(item) {
        if (
          item.selected != 0 &&
          (item.selected === null ||
            item.selected === undefined ||
            item.selected == '' ||
            item.selected == -1)
        ) {
          return null;
        }
        if (item.field.options.length > item.selected) {
          return item.field.options[item.selected].value;
        } else {
          return (
            item.field.options.find((el) => el.id === item.selected)?.value ||
            null
          );
        }
      },
      getSingleValueFromItem(options, selectedValue) {
        if (
          selectedValue != 0 &&
          (selectedValue === null ||
            selectedValue === undefined ||
            selectedValue == '' ||
            selectedValue == -1)
        ) {
          return null;
        }
        if (options.length > selectedValue) {
          return options[selectedValue].value;
        } else {
          return options.find((el) => el.id === selectedValue)?.value || null;
        }
      },
      getLockedMultiValueFromItem(item, selectedValue) {
        if (
          selectedValue === null ||
          selectedValue === undefined ||
          selectedValue == '' ||
          selectedValue == -1
        ) {
          return null;
        }
        if (item.field.options.length > selectedValue) {
          return item.field.options[selectedValue].value;
        } else {
          return (
            item.field.options.find((el) => el.id === selectedValue)?.value ||
            null
          );
        }
      },

      getCardTitleStyle() {
        return {
          font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 13 },
          fill: {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF333F4F' },
          },
          alignment: { vertical: 'middle', horizontal: 'center' },
          border: {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' },
          },
        };
      },

      getSectionTitleStyle() {
        return {
          font: { size: 13 },
          fill: {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFEEEEEE' },
          },
          alignment: { vertical: 'middle', horizontal: 'center' },
        };
      },

      getKeyCellStyle() {
        return {
          alignment: { vertical: 'middle', horizontal: 'left' },
        };
      },

      getValueCellStyle() {
        return {
          alignment: { vertical: 'middle', horizontal: 'left' },
        };
      },

      applyStyle(cell, style) {
        if (!cell) return;
        Object.assign(cell, style);
      },

      capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
      },

      capitalizeWords(sentence) {
        if (typeof sentence !== 'string' || !sentence.trim()) {
          return '';
        }
        return sentence
          .split(' ')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
      },

      removeHTMLContext(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const text = doc.body.textContent.trim();
        return text;
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      async generateExcel() {
        try {
          const workbook = new ExcelJS.Workbook();
          const sheet = workbook.addWorksheet('Garment Report');

          const addCardTitle = (
            title,
            startRow = currentRow,
            startColumn = 1,
            mergeCellCount = 3
          ) => {
            sheet.mergeCells(
              startRow,
              startColumn,
              startRow,
              startColumn + mergeCellCount
            );
            const cell = sheet.getCell(startRow, startColumn);
            cell.value = title;
            this.applyStyle(cell, this.getCardTitleStyle());
          };

          const addSectionTitle = (
            title,
            startRow = currentRow,
            startColumn = 1
          ) => {
            sheet.mergeCells(startRow, startColumn, startRow, startColumn + 1);
            const cell = sheet.getCell(startRow, startColumn);
            cell.value = title;
            this.applyStyle(cell, this.getSectionTitleStyle());
          };

          const addKeyValue = (
            key,
            value,
            startRow = currentRow,
            startColumn = 1
          ) => {
            const row = sheet.getRow(startRow);

            // Set key and value
            const keyCell = row.getCell(startColumn);
            const valueCell = row.getCell(startColumn + 1);

            keyCell.value = key;
            valueCell.value = Array.isArray(value) ? value.join('\n') : value;

            // Apply styles
            this.applyStyle(keyCell, this.getKeyCellStyle());
            this.applyStyle(valueCell, this.getValueCellStyle());

            // Enable text wrap for value
            valueCell.alignment = { ...valueCell.alignment, wrapText: true };

            // Auto-adjust column width based on content
            const getMaxLineLength = (text) =>
              Math.max(
                ...text
                  .toString()
                  .split('\n')
                  .map((line) => line.length)
              );

            const keyLength = key ? key.toString().length : 10;
            const valueLength = value ? getMaxLineLength(value) : 10;

            sheet.getColumn(startColumn).width = Math.max(
              sheet.getColumn(startColumn).width || 10,
              keyLength + 2
            );
            sheet.getColumn(startColumn + 1).width = Math.max(
              sheet.getColumn(startColumn + 1).width || 10,
              valueLength + 2
            );
          };

          const addPhoto = async (photoUrl, row, col, width = 200) => {
            try {
              // Load the image to get its natural dimensions
              const img = new Image();
              img.crossOrigin = 'Anonymous'; // Allow cross-origin images
              img.src = photoUrl;

              await new Promise((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = reject;
              });

              const originalWidth = img.naturalWidth;
              const originalHeight = img.naturalHeight;

              if (!originalWidth || !originalHeight) {
                throw new Error('Image has no valid dimensions');
              }

              // Calculate height to maintain aspect ratio
              const aspectRatio = originalHeight / originalWidth;
              const height = width * aspectRatio;

              // Fetch image data as buffer
              const res = await fetch(photoUrl);
              const blob = await res.blob();
              const buffer = await blob.arrayBuffer();

              // Determine file extension
              const extension = photoUrl.toLowerCase().endsWith('.png')
                ? 'png'
                : 'jpeg';

              // Add image to workbook
              const imgId = workbook.addImage({ buffer, extension });

              // Add image to worksheet with calculated size
              sheet.addImage(imgId, {
                tl: { col, row },
                ext: { width, height },
              });
            } catch (e) {
              console.warn('Failed to load image:', photoUrl, e);
            }
          };

          let currentRow = 1;

          //Order Info Card
          addCardTitle(this.garmentName);
          currentRow++;
          addKeyValue('Account', this.store.name);
          currentRow++;
          if (this.store.isMultiStoreEnabled) {
            addKeyValue('Ship To', this.storeLocationName);
            currentRow++;
          }
          addKeyValue(
            'Created',
            this.formatDisplayDate(this.garment.createdDate)
          );
          currentRow++;
          addKeyValue(
            'Customer',
            `${this.customer.firstName} ${this.customer.lastName}`
          );
          currentRow++;
          addKeyValue('Sales Rep', this.garment.order.storeUserFirstName);
          currentRow++;

          let orderRow = 2;
          for (let i = 0; i < this.filteredDesignTopItems.length; i++) {
            let bdt = this.filteredDesignTopItems[i];
            let title = this.capitalizeFirst(filters.updateName(bdt.name));
            let value = bdt.value || '';
            if (bdt.name == 'priority' && bdt.value == 'Rush') {
              value = 'RUSH';
            }
            addKeyValue(title, value, orderRow, 3);
            orderRow++;
          }
          addKeyValue(
            'Retailer Need-By',
            this.formatDisplayDate(this.garment.retNeedByDate),
            orderRow,
            3
          );
          orderRow++;
          currentRow = currentRow > orderRow ? currentRow : orderRow;

          orderRow = 1;
          //Fabric card
          if (this.garment.isAllowFabric) {
            if (!this.garment.fabric_source2 && !this.garment.fabric_source3) {
              addCardTitle('Fabric', orderRow, 5, 1);
              orderRow++;
              for (
                let i = 0;
                i < this.bookend_design_top_garment_details.length;
                i++
              ) {
                let f = this.bookend_design_top_garment_details[i];
                let title = this.capitalizeFirst(
                  filters.updateFabricName(f.name)
                );
                let value = f.value || '';
                if (
                  f.name === 'source' &&
                  f.value &&
                  f.value !== 'Manufacturer' &&
                  f.value !== 'In-Stock' &&
                  this.garment.isStockFabric &&
                  this.garment.hasManufacturerOrderedFabrics
                ) {
                  value += ' (Please Order Fabric)';
                }
                addKeyValue(title, value, orderRow, 5);
                orderRow++;
              }
              currentRow = currentRow > orderRow ? currentRow : orderRow;
              // if (this.fabricImage) {
              //   await addPhoto(this.fabricImage, 2, 7)
              // }
            } else {
              addCardTitle('Fabric 1', orderRow, 5, 1);
              orderRow++;
              for (
                let i = 0;
                i < this.bookend_design_top_garment_details.length;
                i++
              ) {
                let f = this.bookend_design_top_garment_details[i];
                let title = this.capitalizeFirst(
                  filters.updateFabricName(f.name)
                );
                let value = f.value || '';
                if (
                  f.name === 'source' &&
                  f.value &&
                  f.value !== 'Manufacturer' &&
                  f.value !== 'In-Stock' &&
                  this.garment.isStockFabric &&
                  this.garment.hasManufacturerOrderedFabrics
                ) {
                  value += ' (Please Order Fabric)';
                }
                addKeyValue(title, value, orderRow, 5);
                // if (this.fabricImage) {
                //   await addPhoto(this.fabricImage, 2, 7)
                // }
                orderRow++;
              }
              if (this.garment.fabric_source2) {
                orderRow = 1;
                addCardTitle('Fabric 2', orderRow, 9, 1);
                for (let i = 0; i < this.secondFabricFields.length; i++) {
                  let f = this.secondFabricFields[i];
                  let title = this.capitalizeFirst(
                    filters.updateFabricName(f.name)
                  );
                  let value = f.value || '';
                  if (
                    f.name === 'source' &&
                    f.value &&
                    f.value !== 'Manufacturer' &&
                    f.value !== 'In-Stock' &&
                    this.garment.isStockFabric &&
                    this.garment.hasManufacturerOrderedFabrics
                  ) {
                    value += ' (Please Order Fabric)';
                  }
                  addKeyValue(title, value, orderRow, 9);
                  // if (this.garment.fabric_image2) {
                  //   await addPhoto(this.garment.fabric_image2, 2, 12)
                  // }
                  orderRow++;
                }
              }
              if (this.garment.fabric_source3) {
                orderRow = 1;
                addCardTitle('Fabric 3', orderRow, 13, 1);
                for (let i = 0; i < this.thirdFabricFields.length; i++) {
                  let f = this.thirdFabricFields[i];
                  let title = this.capitalizeFirst(
                    filters.updateFabricName(f.name)
                  );
                  let value = f.value || '';
                  if (
                    f.name === 'source' &&
                    f.value &&
                    f.value !== 'Manufacturer' &&
                    f.value !== 'In-Stock' &&
                    this.garment.isStockFabric &&
                    this.garment.hasManufacturerOrderedFabrics
                  ) {
                    value += ' (Please Order Fabric)';
                  }
                  addKeyValue(title, value, orderRow, 13);
                  // if (this.garment.fabric_image3) {
                  //   await addPhoto(this.garment.fabric_image3, 2, 15)
                  // }
                  orderRow++;
                }
              }
              currentRow = currentRow > orderRow ? currentRow : orderRow;
            }
          }
          // Single Garment
          orderRow = currentRow;
          let tempRow = orderRow;
          if (
            (this.garment.form && this.garment.form.garmentType) ||
            this.garment.garmentType == 'single'
          ) {
            addCardTitle(this.garmentName + ' Style', orderRow, 1, 1);
            orderRow++;
            this.designColumns.forEach((cf, key) => {
              cf.forEach((item, index) => {
                let title = '';
                let value = '';
                if (item.inputType == 'SECTION') {
                  title = this.capitalizeWords(item.name);
                  if (item.mfCode) {
                    title += ` (${item.mfCode})`;
                  }
                  addSectionTitle(title, orderRow, 1);
                  orderRow++;
                } else {
                  if (
                    item.inputType !== 'TEXT' &&
                    item.inputType !== 'SECTION'
                  ) {
                    title += this.capitalizeWords(item.name);
                    if (
                      this.showMeasurementType &&
                      item.inputType === 'NUMERIC' &&
                      item.measurementType &&
                      item.measurementType !== 'Other' &&
                      item.measurementType !== 'Posture'
                    ) {
                      title += ` (${item.measurementType})`;
                    }

                    // if (
                    //   this.showMeasurementType &&
                    //   item.inputType === 'NUMERIC_ALLOWANCE'
                    // ) {
                    //   title += ` (Skin+)`;
                    // }

                    if (item.name && item.mfCode) {
                      title += ` (${item.mfCode})`;
                    }
                    //single select
                    if (item.inputType === 'SINGLE_SELECT') {
                      if (item.isWriteInContentField) {
                        value = item.value.value;
                        if (item.item && item.item.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                        value += ' - ' + item.writeInContent;
                      } else {
                        value = item.value.value;
                        if (item.value && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                      }
                    }
                    //trimming library
                    else if (item.inputType === 'TRIMMING_LIBRARY') {
                      if (item.isWriteInContentField) {
                        value = this.getOptionValueFromItem(item);
                        if (item.item && item.item.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                        value += ' - ' + item.writeInContent;
                      } else {
                        value = this.getOptionValueFromItem(item);
                        if (item.value && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                      }
                    }
                    //multi select
                    else if (item.inputType == 'MULTI_SELECT') {
                      if (this.garment.garmentStatus == 'locked') {
                        item.value.forEach((it, index1) => {
                          if (it.isWriteInContentField) {
                            value += it.value;
                            if (it.mfCode) {
                              value += ` (${it.mfCode})`;
                            }
                            value += it.writeInContent + '\n';
                          } else {
                            value += it.value;
                            if (it.mfCode) {
                              value += ` (${it.mfCode})`;
                            }
                            value += '\n';
                          }
                        });
                      } else {
                        if (item.selectedItem) {
                          item.selectedItem.forEach((it, index1) => {
                            if (it.isWriteInContentField) {
                              value += it.value;
                              if (it.mfCode) {
                                value += ` (${it.mfCode})`;
                              }
                              value += it.writeInContent + '\n';
                            } else {
                              value += it.value;
                              if (it.mfCode) {
                                value += ` (${it.mfCode})`;
                              }
                              value += '\n';
                            }
                          });
                        }
                      }
                    }
                    //allowance
                    else if (item.inputType == 'NUMERIC_ALLOWANCE') {
                      value = this.removeHTMLContext(
                        this.$options.filters.allowance([
                          this.getNumericAllowanceConv(
                            item.value,
                            this.manufacturerData
                          ),
                          item.isDividedByTwo,
                        ])
                      );
                    }
                    //try-on adjustment
                    else if (item.inputType == 'TRY_ON_ADJUSTMENT') {
                      value = this.removeHTMLContext(
                        this.$options.filters.tryon([
                          this.getTryonSizeConv(
                            item.value,
                            this.manufacturerData
                          ),
                          item.isDividedByTwo,
                        ])
                      );
                    }

                    //alteration-type
                    else if (item.inputType == 'ALTERATION_TYPE') {
                      value = this.removeHTMLContext(
                        this.$options.filters.alteration(
                          this.getAlterationConv(
                            item.value,
                            this.manufacturerData
                          )
                        )
                      );
                    }

                    //boolean adjustment
                    else if (item.inputType == 'BOOLEAN') {
                      value = this.$options.filters.boolean(item.value);
                    }

                    //Fixed value
                    else if (item.inputType == 'FIXED_VALUE') {
                      value = item.hint || item.value;
                      if (item.extraMfCode) {
                        value += ` (${item.extraMfCode})`;
                      }
                    } else if (item.inputType == 'NUMERIC') {
                      value = this.removeHTMLContext(
                        this.getNumericConv(item.value, this.manufacturerData)
                      );
                      if (item.isDividedByTwo) {
                        value +=
                          ' ' +
                          filters.dividedByTwo(
                            this.getNumericConv(
                              item.value,
                              this.manufacturerData
                            )
                          );
                      }
                    } else {
                      value = item.value;
                    }
                  } else if (item.inputType == 'TEXT') {
                    title = this.capitalizeWords(item.name);
                    if (item.mfCode) {
                      title += ` (${item.mfCode})`;
                    }
                    value = this.removeHTMLContext(item.value || '');
                  }
                  addKeyValue(title, value, orderRow, 1);
                  orderRow++;
                }
              });
            });
            tempRow = orderRow;
            //Single measurement
            orderRow = currentRow;
            currentRow = tempRow;
            addCardTitle(this.garmentName + ' Measurements', orderRow, 3, 1);
            orderRow++;
            if (this.showHeightWeightField) {
              this.bookend_measurement_top.forEach((i, index) => {
                if (this.checkShowField(i)) {
                  let title = this.capitalizeWords(i.name);
                  let value = '';
                  if (i.name == 'Height') {
                    value = filters.heightField(i);
                  } else if (i.name == 'Weight') {
                    value = filters.weightField(i);
                  } else {
                    value = i.value || '';
                  }
                  addKeyValue(title, value, orderRow, 3);
                  orderRow++;
                }
              });
            }
            this.measurementColumns.forEach((cf, key) => {
              cf.forEach((item, index) => {
                let title = '';
                let value = '';
                if (item.inputType == 'SECTION') {
                  title = this.capitalizeWords(item.name);
                  if (item.mfCode) {
                    title += ` (${item.mfCode})`;
                  }
                  addSectionTitle(title, orderRow, 3);
                  orderRow++;
                } else {
                  if (
                    item.inputType !== 'TEXT' &&
                    item.inputType !== 'SECTION' &&
                    item.inputType !== 'TRY_ON_SIZE'
                  ) {
                    if (this.isDifferentFromDefault(item)) {
                      title += '⚠️';
                    }
                    title += this.capitalizeWords(item.name);
                    if (
                      this.showMeasurementType &&
                      item.inputType === 'NUMERIC' &&
                      item.measurementType &&
                      item.measurementType !== 'Other' &&
                      item.measurementType !== 'Posture'
                    ) {
                      title += ` (${item.measurementType})`;
                    }
                    // if (
                    //   this.showMeasurementType &&
                    //   item.inputType === 'NUMERIC_ALLOWANCE'
                    // ) {
                    //   title += '\nSkin+';
                    // }
                    if (item.name && item.mfCode) {
                      title += ` (${item.mfCode})`;
                    }

                    if (item.inputType == 'SINGLE_SELECT') {
                      if (item.isWriteInContentField) {
                        value = item.value.value;
                        if (item.item && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                        value += ' - ' + item.writeInContent;
                      } else if (this.hasLastLockedField(item)) {
                        value = item.value.value;
                        if (item.value && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                        value += filters.selectValue(
                          this.getLastLockedField(item)
                        );
                      } else {
                        value = item.value.value;
                        if (item.value && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                      }
                    } else if (item.inputType == 'TRIMMING_LIBRARY') {
                      if (item.isWriteInContentField) {
                        value = this.getOptionValueFromItem(item);
                        if (item.item && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                        value += ' - ' + item.writeInContent;
                      } else if (this.hasLastLockedField(item)) {
                        value = this.getOptionValueFromItem(item);
                        if (item.value && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                        value += filters.selectValue(
                          this.getLastLockedField(item)
                        );
                      } else {
                        value = this.getOptionValueFromItem(item);
                        if (item.value && item.value.mfCode) {
                          value += ` (${item.value.mfCode})`;
                        }
                      }
                    } else if (item.inputType == 'MULTI_SELECT') {
                      if (this.hasLastLockedField(item)) {
                        item.value.forEach((it, index1) => {
                          value +=
                            filters.selectValue(it.value) +
                            ' ' +
                            filters.selectMfCode(item) +
                            '\n';
                        });
                        let lastLockedField =
                          this.getLastLockedField(item) || [];
                        lastLockedField.forEach((it, index1) => {
                          value +=
                            filters.selectValue(it) +
                            ' ' +
                            filters.selectMfCode(item) +
                            '\n';
                        });
                      } else {
                        if (this.garment.garmentStatus == 'locked') {
                          item.value.forEach((it, index1) => {
                            if (it.isWriteInContentField) {
                              value +=
                                it.value + ' ' + it.mfCode ||
                                '' + ' ' + it.writeInContent + '\n';
                            } else {
                              value += it.value + ' ' + it.mfCode || '' + '\n';
                            }
                          });
                        } else {
                          if (item.selectedItem) {
                            item.selectedItem.forEach((it, index1) => {
                              if (it.isWriteInContentField) {
                                value +=
                                  it.value + ' ' + it.mfCode ||
                                  '' + ' ' + it.writeInContent + '\n';
                              } else {
                                value +=
                                  it.value + ' ' + it.mfCode || '' + '\n';
                              }
                            });
                          }
                        }
                      }
                    } else if (item.inputType == 'NUMERIC_ALLOWANCE') {
                      if (this.hasLastLockedField(item)) {
                        value = this.removeHTMLContext(
                          this.$options.filters.allowance([
                            this.getNumericAllowanceConv(
                              this.getLastLockedField(item),
                              this.manufacturerData
                            ),
                            item.isDividedByTwo,
                          ])
                        );
                        value +=
                          '\n' +
                          this.removeHTMLContext(
                            this.$options.filters.allowance([
                              getLastLockedField(item),
                              item.isDividedByTwo,
                            ])
                          );
                      } else {
                        value = this.removeHTMLContext(
                          this.$options.filters.allowance([
                            getNumericAllowanceConv(
                              item.value,
                              this.manufacturerData
                            ),
                            item.isDividedByTwo,
                          ])
                        );
                      }
                    } else if (item.inputType == 'TRY_ON_ADJUSTMENT') {
                      if (this.hasLastLockedField(item)) {
                        value = this.removeHTMLContext(
                          this.$options.filters.tryon([
                            getTryonSizeConv(item.value, this.manufacturerData),
                            item.isDividedByTwo,
                          ])
                        );
                        value +=
                          '\n' +
                          this.removeHTMLContext(
                            this.$options.filters.tryon([
                              getLastLockedField(item),
                              item.isDividedByTwo,
                            ])
                          );
                      } else {
                        value = this.removeHTMLContext(
                          this.$options.filters.tryon([
                            getTryonSizeConv(item.value, this.manufacturerData),
                            item.isDividedByTwo,
                          ])
                        );
                      }
                    } else if (item.inputType == 'ALTERATION_TYPE') {
                      if (this.hasLastLockedField(item)) {
                        value = this.removeHTMLContext(
                          this.$options.filters.alteration(
                            getAlterationConv(item.value, this.manufacturerData)
                          )
                        );
                        value +=
                          '\n' +
                          this.removeHTMLContext(
                            this.$options.filters.alteration(
                              getLastLockedField(item)
                            )
                          );
                      } else {
                        value = this.removeHTMLContext(
                          this.$options.filters.alteration(
                            getAlterationConv(item.value, this.manufacturerData)
                          )
                        );
                      }
                    } else if (item.inputType == 'BOOLEAN') {
                      if (this.hasLastLockedField(item)) {
                        value = filters.boolean(item.value);
                        value += '\n' + this.getLastLockedField(item);
                      } else {
                        value = filters.boolean(item.value);
                      }
                    } else if (item.inputType == 'FIXED_VALUE') {
                      value = item.hint || item.value;
                      if (item.extraMfCode) {
                        value += ` (${item.extraMfCode})`;
                      }
                    } else if (item.inputType == 'NUMERIC') {
                      if (this.hasLastLockedField(item)) {
                        value = this.getNumericConv(
                          item.value,
                          this.manufacturerData
                        );
                        if (item.isDividedByTwo) {
                          value +=
                            ' ' +
                            filters.dividedByTwo(
                              this.getNumericConv(
                                this.getLastLockedField(item),
                                this.manufacturerData
                              )
                            );
                        }
                        value += '\n' + this.getLastLockedField(item);
                      } else {
                        value = this.getNumericConv(
                          item.value,
                          this.manufacturerData
                        );
                        if (item.isDividedByTwo) {
                          value += filters.dividedByTwo(
                            this.getNumericConv(
                              item.value,
                              this.manufacturerData
                            )
                          );
                        }
                      }
                    } else {
                      if (this.hasLastLockedField(item)) {
                        value = item.value;
                        value += '\n' + this.getLastLockedField(item);
                      } else {
                        value = item.value;
                      }
                    }
                  } else if (item.inputType == 'TEXT') {
                    if (this.isDifferentFromDefault(item)) {
                      title += '⚠️';
                    }
                    title += this.capitalizeWords(item.name);
                    if (item.mfCode) {
                      title += ` (${item.mfCode})`;
                    }
                    if (this.hasLastLockedField(item)) {
                      value =
                        this.removeHTMLContext(item.value) +
                        '\n' +
                        this.getLastLockedField(item);
                    } else {
                      value = this.removeHTMLContext(item.value) || '';
                    }
                  } else if (item.inputType == 'TRY_ON_SIZE') {
                    if (this.isDifferentFromDefault(item)) {
                      title += '⚠️';
                    }
                    title += '🛒';
                    title += this.capitalizeWords(item.name);
                    value = item.value || '';
                  }
                  addKeyValue(title, value, orderRow, 3);
                  orderRow++;
                }
              });
            });
          }
          if (
            (this.garment.form && this.garment.form.compositeGarmentType) ||
            this.garment.garmentType == 'composite'
          ) {
            this.structureComposite.forEach((parentArray, indx) => {
              parentArray.design.forEach((garmentType, i) => {
                addCardTitle(
                  `${this.capitalizeWords(garmentType.gType)} Style`,
                  orderRow,
                  1,
                  1
                );
                orderRow++;
                garmentType.childField.forEach((cf, key) => {
                  cf.forEach((item, index1) => {
                    let title = '';
                    let value = '';
                    if (item.inputType == 'SECTION') {
                      title = this.capitalizeWords(item.name);
                      if (item.mfCode) {
                        title += ` (${item.mfCode})`;
                      }
                      addSectionTitle(title, orderRow, 1);
                      orderRow++;
                    } else {
                      if (
                        item.inputType !== 'TEXT' &&
                        item.inputType !== 'SECTION'
                      ) {
                        title += this.capitalizeWords(item.name);
                        if (
                          this.showMeasurementType &&
                          item.inputType === 'NUMERIC' &&
                          item.measurementType &&
                          item.measurementType !== 'Other' &&
                          item.measurementType !== 'Posture'
                        ) {
                          title += ` (${item.measurementType})`;
                        }

                        // if (
                        //   this.showMeasurementType &&
                        //   item.inputType === 'NUMERIC_ALLOWANCE'
                        // ) {
                        //   title += ` (Skin+)`;
                        // }

                        if (item.name && item.mfCode) {
                          title += ` (${item.mfCode})`;
                        }
                        //single select
                        if (item.inputType === 'SINGLE_SELECT') {
                          if (item.isWriteInContentField) {
                            value = item.value.value;
                            if (item.item && item.item.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                            value += ' - ' + item.writeInContent;
                          } else {
                            value = item.value.value;
                            if (item.value && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                          }
                        }
                        //Timming library
                        if (item.inputType === 'TRIMMING_LIBRARY') {
                          if (item.isWriteInContentField) {
                            value = this.getOptionValueFromItem(item);
                            if (item.item && item.item.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                            value += ' - ' + item.writeInContent;
                          } else {
                            value = this.getOptionValueFromItem(item);
                            if (item.value && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                          }
                        }
                        //multi select
                        else if (item.inputType == 'MULTI_SELECT') {
                          if (this.garment.garmentStatus == 'locked') {
                            item.value.forEach((it, index1) => {
                              if (it.isWriteInContentField) {
                                value += it.value;
                                if (it.mfCode) {
                                  value += ` (${it.mfCode})`;
                                }
                                value += it.writeInContent + '\n';
                              } else {
                                value += it.value;
                                if (it.mfCode) {
                                  value += ` (${it.mfCode})`;
                                }
                                value += '\n';
                              }
                            });
                          } else {
                            if (item.selectedItem) {
                              item.selectedItem.forEach((it, index1) => {
                                if (it.isWriteInContentField) {
                                  value += it.value;
                                  if (it.mfCode) {
                                    value += ` (${it.mfCode})`;
                                  }
                                  value += it.writeInContent + '\n';
                                } else {
                                  value += it.value;
                                  if (it.mfCode) {
                                    value += ` (${it.mfCode})`;
                                  }
                                  value += '\n';
                                }
                              });
                            }
                          }
                        }
                        //allowance
                        else if (item.inputType == 'NUMERIC_ALLOWANCE') {
                          value = this.removeHTMLContext(
                            this.$options.filters.allowance([
                              this.getNumericAllowanceConv(
                                item.value,
                                this.manufacturerData
                              ),
                              item.isDividedByTwo,
                            ])
                          );
                        }
                        //try-on adjustment
                        else if (item.inputType == 'TRY_ON_ADJUSTMENT') {
                          value = this.removeHTMLContext(
                            this.$options.filters.tryon([
                              this.getTryonSizeConv(
                                item.value,
                                this.manufacturerData
                              ),
                              item.isDividedByTwo,
                            ])
                          );
                        }

                        //alteration-type
                        else if (item.inputType == 'ALTERATION_TYPE') {
                          value = this.removeHTMLContext(
                            this.$options.filters.alteration(
                              this.getAlterationConv(
                                item.value,
                                this.manufacturerData
                              )
                            )
                          );
                        }

                        //boolean adjustment
                        else if (item.inputType == 'BOOLEAN') {
                          value = this.$options.filters.boolean(item.value);
                        }

                        //Fixed value
                        else if (item.inputType == 'FIXED_VALUE') {
                          value = item.hint || item.value;
                          if (item.extraMfCode) {
                            value += ` (${item.extraMfCode})`;
                          }
                        } else if (item.inputType == 'NUMERIC') {
                          value = this.removeHTMLContext(
                            this.getNumericConv(
                              item.value,
                              this.manufacturerData
                            )
                          );
                          if (item.isDividedByTwo) {
                            value +=
                              ' ' +
                              filters.dividedByTwo(
                                this.getNumericConv(
                                  item.value,
                                  this.manufacturerData
                                )
                              );
                          }
                        } else {
                          value = item.value;
                        }
                      } else if (item.inputType == 'TEXT') {
                        title = this.capitalizeWords(item.name);
                        if (item.mfCode) {
                          title += ` (${item.mfCode})`;
                        }
                        value = this.removeHTMLContext(item.value || '');
                      }
                      addKeyValue(title, value, orderRow, 1);
                      orderRow++;
                    }
                  });
                });
              });
              tempRow = orderRow;
              //Multiple measurement
              orderRow = currentRow;
              currentRow = tempRow;
              parentArray.measurement.forEach((garmentType, i) => {
                addCardTitle(
                  `${this.capitalizeWords(garmentType.gType)} Measurements`,
                  orderRow,
                  3,
                  1
                );
                orderRow++;
                if (indx < 1 && this.showHeightWeightField) {
                  this.bookend_measurement_top.forEach((i, index) => {
                    if (this.checkShowField(i)) {
                      let title = this.capitalizeWords(i.name);
                      let value = '';
                      if (i.name == 'Height') {
                        value = filters.heightField(i);
                      } else if (i.name == 'Weight') {
                        value = filters.weightField(i);
                      } else {
                        value = i.value || '';
                      }
                      addKeyValue(title, value, orderRow, 3);
                      orderRow++;
                    }
                  });
                }
                garmentType.childField.forEach((cf, key) => {
                  cf.forEach((item, index1) => {
                    let title = '';
                    let value = '';
                    if (item.inputType == 'SECTION') {
                      title = this.capitalizeWords(item.name);
                      if (item.mfCode) {
                        title += ` (${item.mfCode})`;
                      }
                      addSectionTitle(title, orderRow, 3);
                      orderRow++;
                    } else {
                      if (
                        item.inputType !== 'TEXT' &&
                        item.inputType !== 'SECTION' &&
                        item.inputType !== 'TRY_ON_SIZE'
                      ) {
                        if (this.isDifferentFromDefault(item)) {
                          title += '⚠️';
                        }
                        title += this.capitalizeWords(item.name);
                        if (
                          this.showMeasurementType &&
                          item.inputType === 'NUMERIC' &&
                          item.measurementType &&
                          item.measurementType !== 'Other' &&
                          item.measurementType !== 'Posture'
                        ) {
                          title += ` (${item.measurementType})`;
                        }
                        // if (
                        //   this.showMeasurementType &&
                        //   item.inputType === 'NUMERIC_ALLOWANCE'
                        // ) {
                        //   title += '\n Skin+';
                        // }
                        if (item.name && item.mfCode) {
                          title += ` (${item.mfCode})`;
                        }

                        if (item.inputType == 'SINGLE_SELECT') {
                          if (item.isWriteInContentField) {
                            value = item.value.value;
                            if (item.item && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                            value += ' - ' + item.writeInContent;
                          } else if (this.hasLastLockedField(item)) {
                            value = item.value.value;
                            if (item.value && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                            value += filters.selectValue(
                              this.getLastLockedField(item)
                            );
                          } else {
                            value = item.value.value;
                            if (item.value && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                          }
                        } else if (item.inputType == 'TRIMMING_LIBRARY') {
                          if (item.isWriteInContentField) {
                            value = this.getOptionValueFromItem(item);
                            if (item.item && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                            value += ' - ' + item.writeInContent;
                          } else if (this.hasLastLockedField(item)) {
                            value = this.getOptionValueFromItem(item);
                            if (item.value && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                            value += filters.selectValue(
                              this.getLastLockedField(item)
                            );
                          } else {
                            value = item.value.value;
                            const optionValue =
                              this.getOptionValueFromItem(item);
                            value = optionValue;
                            if (item.value && item.value.mfCode) {
                              value += ` (${item.value.mfCode})`;
                            }
                          }
                        } else if (item.inputType == 'MULTI_SELECT') {
                          if (this.hasLastLockedField(item)) {
                            item.value.forEach((it, index1) => {
                              value +=
                                filters.selectValue(it.value) +
                                ' ' +
                                filters.selectMfCode(item) +
                                '\n';
                            });
                            let lastLockedField =
                              this.getLastLockedField(item) || [];
                            lastLockedField.forEach((it, index1) => {
                              value +=
                                filters.selectValue(it) +
                                ' ' +
                                filters.selectMfCode(item) +
                                '\n';
                            });
                          } else {
                            if (this.garment.garmentStatus == 'locked') {
                              item.value.forEach((it, index1) => {
                                if (it.isWriteInContentField) {
                                  value +=
                                    it.value + ' ' + it.mfCode ||
                                    '' + ' ' + it.writeInContent + '\n';
                                } else {
                                  value +=
                                    it.value + ' ' + it.mfCode || '' + '\n';
                                }
                              });
                            } else {
                              if (item.selectedItem) {
                                item.selectedItem.forEach((it, index1) => {
                                  if (it.isWriteInContentField) {
                                    value +=
                                      it.value + ' ' + it.mfCode ||
                                      '' + ' ' + it.writeInContent + '\n';
                                  } else {
                                    value +=
                                      it.value + ' ' + it.mfCode || '' + '\n';
                                  }
                                });
                              }
                            }
                          }
                        } else if (item.inputType == 'NUMERIC_ALLOWANCE') {
                          if (this.hasLastLockedField(item)) {
                            value = this.removeHTMLContext(
                              this.$options.filters.allowance([
                                this.getNumericAllowanceConv(
                                  this.getLastLockedField(item),
                                  this.manufacturerData
                                ),
                                item.isDividedByTwo,
                              ])
                            );
                            value +=
                              '\n' +
                              this.removeHTMLContext(
                                this.$options.filters.allowance([
                                  getLastLockedField(item),
                                  item.isDividedByTwo,
                                ])
                              );
                          } else {
                            value = this.removeHTMLContext(
                              this.$options.filters.allowance([
                                getNumericAllowanceConv(
                                  item.value,
                                  this.manufacturerData
                                ),
                                item.isDividedByTwo,
                              ])
                            );
                          }
                        } else if (item.inputType == 'TRY_ON_ADJUSTMENT') {
                          if (this.hasLastLockedField(item)) {
                            value = this.removeHTMLContext(
                              this.$options.filters.tryon([
                                getTryonSizeConv(
                                  item.value,
                                  this.manufacturerData
                                ),
                                item.isDividedByTwo,
                              ])
                            );
                            value +=
                              '\n' +
                              this.removeHTMLContext(
                                this.$options.filters.tryon([
                                  getLastLockedField(item),
                                  item.isDividedByTwo,
                                ])
                              );
                          } else {
                            value = this.removeHTMLContext(
                              this.$options.filters.tryon([
                                getTryonSizeConv(
                                  item.value,
                                  this.manufacturerData
                                ),
                                item.isDividedByTwo,
                              ])
                            );
                          }
                        } else if (item.inputType == 'ALTERATION_TYPE') {
                          if (this.hasLastLockedField(item)) {
                            value = this.removeHTMLContext(
                              this.$options.filters.alteration(
                                getAlterationConv(
                                  item.value,
                                  this.manufacturerData
                                )
                              )
                            );
                            value +=
                              '\n' +
                              this.removeHTMLContext(
                                this.$options.filters.alteration(
                                  getLastLockedField(item)
                                )
                              );
                          } else {
                            value = this.removeHTMLContext(
                              this.$options.filters.alteration(
                                getAlterationConv(
                                  item.value,
                                  this.manufacturerData
                                )
                              )
                            );
                          }
                        } else if (item.inputType == 'BOOLEAN') {
                          if (this.hasLastLockedField(item)) {
                            value = filters.boolean(item.value);
                            value += '\n' + this.getLastLockedField(item);
                          } else {
                            value = filters.boolean(item.value);
                          }
                        } else if (item.inputType == 'FIXED_VALUE') {
                          value = item.hint || item.value;
                          if (item.extraMfCode) {
                            value += ` (${item.extraMfCode})`;
                          }
                        } else if (item.inputType == 'NUMERIC') {
                          if (this.hasLastLockedField(item)) {
                            value = this.getNumericConv(
                              item.value,
                              this.manufacturerData
                            );
                            if (item.isDividedByTwo) {
                              value +=
                                ' ' +
                                filters.dividedByTwo(
                                  this.getNumericConv(
                                    this.getLastLockedField(item),
                                    this.manufacturerData
                                  )
                                );
                            }
                            value += '\n' + this.getLastLockedField(item);
                          } else {
                            value = this.getNumericConv(
                              item.value,
                              this.manufacturerData
                            );
                            if (item.isDividedByTwo) {
                              value += filters.dividedByTwo(
                                this.getNumericConv(
                                  item.value,
                                  this.manufacturerData
                                )
                              );
                            }
                          }
                        } else {
                          if (this.hasLastLockedField(item)) {
                            value = item.value;
                            value += '\n' + this.getLastLockedField(item);
                          } else {
                            value = item.value;
                          }
                        }
                      } else if (item.inputType == 'TEXT') {
                        if (this.isDifferentFromDefault(item)) {
                          title += '⚠️';
                        }
                        title += this.capitalizeWords(item.name);
                        if (item.mfCode) {
                          title += ` (${item.mfCode})`;
                        }
                        if (this.hasLastLockedField(item)) {
                          value =
                            this.removeHTMLContext(item.value) +
                            '\n' +
                            this.getLastLockedField(item);
                        } else {
                          value = this.removeHTMLContext(item.value) || '';
                        }
                      } else if (item.inputType == 'TRY_ON_SIZE') {
                        if (this.isDifferentFromDefault(item)) {
                          title += '⚠️';
                        }
                        title += '🛒';
                        title += this.capitalizeWords(item.name);
                        value = item.value || '';
                      }
                      addKeyValue(title, value, orderRow, 3);
                      orderRow++;
                    }
                  });
                });
              });
              currentRow = currentRow > orderRow ? currentRow : orderRow;
              currentRow++;
              orderRow = currentRow;
            });
          }
          const buffer = await workbook.xlsx.writeBuffer();
          const manufacturer = this.garment.form
            ? this.garment.form.manufacturer.name
            : this.garment.lockedData.manufacturerDisplayName
            ? this.garment.lockedData.manufacturerDisplayName
            : this.garment.lockedData.manufacturerName;
          let date = new Date().toISOString().substr(0, 10);
          const mmddyyyy = this.formatDate(date);
          saveAs(
            new Blob([buffer]),
            `${this.customer.lastName}_${this.customer.firstName}_${this.garmentName}_${this.garment.garmentNumber}_${manufacturer}_${mmddyyyy}.xlsx`
          );
        } catch (error) {
          console.error('Error generating Excel report:', error);
        }
      },
      getOptionValueFromItem(item) {
        if (!item || !item.value || !item.value.value) {
          return '';
        }
        const id = parseInt(item.value.value, 10); // Convert string ID to number
        let matchedOption;
        if (item.field) {
          matchedOption = item.field.libraryOptions.find(
            (option) => option.id == id
          );
        } else {
          matchedOption = item.libraryOptions.find((option) => option.id == id);
        }
        return matchedOption ? matchedOption.value : '';
      },
    },
  };
</script>
