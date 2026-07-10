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
  globalErrorShow,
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

  // Excel column-width-units -> pixels (MDW=7 for the template's Calibri 11 default font)
  getColumnPixelWidth(columnCount, colWidthChars = 13.28515625, mdw = 7) {
    const singleColPx = Math.trunc(
      ((256 * colWidthChars + Math.trunc(128 / mdw)) / 256) * mdw
    );
    return singleColPx * columnCount;
  }

  // Measures actual wrapped-line count for text inside a cell of a given pixel
  // width, using canvas text metrics instead of a guessed chars-per-line value.
  // Notes value cells use 16pt Calibri in the template (16pt ~= 21.3px), not
  // the sheet's 11pt default — confirmed via the template's cellXfs/fonts.xml.
  measureWrappedLines(text, pixelWidth, font = '21.3px Calibri') {
    if (!text) return 1;
    if (!this._measureCtx) {
      this._measureCtx = document.createElement('canvas').getContext('2d');
    }
    this._measureCtx.font = font;
    const usableWidth = Math.max(20, pixelWidth - 10); // ~cell padding
    let totalLines = 0;
    text.split('\n').forEach((paragraph) => {
      if (!paragraph) {
        totalLines += 1;
        return;
      }
      const words = paragraph.split(' ');
      let line = '';
      let linesForParagraph = 1;
      words.forEach((word) => {
        const candidate = line ? `${line} ${word}` : word;
        if (
          this._measureCtx.measureText(candidate).width > usableWidth &&
          line
        ) {
          linesForParagraph += 1;
          line = word;
        } else {
          line = candidate;
        }
      });
      totalLines += linesForParagraph;
    });
    return Math.max(1, totalLines);
  }

  // textFields: array of { text, pixelWidth } — one entry per column group
  // sharing the row (e.g. Style Notes and Measurement Notes side by side).
  calcNotesTotalHeight(textFields) {
    const pointsPerLine = 22; // scaled from Excel's 15pt/11pt default ratio to the cells' actual 16pt font
    const minHeight = 45;
    const maxLines = textFields.reduce((max, { text, pixelWidth }) => {
      if (!text) return max;
      return Math.max(max, this.measureWrappedLines(text, pixelWidth));
    }, 3);
    return Math.max(minHeight, maxLines * pointsPerLine);
  }

  // Grows only the last row of a merged notes block (e.g. rows 60-63) so
  // preceding rows keep their fixed height and any unrelated fields sharing
  // those rows in other columns (e.g. Watch Pocket/Suspender) stay aligned.
  expandLastRowOfNotesBlock(sheet, firstRow, lastRow, textFields) {
    const defaultHeight = sheet.properties?.defaultRowHeight || 15;
    let precedingHeight = 0;
    for (let r = firstRow; r < lastRow; r++) {
      precedingHeight += sheet.getRow(r).height || defaultHeight;
    }
    const lastRowObj = sheet.getRow(lastRow);
    const originalLastRowHeight = lastRowObj.height || defaultHeight;
    const totalDesired = this.calcNotesTotalHeight(textFields);
    lastRowObj.height = Math.max(
      originalLastRowHeight,
      totalDesired - precedingHeight
    );
    lastRowObj.commit();
  }

  // Utility to strip HTML tags and get plain text with proper formatting
  stripHtml(html) {
    if (!html || typeof html !== 'string') return '';
    // Use DOMParser for safe HTML parsing
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const body = doc.body;

    // Function to recursively process nodes
    function processNode(node) {
      let result = '';

      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent.trim();
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const tagName = node.tagName.toLowerCase();

        switch (tagName) {
          case 'p':
            return processChildren(node) + '\n\n';
          case 'br':
            return '\n';
          case 'ol':
            let olResult = '';
            let counter = 1;
            for (let child of node.children) {
              if (child.tagName && child.tagName.toLowerCase() === 'li') {
                olResult += `${counter}. ${processChildren(child)}\n`;
                counter++;
              }
            }
            return olResult + '\n';
          case 'ul':
            let ulResult = '';
            for (let child of node.children) {
              if (child.tagName && child.tagName.toLowerCase() === 'li') {
                ulResult += `- ${processChildren(child)}\n`;
              }
            }
            return ulResult + '\n';
          case 'li':
            return processChildren(node) + '\n';
          case 'strong':
          case 'b':
            return processChildren(node); // Keep text as is
          case 'em':
          case 'i':
            return processChildren(node); // Keep text as is
          default:
            return processChildren(node);
        }
      }

      return result;
    }

    function processChildren(node) {
      let result = '';
      for (let child of node.childNodes) {
        result += processNode(child);
      }
      return result;
    }

    let text = processChildren(body).trim();
    // Clean up multiple newlines
    text = text.replace(/\n{3,}/g, '\n\n');
    return text;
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
    console.log('[ExcelCar] fetchGarmentCards completed:', {
      garment: vm.garment,
      customer: vm.customer,
      store: vm.store,
      lockedData: vm.lockedData,
      manufacturerData: vm.manufacturerData,
    });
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
      globalErrorShow(vm, error);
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
    console.log(
      `[ExcelCar] getLockedValue called with fieldName: ${fieldName}, lockedData:`,
      this.lockedData
    );
    const field = this.lockedData?.find(
      (f) => f.name?.toLowerCase() == fieldName.toLowerCase()
    );
    return field || null;
  }

  getStyleValue(fieldName, garmentType, isWriteInContent = false) {
    const field = this.lockedData?.find(
      (f) =>
        f.type == 'DESIGN_OPTION' &&
        f.name?.toLowerCase().includes(fieldName.toLowerCase()) &&
        f.parentGarmentType?.name?.toLowerCase() == garmentType.toLowerCase()
    );
    if (field) {
      if (field.inputType == 'SINGLE_SELECT') {
        if (isWriteInContent) {
          console.log(
            'FieldName: ',
            fieldName,
            'Field Value: ',
            field.value,
            'WriteInContent: ',
            field.writeInContent,
            'FieldId: ',
            field.id,
            'GarmentType: ',
            garmentType
          );
          return field.value.split('->')[1] || field.writeInContent || '';
        }
      }
      console.log(
        'FieldName: ',
        fieldName,
        'Field Value: ',
        field.value,
        'WriteInContent: ',
        field.writeInContent,
        'FieldId: ',
        field.id,
        'GarmentType: ',
        garmentType
      );
      return field.value.split('->')[0] || '';
    }
    return '';
  }

  getStyleValueWithID(fieldId, garmentType, isWriteInContent = false) {
    const matchCondition = (f) =>
      f.type == 'DESIGN_OPTION' &&
      f.parentGarmentType?.name?.toLowerCase() == garmentType.toLowerCase();
    const field =
      this.lockedData?.find((f) => matchCondition(f) && f.fieldId == fieldId) ??
      this.lockedData?.find((f) => matchCondition(f) && f.id == fieldId);
    if (field) {
      if (field.inputType == 'SINGLE_SELECT') {
        if (isWriteInContent) {
          return field.value.split('->')[1] || field.writeInContent || '';
        }
      }
      return field.value.split('->')[0] || '';
    }
    return '';
  }

  getMeasurementValue(fieldName, garmentType) {
    let field = null;
    if (garmentType) {
      field = this.lockedData?.find(
        (f) =>
          f.type === 'MEASUREMENT' &&
          f.name?.toLowerCase().includes(fieldName.toLowerCase()) &&
          f.parentGarmentType?.name?.toLowerCase() == garmentType.toLowerCase()
      );
    } else {
      field = this.lockedData?.find(
        (f) =>
          f.type === 'MEASUREMENT' &&
          f.name?.toLowerCase().includes(fieldName.toLowerCase())
      );
    }
    if (field) {
      console.log(
        'Measurement: FieldName: ',
        fieldName,
        'Field Value: ',
        field.value,
        'FieldId: ',
        field.id,
        'GarmentType: ',
        garmentType
      );
      return field.value || '';
    }
    return '';
  }

  getMeasurementValueWithID(fieldId, garmentType) {
    let field = null;
    if (garmentType) {
      const matchCondition = (f) =>
        f.type === 'MEASUREMENT' &&
        f.parentGarmentType?.name?.toLowerCase() == garmentType.toLowerCase();
      field =
        this.lockedData?.find(
          (f) => matchCondition(f) && f.fieldId == fieldId
        ) ?? this.lockedData?.find((f) => matchCondition(f) && f.id == fieldId);
    } else {
      field =
        this.lockedData?.find(
          (f) => f.type === 'MEASUREMENT' && f.fieldId == fieldId
        ) ??
        this.lockedData?.find(
          (f) => f.type === 'MEASUREMENT' && f.id == fieldId
        );
    }
    if (field) {
      return field.value || '';
    }
    return '';
  }

  mapGarmentFlags() {
    const garmentType =
      this.garment?.form?.garmentType?.name?.toLowerCase() || '';
    const compositeType =
      this.garment?.form?.compositeGarmentType?.garmentTypeData || [];

    return {
      HasJacket:
        garmentType.includes('jacket') ||
        garmentType.includes('blazer') ||
        (garmentType.includes('suit') && !compositeType.length) ||
        compositeType.some((t) => t.name?.toLowerCase().includes('jacket')),
      HasTrousers:
        garmentType.includes('trouser') ||
        garmentType.includes('pant') ||
        (garmentType.includes('suit') && !compositeType.length) ||
        compositeType.some((t) => t.name?.toLowerCase().includes('trouser')),
      HasVest:
        garmentType.includes('vest') ||
        garmentType.includes('waistcoat') ||
        (garmentType.includes('suit') && !compositeType.length) ||
        compositeType.some((t) => t.name?.toLowerCase().includes('vest')),
    };
  }

  unmergeMergedCellsInRanges(sheet, ranges = []) {
    if (!sheet || !sheet._merges) return;

    let mergeRanges = [];
    if (sheet._merges instanceof Map) {
      mergeRanges = Array.from(sheet._merges.keys());
    } else if (typeof sheet._merges === 'object') {
      mergeRanges = Object.keys(sheet._merges);
    }

    mergeRanges.forEach((mergeRange) => {
      if (!mergeRange) return;

      const [startCell, endCell] = mergeRange.split(':');
      const startRow = parseInt(startCell.match(/\d+/)?.[0], 10);
      const endRow = endCell
        ? parseInt(endCell.match(/\d+/)?.[0], 10)
        : startRow;

      const shouldUnmerge = ranges.some(
        (range) => range.startRow <= endRow && range.endRow >= startRow
      );

      if (shouldUnmerge) {
        sheet.unMergeCells(mergeRange);
      }
    });
  }

  clearCellsInRange(sheet, startRow, endRow) {
    const columnCount = sheet.columnCount || 0;
    for (let rowIndex = startRow; rowIndex <= endRow; rowIndex++) {
      const row = sheet.getRow(rowIndex);
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        cell.value = null;
        cell.style = {};
        cell.font = undefined;
        cell.fill = undefined;
        cell.border = undefined;
        cell.alignment = undefined;
        cell.numFmt = undefined;
      });
      // Also clear any empty indexes that might be outside row.eachCell scope
      for (let colIndex = 1; colIndex <= columnCount; colIndex++) {
        const cell = row.getCell(colIndex);
        if (!cell.value && !cell.style) continue;
        cell.value = null;
        cell.style = {};
        cell.font = undefined;
        cell.fill = undefined;
        cell.border = undefined;
        cell.alignment = undefined;
        cell.numFmt = undefined;
      }
    }
  }

  // ============================================================================
  // EXCEL GENERATION (STAGE 2 - Fixed to match Final v0)
  // ============================================================================

  async generateExcel(byteMode = false) {
    try {
      console.log('[ExcelCar] Starting Excel generation, byteMode:', byteMode);
      const templateUrl = '/template/CarReportSample.xlsx';
      const response = await fetch(templateUrl);
      if (!response.ok) {
        throw new Error(
          `Could not load template: ${response.status} ${response.statusText}`
        );
      }

      const arrayBuffer = await response.arrayBuffer();
      console.log('[ExcelCar] Template loaded, size:', arrayBuffer.byteLength);
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      console.log('[ExcelCar] Workbook loaded from template');

      const data = this.createGarmentDataObject();
      this.modifyExcelContent(workbook, data);

      const buffer = await workbook.xlsx.writeBuffer();
      console.log('[ExcelCar] Excel buffer written, size:', buffer.byteLength);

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
        console.log('[ExcelCar] Returning compressed data for byteMode');
        return { fileName: fileName, content: base64Compressed };
      } else {
        saveAs(new Blob([buffer]), fileName);
        console.log('[ExcelCar] Excel file downloaded as:', fileName);
      }

      console.log('[ExcelCar] Excel generation completed successfully');
      return true;
    } catch (error) {
      console.error('[ExcelCar] Error generating Excel report:', error);
      return false;
    }
  }

  createGarmentDataObject() {
    const flags = this.mapGarmentFlags();
    console.log('[ExcelCar] Garment flags:', flags);

    const tryonSizeRaw = this.lockedData?.filter(
      (f) => f.id == 328276 || f.fieldId == 328276
    );
    console.log(
      '[ExcelCar] Try-On Size raw field lookup (id/fieldId 328276):',
      tryonSizeRaw
    );
    console.log(
      '[ExcelCar] Try-On Size resolved value:',
      this.getMeasurementValueWithID(328276, 'Jacket')
    );

    return {
      OrderInformation: {
        AccountName: this.store?.name || '',
        ShipTo: this.storeLocationName,
        Created: this.formatDisplayDate(this.garment?.createdDate),
        CustomerName: `${this.customer?.firstName || ''} ${
          this.customer?.lastName || ''
        }`.trim(),
        SalesRep: this.garment?.order?.storeUserFirstName || '',
        OrderNumber: this.garment?.garmentNumber || '',
        PrevOrderNumber: this.garment?.previousOrderNumber || '',
        Priority: this.garment?.priority || 'Standard',
        RetailerNeedBy: this.formatDisplayDate(this.garment?.retNeedByDate),
      },
      Fabric1Information: this.garment.isAllowFabric
        ? {
            Supplier: this.garment?.fabric_source || '',
            Number: this.garment?.fabric_number || '',
            Description: this.garment?.fabric_description || '',
            Length: this.garment?.fabric_length || '',
          }
        : null,
      JacketInformation: flags.HasJacket
        ? {
            TryonSize: this.getMeasurementValueWithID(328276, 'Jacket'),
            Tuxedo: this.getStyleValueWithID(328215, 'Jacket') || 'No',
            LapelWriteInContent: this.getStyleValueWithID(
              328168,
              'Jacket',
              true
            ),
            Lapel: this.getStyleValueWithID(328168, 'Jacket'),
            LapelWidth: this.getStyleValueWithID(328169, 'Jacket', true),
            Cran: this.getStyleValueWithID(328170, 'Jacket'),
            StyleWriteInContent: this.getStyleValueWithID(
              328172,
              'Jacket',
              true
            ),
            Style: this.getStyleValueWithID(328172, 'Jacket', false),
            SleeveStyleWriteInContent: this.getStyleValueWithID(
              328173,
              'Jacket',
              true
            ),
            SleeveStyle: this.getStyleValueWithID(328173, 'Jacket', false),
            VentWriteInContent: this.getStyleValueWithID(
              328175,
              'Jacket',
              true
            ),
            Vent: this.getStyleValueWithID(328175, 'Jacket', false),
            LowerPocketsWriteInContent: this.getStyleValueWithID(
              328176,
              'Jacket',
              true
            ),
            LowerPockets: this.getStyleValueWithID(328176, 'Jacket', false),
            Lining: this.getStyleValueWithID(328178, 'Jacket'),
            LiningWriteInContent: this.getStyleValueWithID(
              328178,
              'Jacket',
              true
            ),
            ButtonWriteInContent: this.getStyleValueWithID(
              328217,
              'Jacket',
              true
            ),
            Button: this.getStyleValueWithID(328217, 'Jacket', false),
            ButtonHolesWriteInContent: this.getStyleValueWithID(
              328180,
              'Jacket',
              true
            ),
            ButtonHoles: this.getStyleValueWithID(328180, 'Jacket', false),
            Chest: this.getMeasurementValueWithID(328277, 'Jacket'),
            Stomach: this.getMeasurementValueWithID(328278, 'Jacket'),
            Waist: this.getMeasurementValueWithID(328279, 'Jacket'),
            HalfBack: this.getMeasurementValueWithID(328280, 'Jacket'),
            CoatLength: this.getMeasurementValueWithID(328281, 'Jacket'),
            Shoulder: this.getMeasurementValueWithID(328282, 'Jacket'),
            SleeveLengthRight: this.getMeasurementValueWithID(328283, 'Jacket'),
            SleeveLengthLeft: this.getMeasurementValueWithID(328284, 'Jacket'),
            SleeveBottom: this.getMeasurementValueWithID(328285, 'Jacket'),
            Label: this.getStyleValueWithID(328191, 'Jacket') || 'J.Mueser',
            Monogram: this.getStyleValueWithID(340513, 'Jacket'),
            Closure: this.getMeasurementValueWithID(340541, 'Jacket'),
            LiningStyleWriteInContent: this.getStyleValueWithID(
              328192,
              'Jacket',
              true
            ),
            PocketsWriteInContent: this.getStyleValueWithID(
              328193,
              'Jacket',
              true
            ),
            Pockets: this.getStyleValueWithID(328193, 'Jacket', false),
            ButtonStance: this.getStyleValueWithID(328195, 'Jacket', false),
            NewModelTransitionWriteInContent: this.getStyleValueWithID(
              328196,
              'Jacket',
              true
            ),
            NewModelTransition: this.getStyleValueWithID(
              328196,
              'Jacket',
              false
            ),
            GarmentType: this.getStyleValueWithID(328196, 'Jacket', false),
            ShoulderSlopeRight: this.getMeasurementValueWithID(328287, null),
            ShoulderSlopeLeft: this.getMeasurementValueWithID(328064, null),
            FinishedChest: this.getMeasurementValueWithID(368836, 'Jacket'),
            JacketSeat: this.getMeasurementValueWithID(368837, 'Jacket'),
            Bicep: this.getMeasurementValueWithID(368838, 'Jacket'),
            PointToPoint: this.getMeasurementValueWithID(368876, 'Jacket'),
            JacketStyleNote: this.stripHtml(
              this.getStyleValueWithID(328199, 'Jacket', false)
            ),
            JacketMeasurementNotes: this.stripHtml(
              this.getMeasurementValueWithID(312399, 'Jacket')
            ),
          }
        : null,
      TrousersInformation: flags.HasTrousers
        ? {
            Tuxedo: this.getStyleValueWithID(340551, 'Trousers', false) || 'No',
            TrouserModelWriteInContent: this.getStyleValueWithID(
              328202,
              'Trousers',
              true
            ),
            TrouserModel: this.getStyleValueWithID(328202, 'Trousers', false),
            Waist: this.getMeasurementValueWithID(328127, 'Trousers'),
            Seat: this.getMeasurementValueWithID(328120, 'Trousers'),
            SeatFinished: this.getMeasurementValueWithID(330901, 'Trousers'),
            Outseam: this.getMeasurementValueWithID(328162, 'Trousers'),
            Inseam: this.getMeasurementValueWithID(328166, 'Trousers'),
            Bottom: this.getMeasurementValueWithID(328137, 'Trousers'),
            Fly: this.getStyleValueWithID(328203, 'Trousers', false),
            CuffWriteInContent: this.getStyleValueWithID(
              328204,
              'Trousers',
              true
            ),
            Crotch: this.getMeasurementValueWithID(328163, 'Trousers'),
            Rise: this.getMeasurementValueWithID(328164, 'Trousers'),
            Knee: this.getMeasurementValueWithID(328125, 'Trousers'),
            FrontPocketsWriteInContent: this.getStyleValueWithID(
              352312,
              'Trousers',
              true
            ),
            FrontPockets: this.getStyleValueWithID(352312, 'Trousers', false),
            BackRightPocket: this.getStyleValueWithID(
              347110,
              'Trousers',
              false
            ),
            BackLeftPocket: this.getStyleValueWithID(328207, 'Trousers', false),
            LiningWriteInContent: this.getStyleValueWithID(
              328210,
              'Trousers',
              true
            ),
            Lining: this.getStyleValueWithID(328210, 'Trousers', false),
            BeltWriteInContent: this.getStyleValueWithID(
              328211,
              'Trousers',
              true
            ),
            Belt: this.getStyleValueWithID(328211, 'Trousers', false),
            FrontClosureWriteInContent: this.getStyleValueWithID(
              328206,
              'Trousers',
              true
            ),
            FrontClosure: this.getStyleValueWithID(328206, 'Trousers', false),
            WatchPocketWriteInContent: this.getStyleValueWithID(
              328209,
              'Trousers',
              true
            ),
            WatchPocket: this.getStyleValueWithID(328209, 'Trousers', false),
            SuspenderButtons: this.getStyleValueWithID(
              328212,
              'Trousers',
              false
            ),
            PantStyleNotes: this.stripHtml(
              this.getStyleValueWithID(328214, 'Trousers', false)
            ),
            PantMeasurementNotes: this.stripHtml(
              this.getMeasurementValueWithID(328140, 'Trousers')
            ),
          }
        : null,
      Vest: flags.HasVest
        ? {
            Tuxedo: this.getStyleValueWithID(328088, 'Vest') || 'No',
            FrontLength: this.getMeasurementValueWithID(328107, 'Vest'),
            BackLength: this.getMeasurementValueWithID(328080, 'Vest'),
            VestWaist: this.getMeasurementValueWithID(328118, 'Vest'),
            ModelWriteInContent: this.getStyleValueWithID(328085, 'Vest', true),
            Model: this.getStyleValueWithID(328085, 'Vest', false),
            VestButtonWriteInContent: this.getStyleValueWithID(
              328086,
              'Vest',
              true
            ),
            VestButton: this.getStyleValueWithID(328086, 'Vest', false),
            OpeningTypeWriteInContent: this.getStyleValueWithID(
              346969,
              'Vest',
              true
            ),
            OpeningType: this.getStyleValueWithID(346969, 'Vest', false),
            UpperPocketsWriteInContent: this.getStyleValueWithID(
              346968,
              'Vest',
              true
            ),
            UpperPockets: this.getStyleValueWithID(346968, 'Vest', false),
            LowerPocketsWriteInContent: this.getStyleValueWithID(
              328089,
              'Vest',
              true
            ),
            LowerPockets: this.getStyleValueWithID(328089, 'Vest', false),
            VestLapel: this.getStyleValueWithID(374314, 'Vest', true),
            VestStyleNotes: this.stripHtml(
              this.getStyleValueWithID(328096, 'Vest', false)
            ),
            VestMeasurementNotes: this.stripHtml(
              this.getMeasurementValueWithID(328092, 'Vest')
            ),
          }
        : null,
    };
    console.log('[ExcelCar] Created garment data object:', data);
    return data;
  }

  modifyExcelContent(workbook, data) {
    const sheet = workbook.getWorksheet(1);
    console.log('[ExcelCar] Modifying Excel content with data:', data);

    // Build replacements map
    const replacements = {
      // OrderInformation
      AccountName: data.OrderInformation?.AccountName || '',
      ShipTo: data.OrderInformation?.ShipTo || '',
      Created: data.OrderInformation?.Created || '',
      CustomerName: data.OrderInformation?.CustomerName || '',
      SalesRep: data.OrderInformation?.SalesRep || '',
      OrderNumber: data.OrderInformation?.OrderNumber || '',
      PrevOrderNumber: data.OrderInformation?.PrevOrderNumber || '',
      Priority: data.OrderInformation?.Priority || '',
      RetailerNeedBy: data.OrderInformation?.RetailerNeedBy || '',

      // Fabric1Information
      Supplier: data.Fabric1Information?.Supplier || '',
      Number: data.Fabric1Information?.Number || '',
      Description: data.Fabric1Information?.Description || '',
      Length: data.Fabric1Information?.Length || '',

      // JacketInformation
      TryonSize: data.JacketInformation?.TryonSize || '',
      JacketTuxedo: data.JacketInformation?.Tuxedo || '',
      JacketFabric:
        (data.Fabric1Information?.Supplier || '') +
        ' ' +
        (data.Fabric1Information?.Number || ''),
      LapelWriteInContent: data.JacketInformation?.LapelWriteInContent || '',
      Lapel: data.JacketInformation?.Lapel || '',
      LapelWidth: data.JacketInformation?.LapelWidth || '',
      Cran: data.JacketInformation?.Cran || '',
      StyleWriteInContent: data.JacketInformation?.StyleWriteInContent || '',
      Style: data.JacketInformation?.Style || '',
      SleeveStyleWriteInContent:
        data.JacketInformation?.SleeveStyleWriteInContent || '',
      SleeveStyle: data.JacketInformation?.SleeveStyle || '',
      VentWriteInContent: data.JacketInformation?.VentWriteInContent || '',
      Vent: data.JacketInformation?.Vent || '',
      LowerPocketsWriteInContent:
        data.JacketInformation?.LowerPocketsWriteInContent || '',
      LowerPockets: data.JacketInformation?.LowerPockets || '',
      JacketLining: data.JacketInformation?.Lining || '',
      JacketLiningWriteInContent:
        data.JacketInformation?.LiningWriteInContent || '',
      ButtonWriteInContent: data.JacketInformation?.ButtonWriteInContent || '',
      Button: data.JacketInformation?.Button || '',
      ButtonHolesWriteInContent:
        data.JacketInformation?.ButtonHolesWriteInContent || '',
      ButtonHoles: data.JacketInformation?.ButtonHoles || '',
      Chest: data.JacketInformation?.Chest || '',
      Stomach: data.JacketInformation?.Stomach || '',
      JacketWaist: data.JacketInformation?.Waist || '',
      HalfBack: data.JacketInformation?.HalfBack || '',
      CoatLength: data.JacketInformation?.CoatLength || '',
      Shoulder: data.JacketInformation?.Shoulder || '',
      SleeveLengthRight: data.JacketInformation?.SleeveLengthRight || '',
      SleeveLengthLeft: data.JacketInformation?.SleeveLengthLeft || '',
      SleeveBottom: data.JacketInformation?.SleeveBottom || '',
      JacketLabel: data.JacketInformation?.Label || '',
      Monogram: data.JacketInformation?.Monogram || '',
      Closure: data.JacketInformation?.Closure || '',
      LiningStyleWriteInContent:
        data.JacketInformation?.LiningStyleWriteInContent || '',
      PocketsWriteInContent:
        data.JacketInformation?.PocketsWriteInContent || '',
      Pockets: data.JacketInformation?.Pockets || '',
      ButtonStance: data.JacketInformation?.ButtonStance || '',
      GarmentType: data.JacketInformation?.GarmentType || '',
      ShoulderSlopeRight: data.JacketInformation?.ShoulderSlopeRight || '',
      ShoulderSlopeLeft: data.JacketInformation?.ShoulderSlopeLeft || '',
      FinishedChest: data.JacketInformation?.FinishedChest || '',
      JacketSeat: data.JacketInformation?.JacketSeat || '',
      Bicep: data.JacketInformation?.Bicep || '',
      'Point to Point': data.JacketInformation?.PointToPoint || '',
      JacketStyleNote: data.JacketInformation?.JacketStyleNote || '',
      JacketMeasurementNotes:
        data.JacketInformation?.JacketMeasurementNotes || '',
      NewModelTransitionWriteInContent:
        data.JacketInformation?.NewModelTransitionWriteInContent || '',
      NewModelTransition: data.JacketInformation?.NewModelTransition || '',
      // TrousersInformation
      TrousersTuxedo: data.TrousersInformation?.Tuxedo || '',
      TrouserModelWriteInContent:
        data.TrousersInformation?.TrouserModelWriteInContent || '',
      TrouserModel: data.TrousersInformation?.TrouserModel || '',
      TrousersWaist: data.TrousersInformation?.Waist || '',
      Seat: data.TrousersInformation?.Seat || '',
      SeatFinished: data.TrousersInformation?.SeatFinished || '',
      Outseam: data.TrousersInformation?.Outseam || '',
      Inseam: data.TrousersInformation?.Inseam || '',
      Bottom: data.TrousersInformation?.Bottom || '',
      Fly: data.TrousersInformation?.Fly || '',
      CuffWriteInContent: data.TrousersInformation?.CuffWriteInContent || '',
      Cuff: data.TrousersInformation?.Cuff || '',
      Crotch: data.TrousersInformation?.Crotch || '',
      Rise: data.TrousersInformation?.Rise || '',
      Knee: data.TrousersInformation?.Knee || '',
      FrontPocketsWriteInContent:
        data.TrousersInformation?.FrontPocketsWriteInContent || '',
      FrontPockets: data.TrousersInformation?.FrontPockets || '',
      BackRightPocket: data.TrousersInformation?.BackRightPocket || '',
      BackLeftPocket: data.TrousersInformation?.BackLeftPocket || '',
      LiningWriteInContent:
        data.TrousersInformation?.LiningWriteInContent || '',
      TrousersLining: data.TrousersInformation?.Lining || '',
      BeltWriteInContent: data.TrousersInformation?.BeltWriteInContent || '',
      Belt: data.TrousersInformation?.Belt || '',
      FrontClosureWriteInContent:
        data.TrousersInformation?.FrontClosureWriteInContent || '',
      FrontClosure: data.TrousersInformation?.FrontClosure || '',
      WatchPocketWriteInContent:
        data.TrousersInformation?.WatchPocketWriteInContent || '',
      WatchPocket: data.TrousersInformation?.WatchPocket || '',
      SuspenderButtons: data.TrousersInformation?.SuspenderButtons || '',
      PantStyleNotes: data.TrousersInformation?.PantStyleNotes || '',
      PantMeasurementNotes:
        data.TrousersInformation?.PantMeasurementNotes || '',

      // Vest
      VestTuxedo: data.Vest?.Tuxedo || '',
      FrontLength: data.Vest?.FrontLength || '',
      BackLength: data.Vest?.BackLength || '',
      VestWaist: data.Vest?.VestWaist || '',
      ModelWriteInContent: data.Vest?.ModelWriteInContent || '',
      VestModel: data.Vest?.Model || '',
      VestLowerPocketsWriteInContent:
        data.Vest?.LowerPocketsWriteInContent || '',
      VestLowerPockets: data.Vest?.LowerPockets || '',
      VestStyleNotes: data.Vest?.VestStyleNotes || '',
      VestMeasurementNotes: data.Vest?.VestMeasurementNotes || '',

      VestButtonWriteInContent: data.Vest?.VestButtonWriteInContent || '',
      VestButton: data.Vest?.VestButton || '',
      OpeningTypeWriteInContent: data.Vest?.OpeningTypeWriteInContent || '',
      OpeningType: data.Vest?.OpeningType || '',
      UpperPocketsWriteInContent: data.Vest?.UpperPocketsWriteInContent || '',
      UpperPockets: data.Vest?.UpperPockets || '',
      VestLapel: data.Vest?.VestLapel || '',
    };

    console.log('[ExcelCar] Built replacements map with sample values:', {
      AccountName: replacements.AccountName,
      ShipTo: replacements.ShipTo,
      TryonSize: replacements.TryonSize,
      Chest: replacements.Chest,
    });

    // Set basted fitting (H7 has static text in template; override dynamically)
    sheet.getCell('H7').value = this.garment.isTryonFitting ? 'Required' : 'No';

    // Replace placeholders in all cells ([\w ]+ supports "Point to Point"-style keys)
    sheet.eachRow((row) => {
      row.eachCell((cell) => {
        if (typeof cell.value === 'string') {
          let text = cell.value;
          text = text.replace(/\{\{([\w ]+)\}\}/g, (match, key) => {
            return replacements[key] !== undefined ? replacements[key] : match;
          });
          cell.value = text;
        }
      });
    });

    // Apply text wrapping to notes cells
    const notesFields = [
      'JacketStyleNote',
      'JacketMeasurementNotes',
      'PantStyleNotes',
      'PantMeasurementNotes',
      'VestStyleNotes',
      'VestMeasurementNotes',
    ];

    sheet.eachRow((row) => {
      row.eachCell((cell) => {
        if (typeof cell.value === 'string') {
          // Check if this cell contains a notes value
          for (const field of notesFields) {
            if (
              replacements[field] &&
              cell.value.includes(replacements[field])
            ) {
              cell.alignment = {
                vertical: 'top',
                horizontal: 'left',
                wrapText: true,
              };
              break; // Apply to first matching field
            }
          }
        }
      });
    });

    // Pant Notes (J60:O63/P60:U63) and Vest Notes (J80:U83/B80:I83) are merged
    // across 4 rows. Rows 60-62 also host the Watch Pocket/Suspender fields in
    // other columns, so only the LAST row of each block is grown for overflow
    // text — that keeps everything above it (and those unrelated fields) fixed.
    const styleNotesWidth = this.getColumnPixelWidth(8); // B:I
    const measurementNotesWidth = this.getColumnPixelWidth(12); // J:U
    const pantNotesWidth = this.getColumnPixelWidth(6); // J:O or P:U

    if (data.JacketInformation) {
      const jacketNotesRow = sheet.getRow(38);
      const desired = this.calcNotesTotalHeight([
        { text: replacements.JacketStyleNote, pixelWidth: styleNotesWidth },
        {
          text: replacements.JacketMeasurementNotes,
          pixelWidth: measurementNotesWidth,
        },
      ]);
      jacketNotesRow.height = Math.max(jacketNotesRow.height || 93, desired);
      jacketNotesRow.commit();
    }
    if (data.TrousersInformation) {
      this.expandLastRowOfNotesBlock(sheet, 60, 63, [
        { text: replacements.PantStyleNotes, pixelWidth: pantNotesWidth },
        {
          text: replacements.PantMeasurementNotes,
          pixelWidth: pantNotesWidth,
        },
      ]);
    }
    if (data.Vest) {
      this.expandLastRowOfNotesBlock(sheet, 80, 83, [
        { text: replacements.VestStyleNotes, pixelWidth: styleNotesWidth },
        {
          text: replacements.VestMeasurementNotes,
          pixelWidth: measurementNotesWidth,
        },
      ]);
    }

    // Remove sections for non-existent garment types (bottom-to-top to keep row numbers stable)
    if (!data.Vest) {
      this.clearCellsInRange(sheet, 65, 83);
      sheet.spliceRows(65, 19); // Vest section: rows 65-83
    }
    if (!data.TrousersInformation) {
      this.clearCellsInRange(sheet, 40, 64);
      sheet.spliceRows(40, 25); // Trousers section: rows 40-64
    }
    if (!data.JacketInformation) {
      this.clearCellsInRange(sheet, 9, 39);
      sheet.spliceRows(9, 31); // Jacket section: rows 9-39
    }

    console.log('[ExcelCar] Finished modifying Excel content');
    return workbook;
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
