import store from '@/store';
import { DATE_FORMATS } from './constant';

const SEP_HEIGHT = '&&-HEIGHT-&&';
const SEP_WEIGHT = '&&-WEIGHT-&&';
const Carriers = ['DHL', 'FedEx', 'UPS', 'SF Express'];

const getOptions = (manu) => {
  let options = [];

  try {
    options = JSON.parse(manu.tryonFittingOption) || [];
  } catch (e) {
    console.log('error while parsing tryon fitting options');
  }

  return options;
};

const isGarmentShowBasted = (garment) => {
  const form = garment.form;
  const manufacturer = form.manufacturer;
  const options = getOptions(manufacturer);
  if (!manufacturer.hasManagedForms) {
    return form.isShowBasted;
  }
  const gId = form.garmentType ? form.garmentType.id : null;
  const cId = form.compositeGarmentType ? form.compositeGarmentType.id : null;

  if (options.length === 0) {
    return form.isShowBasted;
  }
  for (const option of options) {
    if (option.gId && option.gId === gId) {
      if (option.op === 3) {
        return false;
      } else {
        return option.op === 2 || form.isShowBasted;
      }
    } else if (option.cId && option.cId === cId) {
      if (option.op === 3) {
        return false;
      } else {
        return option.op === 2 || form.isShowBasted;
      }
    }
  }
  return false;
};

const isGarmentNotShowBasted = (garment) => {
  const form = garment.form;
  const manufacturer = form.manufacturer;
  const options = getOptions(manufacturer);
  if (!manufacturer.hasManagedForms) {
    return !form.isShowBasted;
  }
  const gId = form.garmentType ? form.garmentType.id : null;
  const cId = form.compositeGarmentType ? form.compositeGarmentType.id : null;

  for (const option of options) {
    if (option.gId && option.gId === gId) {
      if (option.op === 2) {
        return false;
      } else {
        return option.op === 3 || !form.isShowBasted;
      }
    } else if (option.cId && option.cId === cId) {
      if (option.op === 2) {
        return false;
      } else {
        return option.op === 3 || !form.isShowBasted;
      }
    }
  }
  return false;
};

const clearWriteInCache = () => {
  localStorage.removeItem('writeInContentCache');
};

const getWriteInCache = (optionId) => {
  const cache = localStorage.getItem('writeInContentCache');
  let obj = null;

  try {
    obj = JSON.parse(cache) || {};
  } catch (error) {
    console.log('getWriteInCache: JSON parse error', error);
  }
  return obj[optionId] || '';
};

const setWriteInCache = (optionId, writeInContent) => {
  const cache = localStorage.getItem('writeInContentCache');
  let obj = null;

  try {
    obj = JSON.parse(cache) || {};
  } catch (error) {
    console.log('setWriteInCache: JSON parse error', error);
  }
  obj[optionId] = writeInContent;
  localStorage.setItem('writeInContentCache', JSON.stringify(obj));
};

const parseWriteInContentForMultiSelect = (item, gtfsel) => {
  let wrData = [];
  try {
    wrData = JSON.parse(gtfsel.writeInContent) || [];
  } catch (error) {
    console.log(error);
  }

  for (const op of item.options) {
    const data = wrData.find((el) => el.oId === op.id);
    if (data) {
      op.writeInContent = data.writeInContent;
    }
  }
};

const compareArray = (arr1, arr2) => {
  if (arr1.length !== arr2.length) {
    return false;
  }

  const sortedArr1 = arr1.slice().sort();
  const sortedArr2 = arr2.slice().sort();

  for (let i = 0; i < sortedArr1.length; i++) {
    if (sortedArr1[i] !== sortedArr2[i]) {
      return false;
    }
  }

  return true;
};

const isHeightEmpty = (v) => {
  if (!v || v === '0') {
    return true;
  }
  const data = v.split(SEP_HEIGHT)[1];
  return !data || +data === 0;
};

const isWeightEmpty = (v) => {
  if (!v || v === '0') {
    return true;
  }
  const data = v.split(SEP_WEIGHT)[1];
  return !data || +data === 0;
};

const isNotNullish = function (v) {
  return v !== null && v !== undefined;
};
const isNullish = function (v) {
  return v === null || v === undefined;
};

const isNonSelected = function (v) {
  return v === null || v === undefined || v === -1 || v === '';
};

const filterSectionFields = function (arr, isMeasurement = false) {
  return arr.filter((el, index) => {
    if (el.inputType !== 'SECTION') {
      return true;
    }
    if (isMeasurement) {
      for (let i = index + 1; i < arr.length; i++) {
        const field = arr[i];
        if (field.inputType === 'SECTION') {
          break;
        }
        if (field.toShow) {
          return true;
        }
      }
      return false;
    } else {
      for (let i = index + 1; i < arr.length; i++) {
        const field = arr[i];
        if (field.inputType == 'SECTION') {
          break;
        }
        if (field.toShow) {
          return true;
        }
      }
      return false;
    }
  });
};

const getAllowance = function (val) {
  if (!val || val == '#') {
    return ['', ''];
  }

  const arr = val.split('#');
  if (!arr[0]) {
    arr[0] = '';
  }
  if (!arr[1]) {
    arr[1] = '';
  }
  return arr;
};

const isHideFixed = function (field) {
  const arr = (field.extra || '').split(',');
  if (arr[5] === 'true') {
    return true;
  } else {
    return false;
  }
};

const getParsedJson = function (v) {
  try {
    return JSON.parse(v);
  } catch (err) {
    console.log(err.message);
    return null;
  }
};

const checkLastSectionField = (cols) => {
  for (let i = 0; i < cols.length - 1; i++) {
    const col = cols[i];
    const nextCol = cols[i + 1];
    const lastField = col[col.length - 1];
    if (lastField && lastField.inputType === 'SECTION') {
      nextCol.unshift(col.pop());
    }
  }
};

const convertMeasurementTemplates = (templates) => {
  for (const template of templates) {
    if (template.hasOwnProperty('name')) {
      template.tid = 'measurement' + template.id;
    } else {
      template.tid = 'tryon' + template.id;
      template.name = `${template.size} ${template.length}`;
    }
  }
  return templates;
};

const getValues = function (value) {
  if (!value) {
    return ['', ''];
  }

  const arr = value.split('#');
  let a = '',
    b = '';
  if (arr[0]) {
    a = arr[0];
  }
  if (arr[1]) {
    b = arr[1];
  }
  return [a, b];
};

const inputTypeMap = {
  NUMERIC: 'Number',
  ALPHA_NUM: 'Text',
  TEXT: 'Text Area',
  SINGLE_SELECT: 'Single Select',
  MULTI_SELECT: 'Multi Select',
  BOOLEAN: 'Checkmark',
  IMAGE: 'Image',
};

const formInputRules = {
  required: (val) =>
    ((val && val.toString()) || '').length > 0 || 'This field is required',
  imgRequired: (val) => Boolean(val && val.name) || 'Image required',
  phone: (value) => {
    if (value === '' || !value) return true;
    const pattern = /^\D?(\d{3})\D?\D?(\d{3})\D?(\d{4})$/;
    return pattern.test(value) || 'Invalid phone number';
  },
  email: (value) => {
    if (value === '' || !value) return true;
    const pattern =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return pattern.test(value) || 'Invalid email';
  },
  zip: (value) => {
    if (value === '' || !value) return true;
    const pattern = /^\d{5}$/;
    return pattern.test(value) || 'Invalid ZIP Code';
  },
  website: (value) => {
    if (value === '' || !value) return true;
    //eslint-disable-next-line
    const pattern =
      /(http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/;
    return pattern.test(value) || 'Invalid url';
  },
  minpwd: (value) => {
    if (value === '' || !value) return true;
    // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;
    return (
      regex.test(value) ||
      'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'
    );
  },
};

const stateAbbrs = [
  'AL',
  'AK',
  'AS',
  'AZ',
  'AR',
  'CA',
  'CO',
  'CT',
  'DE',
  'DC',
  'FM',
  'FL',
  'GA',
  'GU',
  'HI',
  'ID',
  'IL',
  'IN',
  'IA',
  'KS',
  'KY',
  'LA',
  'ME',
  'MH',
  'MD',
  'MA',
  'MI',
  'MN',
  'MS',
  'MO',
  'MT',
  'NE',
  'NV',
  'NH',
  'NJ',
  'NM',
  'NY',
  'NC',
  'ND',
  'MP',
  'OH',
  'OK',
  'OR',
  'PW',
  'PA',
  'PR',
  'RI',
  'SC',
  'SD',
  'TN',
  'TX',
  'UT',
  'VT',
  'VI',
  'VA',
  'WA',
  'WV',
  'WI',
  'WY',
];

const fractions = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];

const updateDisplayName = (el, storeId) => {
  if (
    el.form &&
    el.form.manufacturer.displayName &&
    el.form.manufacturer.displayName.length
  ) {
    el.form.manufacturer.displayName.forEach((ele) => {
      if (ele.storeId === storeId) {
        el.form.manufacturer['showName'] = ele.displayName;
      }
    });
  } else if (el.form && el.form.manufacturer) {
    el.form.manufacturer['showName'] = el.form.manufacturer.name;
  }
  if (el.form && !el.form.manufacturer.showName) {
    el.form.manufacturer['showName'] = el.form.manufacturer.name;
  }
};

const isEmptyNote = (note) => {
  return !note || note == '<p></p>';
};

const formatFabricLength = (fabric_length, fabric_unit, dec) => {
  let v = parseFloat(fabric_length);
  let m = dec ? -1 : 1;
  v = isNaN(v) ? 0 : v;
  let newV = parseFloat(v + m * (fabric_unit ? 0.1 : 0.125)).toFixed(
    fabric_unit ? 1 : 3
  );

  newV = newV.replace(/(\.\d*?[1-9])0+$/g, '$1');
  if (newV < 0) {
    return fabric_length;
  }
  if (parseInt(newV) == newV) {
    return parseInt(newV);
  } else {
    return newV;
  }
};

const formatFabricLengthForAttrs = (fabric_length, dec) => {
  let v = parseFloat(fabric_length);
  let m = dec ? -1 : 1;
  v = isNaN(v) ? 0 : v;
  let newV = parseFloat(v + m * 0.25).toFixed(2);

  newV = newV.replace(/(\.\d*?[1-9])0+$/g, '$1');
  if (newV < 0) {
    return fabric_length;
  }
  if (parseInt(newV) == newV) {
    return parseInt(newV);
  } else {
    return newV;
  }
};

const formatFabricLengthForAlterations = (cur, dec) => {
  let v = parseFloat(cur);
  let m = dec ? -1 : 1;
  v = isNaN(v) ? 0 : v;
  let newV = parseFloat(v + m * 0.25).toFixed(2);

  newV = newV.replace(/(\.\d*?[1-9])0+$/g, '$1');

  if (newV <= 0) {
    return '';
  }

  if (newV && newV < 1) {
    return newV.substring(1);
  }

  if (parseInt(newV) == newV) {
    return parseInt(newV);
  } else {
    return newV;
  }
};

const getSelectOptionItems = (options) => {
  const data = [];
  const headerIndices = options
    .filter((el) => el.itemType === 'HEADER')
    .map((el) => options.indexOf(el));

  options.forEach((el, i) => {
    el.index = i;
  });

  if (!headerIndices.length) {
    return [
      {
        header: null,
        options,
      },
    ];
  } else {
    const firstHeaderIndex = headerIndices[0];
    if (firstHeaderIndex > 0) {
      data.push({
        header: null,
        options: [...options.slice(0, firstHeaderIndex)],
      });
    }
    headerIndices.forEach((headerIndex, index) => {
      const nextHeaderIndex =
        index < headerIndices.length - 1
          ? headerIndices[index + 1]
          : options.length;
      data.push({
        header: options[headerIndex],
        options: [...options.slice(headerIndex + 1, nextHeaderIndex)],
      });
    });
  }
  return data;
};

// Levenshtein Distance Function (Same as before)
const levenshtein = (a, b) => {
  const matrix = [];
  let i, j;

  for (i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (i = 1; i <= b.length; i++) {
    for (j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }

  return matrix[b.length][a.length];
};

// Nickname dictionary (75% male names)
const nicknames = {
  jonathan: ['jon', 'john'],
  robert: ['bob', 'rob', 'bobby'],
  william: ['bill', 'will', 'billy'],
  michael: ['mike', 'mickey'],
  christopher: ['chris', 'topher'],
  thomas: ['tom', 'tommy'],
  edward: ['ed', 'eddy', 'ned'],
  richard: ['rick', 'rich', 'dick'],
  james: ['jim', 'jimmy'],
  henry: ['hank', 'harry'],
  daniel: ['dan', 'danny'],
  joseph: ['joe', 'joey'],
  benjamin: ['ben', 'benny'],
  nicholas: ['nick', 'nicky'],
  theodore: ['ted', 'teddy'],
  stephen: ['steve', 'stevie'],
  frederick: ['fred', 'freddy', 'rick'],
  andrew: ['andy', 'drew'],
  timothy: ['tim', 'timmy'],
  jacob: ['jake', 'coby'],
  lawrence: ['larry', 'laurie'],
  gerald: ['jerry', 'gerry'],
  leonard: ['leo', 'lenny'],
  francis: ['frank', 'frankie'],
  george: ['georgie'],
  anthony: ['tony'],
  gregory: ['greg', 'gregg'],
  kenneth: ['ken', 'kenny'],
  ronald: ['ron', 'ronnie'],
  philip: ['phil'],
  alexander: ['alex', 'xander'],
  patrick: ['pat', 'rick'],
  samuel: ['sam', 'sammy'],

  // Female names (25%)
  elizabeth: ['liz', 'beth', 'lizzy'],
  margaret: ['maggie', 'meg', 'peggy'],
  patricia: ['pat', 'trish', 'patty'],
  susan: ['sue', 'susie'],
  alexandra: ['alex', 'sandra', 'ally'],
  rebecca: ['becky', 'becca'],
  kimberly: ['kim', 'kimmy'],
  deborah: ['deb', 'debbie'],
  jennifer: ['jen', 'jenny'],
  samantha: ['sam', 'sammy'],
  victoria: ['vicki', 'tori'],
  caroline: ['carol', 'carrie'],
  dorothy: ['dot', 'dottie'],
};

// Helper to compare first and last names separately
const compareNamesPart = (existingPart, newPart) => {
  const lowerNewPart = newPart.toLowerCase();
  const lowerExistingPart = existingPart.toLowerCase();

  // Check for nickname matches for first names
  if (
    (nicknames[lowerExistingPart] &&
      nicknames[lowerExistingPart].includes(lowerNewPart)) ||
    (nicknames[lowerNewPart] &&
      nicknames[lowerNewPart].includes(lowerExistingPart))
  ) {
    return true;
  }

  // Dynamic threshold based on the length of the name part
  const maxLen = Math.max(lowerNewPart.length, lowerExistingPart.length);
  const threshold = Math.floor(maxLen * 0.2); // Allow up to 20% differences

  // Levenshtein distance check
  const levDist = levenshtein(lowerNewPart, lowerExistingPart);

  // Check for prefix or substring match
  const isPrefix =
    lowerExistingPart.startsWith(lowerNewPart) ||
    lowerNewPart.startsWith(lowerExistingPart);

  const isSubstring =
    lowerExistingPart.includes(lowerNewPart) ||
    lowerNewPart.includes(lowerExistingPart);

  return levDist <= threshold || isPrefix || isSubstring;
};

// Name similarity function
const isNameSimilar = (name, newName) => {
  const existingNameParts = name.split(' ');
  const newNameParts = newName.split(' ');

  // Ensure both names have two parts (first and last name)
  if (existingNameParts.length !== 2 || newNameParts.length !== 2) {
    return false;
  }

  const [existingFirstName, existingLastName] = existingNameParts;
  const [newFirstName, newLastName] = newNameParts;

  // Compare both first and last names separately
  const isFirstNameSimilar = compareNamesPart(existingFirstName, newFirstName);
  const isLastNameSimilar = compareNamesPart(existingLastName, newLastName);

  // Return true if both the first and last names are similar
  return isFirstNameSimilar && isLastNameSimilar;
};

const getFormatedDate = (year, month, day) => {
  const dateFormat = store.state.store?.dateFormat;

  if (dateFormat === DATE_FORMATS.European) {
    return `${day}/${month}/${year}`;
  }
  if (dateFormat === DATE_FORMATS.ISO) {
    return `${year}/${month}/${day}`;
  }
  return `${month}/${day}/${year}`;
};

const times = [
  { time: '12:00', value: '0' },
  { time: '12:30', value: 30 * 1 },
  { time: '1:00', value: 30 * 2 },
  { time: '1:30', value: 30 * 3 },
  { time: '2:00', value: 30 * 4 },
  { time: '2:30', value: 30 * 5 },
  { time: '3:00', value: 30 * 6 },
  { time: '3:30', value: 30 * 7 },
  { time: '4:00', value: 30 * 8 },
  { time: '4:30', value: 30 * 9 },
  { time: '5:00', value: 30 * 10 },
  { time: '5:30', value: 30 * 11 },
  { time: '6:00', value: 30 * 12 },
  { time: '6:30', value: 30 * 13 },
  { time: '7:00', value: 30 * 14 },
  { time: '7:30', value: 30 * 15 },
  { time: '8:00', value: 30 * 16 },
  { time: '8:30', value: 30 * 17 },
  { time: '9:00', value: 30 * 18 },
  { time: '9:30', value: 30 * 19 },
  { time: '10:00', value: 30 * 20 },
  { time: '10:30', value: 30 * 21 },
  { time: '11:00', value: 30 * 22 },
  { time: '11:30', value: 30 * 23 },
];

const am_pm = [{ text: 'AM' }, { text: 'PM' }];

const timezones = [
  { timezone: 'UTC-11', value: -11 },
  { timezone: 'UTC-10', value: -10 },
  { timezone: 'UTC-9', value: -9 },
  { timezone: 'UTC-8', value: -8 },
  { timezone: 'UTC-7 Pacific Daylight Time (PDT)', value: -7 },
  { timezone: 'UTC-6 Mountain Daylight Time (MDT)', value: -6 },
  { timezone: 'UTC-5 Central Daylight Time (CDT)', value: -5 },
  { timezone: 'UTC-4 Eastern Daylight Time (EDT)', value: -4 },
  { timezone: 'UTC-3', value: -3 },
  { timezone: 'UTC-2', value: -2 },
  { timezone: 'UTC-1', value: -1 },
  { timezone: 'UTC', value: '0' },
  { timezone: 'UTC+1', value: +1 },
  { timezone: 'UTC+2', value: +2 },
  { timezone: 'UTC+3', value: +3 },
  { timezone: 'UTC+4', value: +4 },
  { timezone: 'UTC+5', value: +5 },
  { timezone: 'UTC+6', value: +6 },
  { timezone: 'UTC+7', value: +7 },
  { timezone: 'UTC+8 China Standard Time (CST)', value: +8 },
  { timezone: 'UTC+9', value: +9 },
  { timezone: 'UTC+10', value: +10 },
  { timezone: 'UTC+11', value: +11 },
  { timezone: 'UTC+12', value: +12 },
];
const PREFIX_CLOUDINARY = 'http://res.cloudinary.com/mtmpro-dev/image/upload/';
const LONG_TAP_TIMEOUT = 800;

const SECOND_FABRIC = {
  header: 'fabric 2',
  form: [
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 2',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'source',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      selected_name: '',
      sortOrder: 1,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 2',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'collection',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 2,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 2',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'fabric number',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 3,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 2',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'description',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 4,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 2',
      inputType: 'IMAGE',
      isGlobal: true,
      mfCode: null,
      name: 'fabric image',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 7,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 2',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'composition',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 5,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 2',
      inputType: 'NUMERIC',
      isGlobal: true,
      mfCode: null,
      name: 'fabric length',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 6,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
  ],
};

const THIRD_FABRIC = {
  header: 'fabric 3',
  form: [
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 3',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'source',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      selected_name: '',
      sortOrder: 1,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 3',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'collection',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 2,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 3',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'fabric number',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 3,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 3',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'description',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 4,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 3',
      inputType: 'IMAGE',
      isGlobal: true,
      mfCode: null,
      name: 'fabric image',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 7,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 3',
      inputType: 'ALPHA_NUM',
      isGlobal: true,
      mfCode: null,
      name: 'composition',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 5,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
    {
      adminSnapshot: false,
      createdBy: 'null',
      globalStatus: false,
      header: 'fabric 3',
      inputType: 'NUMERIC',
      isGlobal: true,
      mfCode: null,
      name: 'fabric length',
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 6,
      store: null,
      tid: 0,
      type: 'BOOKEND_DESIGN_TOP',
    },
  ],
};

const alterationActions = [
  {
    text: 'Shorten',
    icon: 'mdi-arrow-expand-up',
    iconSize: 18,
    style: 'margin-left: 2px',
  },
  {
    text: 'Lengthen',
    icon: 'mdi-arrow-expand-down',
    iconSize: 18,
    style: 'margin-left: 2px',
  },
  {
    text: 'Take in',
    icon: 'mdi-format-horizontal-align-center',
    iconSize: 22,
    style: 'margin-top: -3px',
  },
  {
    text: 'Let Out',
    icon: 'mdi-arrow-expand-horizontal',
    iconSize: 22,
    style: 'margin-top: -2px',
  },
  {
    text: 'Take Up',
    icon: 'mdi-arrow-collapse-up',
    iconSize: 18,
    style: 'margin-left: 2px',
  },
  {
    text: 'Lower',
    icon: 'mdi-arrow-collapse-down',
    iconSize: 18,
    style: 'margin-left: 2px',
  },
  {
    text: 'Add',
    icon: 'mdi-plus',
    iconSize: 25,
    style: 'margin-left: -1px; margin-top:-5px',
  },
  // {
  //   text: "Remove",
  //   icon: "mdi-close",
  //   iconSize: 24,
  //   style: "margin-top: -1px; margin-left:1px",
  // },
  // {
  //   text: "Ease",
  //   icon: "mdi-arrow-expand-all",
  //   iconSize: 18,
  //   style: "margin-left: 2px",
  // },
  // {
  //   text: "Rotate",
  //   icon: "mdi-reload",
  //   iconSize: 22,
  //   style: "margin-top: -1px; margin-left: 4px",
  // },
  {
    text: 'Other',
    // icon: "mdi-reload",
    // iconSize: 22,
    // style: "margin-top: -1px; margin-left: 4px",
  },
];

const addDelay = async (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const getPronoun = (pronoun) => {
  const pronounsObj = {
    he: 'He/Him',
    she: 'She/Her',
    they: 'They/Them',
  };
  return pronounsObj[pronoun] || pronoun;
};

const globalErrorShow = async (vmInstance, error) => {
  const message = error?.response?.statusText || 'An error occurred';
  const obj = {
    message: `${message}`,
    color: 'error',
  };
  vmInstance.$root.openSnackbar(obj);
};

export {
  SEP_HEIGHT,
  SEP_WEIGHT,
  isGarmentShowBasted,
  isGarmentNotShowBasted,
  getOptions,
  clearWriteInCache,
  getWriteInCache,
  setWriteInCache,
  parseWriteInContentForMultiSelect,
  compareArray,
  checkLastSectionField,
  convertMeasurementTemplates,
  isNotNullish,
  isNullish,
  isNonSelected,
  isHeightEmpty,
  isWeightEmpty,
  getParsedJson,
  getAllowance,
  isHideFixed,
  isNameSimilar,
  inputTypeMap,
  formInputRules,
  // filters,
  fractions,
  stateAbbrs,
  alterationActions,
  updateDisplayName,
  isEmptyNote,
  formatFabricLength,
  formatFabricLengthForAttrs,
  formatFabricLengthForAlterations,
  getValues,
  filterSectionFields,
  getSelectOptionItems,
  getFormatedDate,
  times,
  am_pm,
  timezones,
  PREFIX_CLOUDINARY,
  SECOND_FABRIC,
  THIRD_FABRIC,
  LONG_TAP_TIMEOUT,
  Carriers,
  addDelay,
  getPronoun,
  globalErrorShow,
};
