import { getValues, isNullish } from '@/utils/utils';

const checkEmpty = function (field) {
  if (field.inputType === 'FIXED_VALUE') {
    return false;
  }
  const value =
    field.selectedItem ||
    (field.inputType != 'MULTI_SELECT' && field.value) ||
    (field.inputType == 'MULTI_SELECT' &&
      field.value &&
      field.value.length > 0);
  if (
    (!value && value !== '0' && value !== 0) ||
    (value && value.length === 0) ||
    (((typeof value === 'object' && !value.value) || !value) &&
      field.inputType == 'SINGLE_SELECT') ||
    ((field.inputType == 'NUMERIC_ALLOWANCE' ||
      field.inputType == 'TRY_ON_ADJUSTMENT' ||
      field.inputType == 'ALTERATION_TYPE') &&
      value == '#')
  ) {
    return true;
  }
  return false;
};

const getTryonValues = (value) => {
  if (!value || value == '#') {
    return [0, 0];
  }
  const a = getValues(value);
  if (!a[0]) {
    a[0] = 0;
  } else {
    a[0] = +a[0];
  }
  if (!a[1]) {
    a[1] = 0;
  } else {
    a[1] = +a[1];
  }
  return a;
};

const getNumericConv = (v, manuData) => {
  if (isNullish(v) || v === '') {
    return v;
  }
  if (!manuData) {
    return v;
  }
  const { unit, targetUnit } = manuData;
  if (unit == targetUnit) {
    return v;
  }
  if (unit == 0) {
    return (v * 2.54).toFixed(1);
  } else {
    return (v * 0.393701).toFixed(3);
  }
};

const getNumericAllowanceConv = (v, manuData) => {
  if (isNullish(v) || v === '' || v === '#') {
    return v;
  }
  if (!manuData) {
    return v;
  }
  const { unit, targetUnit } = manuData;
  let [first, second] = getValues(v);

  if (unit == targetUnit) {
    return v;
  }
  if (unit == 0) {
    if (first) {
      first = (first * 2.54).toFixed(1);
    }
    if (second) {
      second = (second * 2.54).toFixed(1);
    }
  } else {
    if (first) {
      first = (first * 0.393701).toFixed(3);
    }
    if (second) {
      second = (second * 0.393701).toFixed(3);
    }
  }
  return {
    value: `${first}#${second}`,
    digit: unit == 0 ? 1 : 3,
  };
};

const getTryonSizeConv = (v, manuData) => {
  if (isNullish(v) || v === '' || v === '#') {
    return v;
  }
  if (!manuData) {
    return v;
  }
  const { unit, targetUnit } = manuData;
  let [first, second] = getValues(v);

  if (unit == targetUnit) {
    return v;
  }
  if (unit == 0) {
    if (first) {
      first = (first * 2.54).toFixed(1);
    }
    if (second) {
      second = (second * 2.54).toFixed(1);
    }
  } else {
    if (first) {
      first = (first * 0.393701).toFixed(3);
    }
    if (second) {
      second = (second * 0.393701).toFixed(3);
    }
  }
  return {
    value: `${first}#${second}`,
    digit: unit == 0 ? 1 : 3,
  };
};

const getAlterationConv = (v, manuData) => {
  if (isNullish(v) || v === '' || v === '#') {
    return v;
  }
  if (!manuData) {
    return v;
  }
  const { unit, targetUnit } = manuData;
  let [first, second] = getValues(v);

  if (unit == targetUnit) {
    return v;
  }
  if (unit == 0) {
    if (second) {
      second = (second * 2.54).toFixed(1);
    }
  } else {
    if (second) {
      second = (second * 0.393701).toFixed(3);
    }
  }
  return `${first}#${second}`;
};

export {
  checkEmpty,
  getTryonValues,
  getNumericConv,
  getNumericAllowanceConv,
  getTryonSizeConv,
  getAlterationConv,
};
