// excel-car.js
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { http } from './http.ts';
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
import pako from 'pako';

export class CarExcelGenerator {
  constructor(storeId, location, garmentId, accessToken) {
    this.storeId = storeId;
    this.location = location;
    this.garmentId = garmentId;
    this.accessToken = accessToken;

    this.token = '';
    this.garment = {};
    this.customer = {};
    this.store = {};
    this.lockedData = [];
    this.loading = true;
    this.finishedRendering = false;
    this.cols = 2;
    this.mCols = 2;
    this.fabricRotate = null;
    this.fabricRotate2 = null;
    this.fabricRotate3 = null;
    this.fabricSourceName = '';
    this.secondFabricObj = _.cloneDeep(SECOND_FABRIC);
    this.thirdFabricObj = _.cloneDeep(THIRD_FABRIC);
    this.lockedFields = [];
    this.tryonSizeFields = [];
    this.hasTopFields = null;
    this.fabric = {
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
    };
    this.fabric2 = {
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
    };
    this.fabric3 = {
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
    };
    this.isPOEnabled = false;
    this.manufacturerData = null;
    this.fabricSources = [];
    this.customerProfiles = [];
    this.defaultProfileFields = [];
    this.forms = [];
    this.customerMeasurementSections = [];
    this.trimmingLibraries = [];
  }

  // ============================================================================
  // EXCEL STYLE HELPERS (Reusable for all sections)
  // ============================================================================

  setCardTitleCell(cell) {
    cell.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF333F4F' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  }

  setFieldKeyCell(cell) {
    cell.font = { bold: true, size: 11 };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  }

  setFieldValueCell(cell, wrapText = true) {
    cell.font = { size: 11 };
    cell.alignment = {
      vertical: 'middle',
      horizontal: 'left',
      wrapText,
    };
  }

  setMeasurementValueCell(cell) {
    cell.font = { size: 11 };
    cell.alignment = {
      vertical: 'middle',
      horizontal: 'center',
      wrapText: true,
    };
  }

  setNotesCell(cell) {
    cell.font = { size: 11 };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
  }

  mergeAndSetValue(sheet, row, startCol, mergeCount, text) {
    if (mergeCount > 1) {
      sheet.mergeCells(row, startCol, row, startCol + mergeCount - 1);
    }
    sheet.getCell(row, startCol).value = text;
  }

  // ============================================================================
  // EXISTING METHODS (Keep from original)
  // ============================================================================

  async getToken() {
    http.interceptors.request.use((config) => {
      config.headers['Authorization'] = 'Bearer ' + this.accessToken;
      return config;
    });
    const resp = await http.post(
      `/garment/download-garment-excel/${this.garmentId}/${this.storeId}`
    );
    if (resp.data) {
      this.token = resp.data;
      return true;
    }
    return false;
  }

  get storeLocationName() {
    return this.garment?.order?.storeLocation
      ? this.garment.order.storeLocation.location
      : '';
  }

  get garmentName() {
    if (this.garment && Object.keys(this.garment).length && this.garment.form) {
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
  }

  get manufacturerDisplayName() {
    if (this.garment && Object.keys(this.garment).length && this.garment.form) {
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
  }

  formatDisplayDate(date) {
    const storeDateFormat = this.store?.dateFormat;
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
      default:
        return `${month}/${day}/${shortYear}`;
    }
  }

  async fetchGarmentCards() {
    const vm = this;
    vm.loading = true;
    try {
      const resp = await http.get(`/garment/get-pdf-data?token=${this.token}`);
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
      vm.defaultProfileFields = resp.data.defaultProfileFields.map((item) => {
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
      });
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
      vm.customerMeasurementSections = resp.data.customerMeasurementSections;

      vm.secondFabricObj.form[0].value = vm.garment.fabric_source2;
      vm.secondFabricObj.form[1].value = vm.garment.fabric_collection2;
      vm.secondFabricObj.form[2].value = vm.garment.fabric_number2;
      vm.secondFabricObj.form[3].value = vm.garment.fabric_description2;
      vm.secondFabricObj.form[4].value = vm.garment.fabric_composition2;
      vm.secondFabricObj.form[5].value = vm.garment.fabric_length2;

      vm.thirdFabricObj.form[0].value = vm.garment.fabric_source3;
      vm.thirdFabricObj.form[1].value = vm.garment.fabric_collection3;
      vm.thirdFabricObj.form[2].value = vm.garment.fabric_number3;
      vm.thirdFabricObj.form[3].value = vm.garment.fabric_description3;
      vm.thirdFabricObj.form[4].value = vm.garment.fabric_composition3;
      vm.thirdFabricObj.form[5].value = vm.garment.fabric_length3;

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
              }
            })
          );
        }
        const BMB = vm.lockedData.filter(
          (el) =>
            el.type === 'MEASUREMENT' && el.inputType === 'IMAGE' && el.value
        );
        if (BMB.length) {
          await Promise.all(
            BMB.map(async (el) => {
              if (el.value) {
                el.value = await vm.UpdateCustomerURL(el.value);
                const isMRotate = await vm.fitMeasurementImage(el.value);
              }
            })
          );
        }
      }
    } catch (error) {
      console.error('error', error);
    } finally {
      vm.loading = false;
    }
  }

  async getTrimmingLibraries() {
    const vm = this;
    let payload = {
      manufacturerId: vm.manufacturerData?.manuId,
    };
    if (vm.store) {
      payload.storeId = vm.store?.id;
    }
    try {
      const resp = await http.post(`/trimming-library/all`, payload);
      vm.trimmingLibraries = resp.data;
    } catch (error) {
      const obj = {
        message: `${error.response.statusText}`,
        color: 'error',
      };
      vm.$root.openSnackbar(obj);
    }
  }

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
  }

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
  }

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
  }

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
  }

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
  }

  getMeasurementMeta(url) {
    return new Promise((resolve, reject) => {
      let img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject();
      img.src = url;
    });
  }

  getDesignMeta(url) {
    return new Promise((resolve, reject) => {
      let img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject();
      img.src = url;
    });
  }

  getFabricMeta(url) {
    if (url) {
      return new Promise((resolve, reject) => {
        let img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject();
        img.src = url;
      });
    }
  }

  UpdateURL(url) {
    const dynamicWidth = 'w_500,q_90,f_auto,e_auto_color,e_sharpen/';
    const position = url.indexOf('upload/') + 7;
    const output = [
      url.slice(0, position),
      dynamicWidth,
      url.slice(position),
    ].join('');
    return output;
  }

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
  }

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
  }

  get fabricImage() {
    if (this.lockedData && this.lockedData.length) {
      const BDT = this.lockedData.filter((el) => el.name === 'fabric image');
      if (BDT[0] && BDT[0].value) {
        BDT[0].value = this.UpdateFabricURL(BDT[0].value);
      }
      return BDT[0] ? BDT[0].value : '';
    } else {
      return '';
    }
  }

  get bookend_design_top_garment_details() {
    if (this.lockedData && this.lockedData.length) {
      const allowed = [
        'garment number',
        'priority',
        'expected by',
        'fabric image',
        'last order',
      ];
      const BDT = this.lockedData.filter(
        (el) => !allowed.includes(el.name) && el.type === 'BOOKEND_DESIGN_TOP'
      );
      let newData = _.cloneDeep(BDT);
      return newData;
    } else {
      return [];
    }
  }

  get hasCollectionField() {
    const fabricFieldOption = this.garment.fabricFieldOption;
    if (!fabricFieldOption) {
      return false;
    }
    return fabricFieldOption && fabricFieldOption.fabCollection;
  }

  get hasDescriptionField() {
    const fabricFieldOption = this.garment.fabricFieldOption;
    if (!fabricFieldOption) {
      return true;
    }
    return fabricFieldOption && fabricFieldOption.fabDesc;
  }

  get hasCompositionField() {
    const fabricFieldOption = this.garment.fabricFieldOption;
    if (!fabricFieldOption) {
      return false;
    }
    return fabricFieldOption && fabricFieldOption.fabComposition;
  }

  get hasLengthField() {
    const fabricFieldOption = this.garment.fabricFieldOption;
    if (!fabricFieldOption) {
      return true;
    }
    return fabricFieldOption && fabricFieldOption.fabLength;
  }

  get showHeight() {
    return this.garment.showHeight;
  }

  get showWeight() {
    return this.garment.showWeight;
  }

  get showMeasurementType() {
    return (
      this.garment.showMeasurementType || this.garment.showMeasurementType1
    );
  }

  get showHeightWeightField() {
    return this.showHeight || this.showWeight;
  }

  get isDisplayPostureField() {
    if (!this.garment) {
      return true;
    }
    if (this.garment.form.compositeGarmentType) {
      return true;
    }
    if (this.garment.garmentStatus === 'locked') {
      return this.garment.isDisplayPostureField;
    } else {
      return this.garment.form.isDisplayPostureField;
    }
  }

  get bookend_measurement_top() {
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
  }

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
  }

  setValueMultiselect(item) {
    const { value } = item.gtfs;
    let splitedValue = [];
    if (value && isNaN(value[0])) {
      const splitedValueByComma = value.split(',');
      splitedValueByComma.forEach((element) => {
        if (element) {
          let val = element.split('->');
          const FindItem = item.field.options.filter(
            (el) => val[0] === el.value
          );
          if (FindItem?.length > 0) {
            splitedValue.push(FindItem[0].displayOrder);
          }
        }
      });
    } else if (value === '') {
      return splitedValue;
    } else if (value || value == 0) {
      splitedValue = value.split(',').map((el) => parseInt(el));
    }
    return splitedValue;
  }

  setValueSingleselect(item) {
    const { value } = item.gtfs;
    const { options } = item.field;
    let val = value.split('->');
    let index = null;
    if (options.length) {
      options.forEach((el) => {
        if (el.value === val[0]) {
          index = el.displayOrder;
        }
      });
    }
    if (index === 0 || index) {
      return index;
    } else {
      const splitedValue = value.split();
      return splitedValue[0] === '' ? null : parseInt(splitedValue[0]);
    }
  }

  setValueTrimmingLibrary(item) {
    const { value } = item.gtfs;
    const { libraryOptions } = item.field;
    let val = value.split('->');
    let index = null;
    if (libraryOptions.length) {
      libraryOptions.forEach((el) => {
        if (el.value === val[0]) {
          index = el.displayOrder;
        }
      });
    }
    if (index === 0 || index) {
      return index;
    } else {
      const splitedValue = value.split();
      return splitedValue[0] === '' ? null : parseInt(splitedValue[0]);
    }
  }

  getOptionValueFromItem(item) {
    if (!item || !item.value || !item.value.value) {
      return '';
    }
    const id = parseInt(item.value.value, 10);
    let matchedOption;
    if (item.field) {
      matchedOption = item.field.libraryOptions.find(
        (option) => option.id == id
      );
    } else {
      matchedOption = item.libraryOptions.find((option) => option.id == id);
    }
    return matchedOption ? matchedOption.value : '';
  }

  capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  capitalizeWords(sentence) {
    if (typeof sentence !== 'string' || !sentence.trim()) {
      return '';
    }
    return sentence
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  removeHTMLContext(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const text = doc.body.textContent.trim();
    return text;
  }

  formatDate(date) {
    if (!date) return null;
    const [year, month, day] = date.split('-');
    return `${month}/${day}/${year}`;
  }

  uint8ToBase64(uint8Array) {
    let binary = '';
    const len = uint8Array.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(uint8Array[i]);
    }
    return btoa(binary);
  }

  // ============================================================================
  // DATA MAPPING HELPERS
  // ============================================================================

  getLockedValue(fieldName) {
    const field = this.lockedData?.find((f) =>
      f.name?.toLowerCase().includes(fieldName.toLowerCase())
    );
    return field?.value || '';
  }

  getMeasurementValue(fieldName) {
    const field = this.lockedData?.find(
      (f) =>
        f.type === 'MEASUREMENT' &&
        f.name?.toLowerCase().includes(fieldName.toLowerCase())
    );
    return field?.value || '';
  }

  mapGarmentFlags() {
    const garmentType =
      this.garment?.form?.garmentType?.name?.toLowerCase() || '';
    const compositeType =
      this.garment?.form?.compositeGarmentType?.garmentTypeData || [];

    return {
      HasJacket:
        garmentType.includes('jacket') ||
        garmentType.includes('suit') ||
        garmentType.includes('blazer') ||
        compositeType.some((t) => t.name?.toLowerCase().includes('jacket')),
      HasTrousers:
        garmentType.includes('trouser') ||
        garmentType.includes('pant') ||
        garmentType.includes('suit') ||
        compositeType.some((t) => t.name?.toLowerCase().includes('trouser')),
      HasVest:
        garmentType.includes('vest') ||
        garmentType.includes('waistcoat') ||
        compositeType.some((t) => t.name?.toLowerCase().includes('vest')),
    };
  }

  // ============================================================================
  // EXCEL GENERATION (STAGE 2 - Fixed to match Final v0)
  // ============================================================================

  async generateExcel(byteMode = false) {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Garment Report');
      sheet.showGridLines = false;
      sheet.properties.defaultRowHeight = 20;

      // ========================================================================
      // SET WHITE BACKGROUND FOR ALL CELLS
      // ========================================================================
      const whiteFill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFFFFF' },
      };
      for (let row = 1; row <= 85; row++) {
        for (let col = 1; col <= 25; col++) {
          const cell = sheet.getCell(row, col);
          cell.fill = whiteFill;
        }
      }

      // ========================================================================
      // SET ALL COLUMN WIDTHS TO 13
      // ========================================================================
      for (let col = 1; col <= 25; col++) {
        sheet.getColumn(col).width = 13;
      }

      // ========================================================================
      // HELPER FUNCTIONS
      // ========================================================================
      const addCardTitle = (title, row, startCol, mergeCount) => {
        if (mergeCount > 1) {
          sheet.mergeCells(row, startCol, row, startCol + mergeCount - 1);
        }
        const cell = sheet.getCell(row, startCol);
        cell.value = title;
        this.setCardTitleCell(cell);
      };

      const addKeyValue = (key, value, row, keyCol, valueCol) => {
        const keyCell = sheet.getCell(row, keyCol);
        keyCell.value = key;
        this.setFieldKeyCell(keyCell);

        const valueCell = sheet.getCell(row, valueCol);
        valueCell.value = value;
        this.setFieldValueCell(valueCell);
      };

      const addMeasurementKeyValue = (
        key,
        value,
        row,
        keyCol,
        valueStartCol,
        valueMergeCount = 4
      ) => {
        const keyCell = sheet.getCell(row, keyCol);
        keyCell.value = key;
        this.setFieldKeyCell(keyCell);

        if (valueMergeCount > 1) {
          sheet.mergeCells(
            row,
            valueStartCol,
            row,
            valueStartCol + valueMergeCount - 1
          );
        }

        const valueCell = sheet.getCell(row, valueStartCol);
        valueCell.value = value;
        this.setMeasurementValueCell(valueCell);
      };

      // ========================================================================
      // ORDER INFORMATION SECTION (Rows 2-7)
      // ========================================================================
      addCardTitle('Ordine / Order Information', 2, 2, 8);

      addKeyValue('Account', this.store?.name || '', 3, 2, 4);
      addKeyValue('Order #', this.garment?.garmentNumber || '', 3, 6, 8);

      addKeyValue('Ship To', this.storeLocationName, 4, 2, 4);
      addKeyValue(
        'Prev Order #',
        this.garment?.previousOrderNumber || '',
        4,
        6,
        8
      );

      addKeyValue(
        'Created',
        this.formatDisplayDate(this.garment?.createdDate),
        5,
        2,
        4
      );
      addKeyValue('Priority', this.garment?.priority || 'Standard', 5, 6, 8);

      addKeyValue(
        'Customer',
        `${this.customer?.firstName || ''} ${
          this.customer?.lastName || ''
        }`.trim(),
        6,
        2,
        4
      );
      addKeyValue(
        'Retailer Need-By',
        this.formatDisplayDate(this.garment?.retNeedByDate),
        6,
        6,
        8
      );

      addKeyValue(
        'Sales Rep',
        this.garment?.order?.storeUserFirstName || '',
        7,
        2,
        4
      );

      // ========================================================================
      // FABRIC INFORMATION SECTION (Rows 2-5, Columns K-N)
      // ========================================================================
      if (this.garment.isAllowFabric) {
        addCardTitle('Tessito / Fabric Information', 2, 11, 4);

        addKeyValue('Supplier', this.garment?.fabric_source || '', 3, 11, 13);
        addKeyValue('Number', this.garment?.fabric_number || '', 4, 11, 13);
        addKeyValue(
          'Description',
          this.garment?.fabric_description || '',
          5,
          11,
          13
        );
      }

      // ========================================================================
      // JACKET SECTION (Starts at Row 9)
      // ========================================================================
      let currentRow = 9;
      currentRow = this.drawJacketSection(sheet, currentRow);

      // ========================================================================
      // TROUSERS SECTION (Conditional)
      // ========================================================================
      const garmentFlags = this.mapGarmentFlags();

      if (garmentFlags.HasTrousers) {
        currentRow++;

        // Trousers Style Header
        addCardTitle('Pantaloni / Trousers', currentRow, 2, 1);
        addCardTitle('Pantaloni Measurements', currentRow, 11, 5);
        currentRow += 2;

        // Trousers Style Fields
        const trousersFields = [
          { label: 'Mod. Pantaloni / Trouser Model', key: 'Trouser Model' },
          { label: 'Vita / Waist', key: 'Waistband Style' },
          { label: 'Bacino / Seat', key: 'Seat' },
          { label: 'Lung Laterale / Outseam', key: 'Outseam' },
          { label: 'Lung Interna / Inseam', key: 'Inseam' },
          { label: 'Fondo / Cuff Width', key: 'Cuff' },
          { label: 'Patta / Fly', key: 'Fly' },
          { label: 'Risvolti / Cuff', key: 'Cuff' },
          { label: 'Squarcio / Crotch', key: 'Crotch' },
          { label: 'Il Cavallo / Rise', key: 'Rise' },
          { label: 'Ginocchio Finito / Finished Knee', key: 'Knee' },
        ];

        trousersFields.forEach((field) => {
          const value = this.getLockedValue(field.key);
          if (value) {
            addKeyValue(field.label, value, currentRow, 2, 3);
            currentRow++;
          }
        });

        // Trousers Notes
        sheet.mergeCells(currentRow, 2, currentRow, 15);
        const tNotesCell = sheet.getCell(currentRow, 2);
        tNotesCell.value =
          'Note / Notes: {{ styleNotes }} + {{ measurementNotes }} + {{ tuxList(23) }}';
        this.setNotesCell(tNotesCell);
        currentRow += 2;
      }

      // ========================================================================
      // VEST SECTION (Conditional)
      // ========================================================================
      if (garmentFlags.HasVest) {
        currentRow++;

        addCardTitle('Maglia / Vest', currentRow, 2, 1);
        currentRow += 2;

        const vestFields = [
          { label: 'Davanti / Front Length', key: 'Front Length' },
          { label: 'Dietro / Back Length', key: 'Back Length' },
          { label: 'Chiusura / Closure', key: 'Closure' },
          { label: 'Modelo / Model', key: 'Model' },
          { label: 'Tasche / Pockets', key: 'Pockets' },
        ];

        vestFields.forEach((field) => {
          const value = this.getLockedValue(field.key);
          if (value) {
            addKeyValue(field.label, value, currentRow, 2, 3);
            currentRow++;
          }
        });

        // Vest Notes
        sheet.mergeCells(currentRow, 2, currentRow, 15);
        const vNotesCell = sheet.getCell(currentRow, 2);
        vNotesCell.value =
          'Note / Notes: {{ styleNotes }} + {{ measurementNotes }} + {{ tuxList(2) }}';
        this.setNotesCell(vNotesCell);
      }

      // ========================================================================
      // WRITE BUFFER
      // ========================================================================
      const buffer = await workbook.xlsx.writeBuffer();

      const manufacturer = this.garment.form
        ? this.garment.form.manufacturer.name
        : this.garment.lockedData.manufacturerDisplayName
        ? this.garment.lockedData.manufacturerDisplayName
        : this.garment.lockedData.manufacturerName;

      let date = new Date().toISOString().substr(0, 10);
      const mmddyyyy = this.formatDate(date);
      const fileName = `${this.customer.lastName}_${this.customer.firstName}_${this.garmentName}_${this.garment.garmentNumber}_${manufacturer}_${mmddyyyy}.xlsx`;

      if (byteMode) {
        const compressed = pako.gzip(new Uint8Array(buffer));
        const base64Compressed = this.uint8ToBase64(compressed);
        return { fileName: fileName, content: base64Compressed };
      } else {
        saveAs(new Blob([buffer]), fileName);
      }

      return true;
    } catch (error) {
      console.error('Error generating Excel report:', error);
      return false;
    }
  }

  // ============================================================================
  // JACKET SECTION DRAWING (MERGED Style + Measurements)
  // Final v0 Layout:
  // - Row 9: Giacca / Jacket (B1) | Giacca Measurements (K-O, 5 cols)
  // - Row 10-25: Style fields (B-I) | Measurements (K-O)
  // - Row 27: Note / Notes (B-O, 14 cols merged)
  // ============================================================================

  drawJacketSection(sheet, startRow) {
    const rowHeight = 21;
    const startRowHeight = startRow;

    const titleRow = (row, label, startCol, mergeCols) => {
      if (mergeCols > 1) {
        sheet.mergeCells(row, startCol, row, startCol + mergeCols - 1);
      }
      const cell = sheet.getCell(row, startCol);
      cell.value = label;
      cell.font = { bold: true, size: 14 };
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'left',
        wrapText: true,
      };
    };

    const darkRow = (row, label, startCol, mergeCols) => {
      if (mergeCols > 1) {
        sheet.mergeCells(row, startCol, row, startCol + mergeCols - 1);
      }
      const cell = sheet.getCell(row, startCol);
      cell.value = label;
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF213E67' },
      };
      cell.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'left',
        wrapText: true,
      };
    };

    const normalCell = (row, col, value, bold = false, right = false) => {
      const c = sheet.getCell(row, col);
      c.value = value;
      c.font = { bold, size: 11 };
      c.alignment = {
        vertical: 'middle',
        horizontal: right ? 'right' : 'left',
        wrapText: true,
      };
    };

    const mergeAndFill = (row, startCol, mergeCount, value) => {
      if (mergeCount > 1)
        sheet.mergeCells(row, startCol, row, startCol + mergeCount - 1);
      normalCell(row, startCol, value, true);
    };

    const setValue = (row, col, value) => {
      const c = sheet.getCell(row, col);
      c.value = value;
      c.font = { size: 11 };
      c.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    };

    const setMeasurement = (row, startCol, mergeCount, value) => {
      if (mergeCount > 1)
        sheet.mergeCells(row, startCol, row, startCol + mergeCount - 1);
      const c = sheet.getCell(row, startCol);
      c.value = value;
      c.font = { size: 11 };
      c.alignment = {
        vertical: 'middle',
        horizontal: 'center',
        wrapText: true,
      };
      c.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    };

    const headerRow = startRow;

    titleRow(headerRow, 'Giacca / Jacket', 2, 2);

    let row = headerRow + 1;
    mergeAndFill(row, 2, 1, 'Try on');
    setValue(row, 3, this.getLockedValue('Try-on Size') || 'Test');
    mergeAndFill(row, 4, 1, 'Tux');
    setValue(row, 5, this.getLockedValue('Tuxedo') || 'Tuex');
    row += 1;

    // second row headings
    darkRow(row, 'Tessito / Fabric', 2, 4);
    darkRow(row, 'Rever / Lapel', 6, 4);
    darkRow(row, 'Modello / Style', 10, 4);
    darkRow(row, 'Manica / Sleeve Style', 14, 9);
    row += 2;

    setValue(row, 2, this.getLockedValue('Fabric') || 'Fabric');
    setValue(
      row,
      6,
      this.getLockedValue('Lapel_write_in_content') || 'Lapel_write_in_content'
    );
    setValue(row, 8, this.getLockedValue('Lapel_width') || 'Lapel_width');
    setValue(
      row,
      10,
      this.getLockedValue('style_writeInContent') || 'style_writeInContent'
    );
    setValue(
      row,
      14,
      this.getLockedValue('Sleeve Style_writeInContent') ||
        'Sleeve Style_writeInContent'
    );
    row += 1;
    setValue(row, 6, this.getLockedValue('Lapel') || 'qweqwe');
    setValue(row, 8, this.getLockedValue('cran') || 'qweqweqwe');
    setValue(row, 10, this.getLockedValue('style') || 'qweqwe');
    setValue(row, 14, this.getLockedValue('Sleeve Style') || '');

    darkRow(row, 'Spacchi / Vents', 2, 2);
    darkRow(row, 'Tasche / Pockets', 4, 2);
    darkRow(row, 'Fodera / Lining', 6, 2);
    darkRow(row, 'Buttoni / Button', 8, 2);
    // skip extra field for layout
    row += 1;

    setValue(row, 2, this.getLockedValue('Vents') || '');
    setValue(row, 4, this.getLockedValue('Pockets') || '');
    setValue(row, 6, this.getLockedValue('Lining') || '');
    setValue(row, 8, this.getLockedValue('Buttons') || '');
    row += 1;

    darkRow(row, 'Asole / Buttonholes', 2, 4);
    row += 1;
    setValue(row, 2, this.getLockedValue('Button Holes') || '');
    row += 1;

    // measurement headers
    darkRow(row, 'Torace / Chest', 2, 2);
    darkRow(row, 'Pancia / Stomach', 4, 2);
    darkRow(row, 'Vita / Waist', 6, 2);
    darkRow(row, '1/2 Schiena / Back', 8, 2);
    row += 1;

    setMeasurement(row, 2, 2, this.getMeasurementValue('Chest') || '');
    setMeasurement(row, 4, 2, this.getMeasurementValue('Stomach') || '');
    setMeasurement(row, 6, 2, this.getMeasurementValue('Waist') || '');
    setMeasurement(row, 8, 2, this.getMeasurementValue('Half Back') || '');
    row += 1;

    darkRow(row, 'Lung. Giacca / Coat Length', 2, 2);
    darkRow(row, 'Spalla In Cucitura / Shoulder', 4, 2);
    darkRow(row, 'Lungh. Manica / Sleeve Length', 6, 2);
    darkRow(row, '1/2 Fondo Manica / Sleeve Bottom', 8, 2);
    row += 1;

    setMeasurement(row, 2, 2, this.getMeasurementValue('Coat Length') || '');
    setMeasurement(row, 4, 2, this.getMeasurementValue('Shoulder') || '');
    setMeasurement(row, 6, 2, this.getMeasurementValue('Sleeve Length') || '');
    setMeasurement(row, 8, 2, this.getMeasurementValue('Sleeve Bottom') || '');
    row += 1;

    darkRow(row, 'Etichetta / Label', 2, 2);
    darkRow(row, 'Cifre / Monogram', 4, 2);
    darkRow(row, 'Chiusura / Closure', 6, 2);
    row += 1;

    setMeasurement(row, 2, 2, this.getMeasurementValue('Label') || '');
    setMeasurement(row, 4, 2, this.getMeasurementValue('Monogram') || '');
    setMeasurement(row, 6, 2, this.getMeasurementValue('Closure') || '');
    row += 2;

    sheet.mergeCells(row, 2, row, 15);
    const notesCell = sheet.getCell(row, 2);
    notesCell.value =
      'Note / Notes: {{ styleNotes }} + {{ measurementNotes }} + {{ tuxList(23) }}';
    this.setNotesCell(notesCell);

    return row + 2;
  }

  // ============================================================================
  // TROUSERS SECTION DRAWING
  // ============================================================================

  drawTrousersSection(sheet, startRow) {
    const trousersStyleStartRow = startRow;
    const trousersMeasureStartRow = startRow;

    const addCardTitle = (title, row, startCol, mergeCount) => {
      if (mergeCount > 1) {
        sheet.mergeCells(row, startCol, row, startCol + mergeCount - 1);
      }
      const cell = sheet.getCell(row, startCol);
      cell.value = title;
      this.setCardTitleCell(cell);
    };

    const addKeyValue = (
      key,
      value,
      row,
      keyCol,
      valueStartCol,
      valueMergeCount = 2
    ) => {
      if (!value) return;

      const keyCell = sheet.getCell(row, keyCol);
      keyCell.value = key;
      this.setFieldKeyCell(keyCell);

      if (valueMergeCount > 1) {
        sheet.mergeCells(
          row,
          valueStartCol,
          row,
          valueStartCol + valueMergeCount - 1
        );
      }
      const valueCell = sheet.getCell(row, valueStartCol);
      valueCell.value = value;
      this.setFieldValueCell(valueCell);
    };

    const addMeasurementKeyValue = (
      key,
      value,
      row,
      keyCol,
      valueStartCol,
      valueMergeCount = 4
    ) => {
      if (!value) return;

      const keyCell = sheet.getCell(row, keyCol);
      keyCell.value = key;
      this.setFieldKeyCell(keyCell);

      sheet.mergeCells(
        row,
        valueStartCol,
        row,
        valueStartCol + valueMergeCount - 1
      );

      const valueCell = sheet.getCell(row, valueStartCol);
      valueCell.value = value;
      this.setMeasurementValueCell(valueCell);
    };

    addCardTitle('Pantaloni / Trousers', trousersStyleStartRow, 2, 1);
    addCardTitle('Pantaloni Measurements', trousersMeasureStartRow, 11, 5);

    let styleRow = trousersStyleStartRow + 1;
    let measureRow = trousersMeasureStartRow + 1;

    // MOCK DATA
    const mockTrousersStyle = {
      tuxedo: 'No',
      trouserModel: '1 Pleat Inverted',
      waistbandStyle: 'Western (Jeans)',
      seat: '25',
      outseam: '27',
      inseam: '28',
      cuff: 'Unfinished',
      fly: 'Button Fly',
      cuffStyle: 'Unfinished',
      crotch: '30',
      rise: '31',
      knee: '32',
    };

    const mockTrousersMeasurements = {
      waist: '24',
      seat: '25',
      outseam: '27',
      inseam: '28',
      bottom: '29',
      crotch: '30',
      rise: '31',
      knee: '32',
    };

    // Trousers Style Fields
    addKeyValue(
      'Mod. Pantaloni / Trouser Model',
      mockTrousersStyle.trouserModel,
      styleRow,
      2,
      4,
      2
    );
    addKeyValue(
      'Vita / Waist',
      mockTrousersStyle.waistbandStyle,
      styleRow,
      6,
      8,
      2
    );
    styleRow++;
    addKeyValue('Bacino / Seat', mockTrousersStyle.seat, styleRow, 2, 4, 2);
    addKeyValue(
      'Lung Laterale / Outseam',
      mockTrousersStyle.outseam,
      styleRow,
      6,
      8,
      2
    );
    styleRow++;
    addKeyValue(
      'Lung Interna / Inseam',
      mockTrousersStyle.inseam,
      styleRow,
      2,
      4,
      2
    );
    addKeyValue(
      'Fondo / Cuff Width',
      mockTrousersStyle.cuff,
      styleRow,
      6,
      8,
      2
    );
    styleRow++;
    addKeyValue('Patta / Fly', mockTrousersStyle.fly, styleRow, 2, 4, 2);
    addKeyValue(
      'Risvolti / Cuff',
      mockTrousersStyle.cuffStyle,
      styleRow,
      6,
      8,
      2
    );
    styleRow++;
    addKeyValue(
      'Squarcio / Crotch',
      mockTrousersStyle.crotch,
      styleRow,
      2,
      4,
      2
    );
    addKeyValue('Il Cavallo / Rise', mockTrousersStyle.rise, styleRow, 6, 8, 2);
    styleRow++;
    addKeyValue(
      'Ginocchio Finito / Finished Knee',
      mockTrousersStyle.knee,
      styleRow,
      2,
      4,
      2
    );
    styleRow++;

    // Trousers Measurements
    const trousersMeasurements = [
      { label: 'Vita / Waist', key: 'waist' },
      { label: 'Bacino / Seat', key: 'seat' },
      { label: 'Lung Laterale / Outseam', key: 'outseam' },
      { label: 'Lung Interna / Inseam', key: 'inseam' },
      { label: 'Fondo / Cuff Width', key: 'bottom' },
      { label: 'Squarcio / Crotch', key: 'crotch' },
      { label: 'Il Cavallo / Rise', key: 'rise' },
      { label: 'Ginocchio Finito / Knee', key: 'knee' },
    ];

    trousersMeasurements.forEach((measurement) => {
      const value = mockTrousersMeasurements[measurement.key];
      if (value) {
        addMeasurementKeyValue(measurement.label, value, measureRow, 11, 12, 4);
        measureRow++;
      }
    });

    // Trousers Notes
    const notesRow = Math.max(styleRow, measureRow);
    const notesText =
      '{{ styleNotes }} + {{ measurementNotes }} + {{ tuxList(23) }}';

    sheet.mergeCells(notesRow, 2, notesRow, 15);
    const notesCell = sheet.getCell(notesRow, 2);
    notesCell.value = 'Note / Notes: ' + notesText;
    this.setNotesCell(notesCell);

    return notesRow + 1;
  }

  // ============================================================================
  // VEST SECTION DRAWING
  // ============================================================================

  drawVestSection(sheet, startRow) {
    const vestStyleStartRow = startRow;

    const addCardTitle = (title, row, startCol, mergeCount) => {
      if (mergeCount > 1) {
        sheet.mergeCells(row, startCol, row, startCol + mergeCount - 1);
      }
      const cell = sheet.getCell(row, startCol);
      cell.value = title;
      this.setCardTitleCell(cell);
    };

    const addKeyValue = (
      key,
      value,
      row,
      keyCol,
      valueStartCol,
      valueMergeCount = 2
    ) => {
      if (!value) return;

      const keyCell = sheet.getCell(row, keyCol);
      keyCell.value = key;
      this.setFieldKeyCell(keyCell);

      if (valueMergeCount > 1) {
        sheet.mergeCells(
          row,
          valueStartCol,
          row,
          valueStartCol + valueMergeCount - 1
        );
      }
      const valueCell = sheet.getCell(row, valueStartCol);
      valueCell.value = value;
      this.setFieldValueCell(valueCell);
    };

    addCardTitle('Maglia / Vest', vestStyleStartRow, 2, 1);

    let styleRow = vestStyleStartRow + 1;

    // MOCK DATA
    const mockVestStyle = {
      tuxedo: 'No',
      frontLength: '90 cm',
      backLength: '24 cm',
      closure: '90 cm',
      model: 'XXXX',
      pockets: 'Oblique Con Pattina',
    };

    addKeyValue(
      'Davanti / Front Length',
      mockVestStyle.frontLength,
      styleRow,
      2,
      4,
      2
    );
    styleRow++;
    addKeyValue(
      'Dietro / Back Length',
      mockVestStyle.backLength,
      styleRow,
      2,
      4,
      2
    );
    styleRow++;
    addKeyValue('Chiusura / Closure', mockVestStyle.closure, styleRow, 2, 4, 2);
    styleRow++;
    addKeyValue('Modelo / Model', mockVestStyle.model, styleRow, 2, 4, 2);
    styleRow++;
    addKeyValue('Tasche / Pockets', mockVestStyle.pockets, styleRow, 2, 4, 2);
    styleRow++;

    // Vest Notes
    const notesText =
      '{{ styleNotes }} + {{ measurementNotes }} + {{ tuxList(2) }}';

    sheet.mergeCells(styleRow, 2, styleRow, 15);
    const notesCell = sheet.getCell(styleRow, 2);
    notesCell.value = 'Note / Notes: ' + notesText;
    this.setNotesCell(notesCell);
    styleRow++;

    return styleRow;
  }

  // ============================================================================
  // MAIN PROCESS METHOD
  // ============================================================================

  async process(byteMode = false) {
    if (await this.getToken()) {
      this.secondFabricObj.form.splice(4, 1);
      this.thirdFabricObj.form.splice(4, 1);
      await this.fetchGarmentCards();
      return await this.generateExcel(byteMode);
    }
    return false;
  }

  // ============================================================================
  // REMAINING EXISTING METHODS (Keep from original)
  // ============================================================================

  preventDocScroll() {
    document.documentElement.style.overflow = 'hidden';
  }

  resetDocScroll() {
    document.documentElement.style.overflow = 'scroll';
  }

  arraysEqual(a, b) {
    if (a == null || b == null) return false;
    for (var i = 0; i < a.length; ++i) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  checkValueChanged() {
    return false;
  }

  setStoreNameGlobalAdmin(item) {
    if (item && item.length) {
      const storeId = this.$auth.user['https://api.mtmpro.com/storeId'];
      const store = item.find((el) => el.id === storeId);
      localStorage.setItem('storeName', store.name);
      window.dispatchEvent(
        new CustomEvent('storeName-ls', {
          detail: {
            storage: localStorage.getItem('storeName'),
          },
        })
      );
    }
  }
}

export default CarExcelGenerator;
