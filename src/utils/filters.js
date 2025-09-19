import moment from 'moment';
import {
  SEP_HEIGHT,
  SEP_WEIGHT,
  getValues,
  isNullish,
  isNotNullish,
} from '@/utils/utils';
import { getFormatedDate } from './utils';

// multi select
const isSelectedMS = function (v) {
  const { options, selected } = v;
  const result = options.filter(
    (option, index) => selected.includes(option.id) || selected.includes(index)
  );
  if (result && result.length) {
    return `
      <ul>${result
        .map(
          (el) =>
            `<li class="ms-bullet"><span>${
              !el.writeInContent
                ? el.value
                : `${el.value}:</br>${el.writeInContent}`
            }</span></li>`
        )
        .join('')}</ul>
    `;
  } else {
    return '';
  }
};
// single select
const isSelectedSS = function (v) {
  const { options, selected } = v;
  if (
    (selected || selected === 0) &&
    (options.find((option) => option.id === selected) || options[selected])
  ) {
    const option =
      options[selected] || options.find((option) => option.id === selected);
    if (option.writeInContent) {
      return `
        <div>${option.value}:</br> ${option.writeInContent}</div>
      `;
    }
    return option.value ? option.value : '';
  }
  return '';
};
// trimming select
const isSelectedTS = function (v) {
  const { libraryOptions, selected } = v;
  if (
    (selected || selected === 0) &&
    libraryOptions.find((option) => option.id === selected)
  ) {
    const option = libraryOptions.find((option) => option.id === selected);
    if (option.writeInContent) {
      return `
        <div>${option.value}:</br> ${option.writeInContent}</div>
      `;
    }
    return option.value ? option.value : '';
  }
  return '';
};

const isSelectedMSPDF = function (v) {
  const { options, value } = v;
  const result = options
    .filter((f, index) => value.includes(index))
    .map((el) => el.value);
  if (result && result.length) {
    return result.join(', ');
  } else {
    return '';
  }
};

const isSelectedSSPDF = function (v) {
  if (v.options) {
    const { options, value } = v;
    return options[value].value;
  } else {
    return v.value;
  }
};

const trimZero = function (v) {
  if (v == Math.floor(v)) {
    return Math.floor(v);
  }
  const value = `${v}`;
  if (!value.includes('.')) {
    return value;
  }
  return value.replace(/0+$/, '');
};

const getNewHeightValue = function (v) {
  const value = v.selected;
  const arr = (value || '').split(SEP_HEIGHT);
  const num = arr[1] || '';
  let { manufacturerData } = v;
  let result = num;
  if (v.isMMItem) {
    manufacturerData = { unit: v.mmUnit, heightUnit: 0 };
  }
  if (manufacturerData) {
    const { unit, heightUnit } = manufacturerData;
    if (unit) {
      result = `${(result * 2.54).toFixed(0)} cm`;
    } else {
      if (heightUnit) {
        result = `${(+result).toFixed(0)} in`;
      } else {
        result = `${Math.floor(result / 12)}' ${Math.floor(result % 12)}"`;
      }
    }
  }
  return result;
};

const getNewWeightValue = function (v) {
  const value = v.selected;
  const arr = (value || '').split(SEP_WEIGHT);
  const num = arr[1] || '';
  let { manufacturerData } = v;
  let result = num;
  if (v.isMMItem) {
    manufacturerData = { unit: v.mmUnit };
  }
  if (manufacturerData) {
    const { unit } = manufacturerData;
    if (unit) {
      result = `${(result * 0.453592).toFixed(1)} kg`;
    } else {
      result = `${(+result).toFixed(0)} lbs`;
    }
  }
  return result;
};

const filters = {
  numOfShipments(v) {
    if (!v) {
      return 0;
    }
    return v.split(',').length;
  },
  emptify(v) {
    if (v.name == 'source') {
      if (v.selectedItem === 'In-Stock') {
        return 'Manufacturer';
      }
      return v.selectedItem;
    }

    if (v.name === 'priority' && !v.selectedItem) {
      return 'Standard';
    } else {
      return isNotNullish(v.selectedItem) ? v.selectedItem : '--';
    }
  },
  updateName(v) {
    if (v === 'garment number') {
      return 'Order #';
    } else if (v === 'last order') {
      return 'Prev Order #';
    } else if (v === 'expected by') {
      return 'Customer Need-by';
    } else {
      return v;
    }
  },
  updateFabricName(v) {
    if (v === 'source') {
      return 'Fabric Supplier';
    } else if (v === 'fabric number') {
      return 'Fabric #';
    } else if (v === 'fabric length') {
      return 'Length';
    } else if (v === 'fabric image') {
      return 'Image';
    } else {
      return v;
    }
  },
  name(cust) {
    if (isNullish(cust)) return '--';
    return `${cust.firstName} ${cust.lastName}`;
  },
  boolean(v) {
    return v == 'true' ? 'Yes' : 'No';
  },
  dobWithoutYr(date) {
    if (!date) return null;
    const [month, day] = date.split('/');
    return `${month}/${day}`;
  },
  filteredDate(date, fullYear = false) {
    if (isNullish(date)) return '--';
    const _date = new Date(date);

    const d = String(_date.getDate()).padStart(2, '0');
    const m = String(_date.getMonth() + 1).padStart(2, '0');
    const y = fullYear
      ? _date.getFullYear().toString()
      : _date.getFullYear().toString().slice(-2).padStart(2, '0');

    return getFormatedDate(y, m, d);
  },
  normalDate(date) {
    if (!date) return null;
    const [month, day, year] = date.split('/');
    const formatedyear = year.toString().substr(-2);
    return `${formatedyear}-${month}-${day}`;
  },
  normalDate1(date) {
    if (!date) return null;
    let [month, day, year] = date.split('/');
    let removeZero = (str) => (str[0] == '0' ? str.substring(1) : str);

    month = removeZero(month);
    day = removeZero(day);
    year = year.substr(-2);

    return `${month}/${day}/${year}`;
  },
  normalDate2(date) {
    if (!date) return null;
    const [month, day, year] = date.split('/');
    return `${year}-${month}-${day}`;
  },
  allowanceForExcel(arr) {
    const v = arr[0];
    const isDividedByTwo = arr[1];
    const value = typeof v === 'object' && v ? v.value : v;
    if (!value || value == '#' || value.value) {
      return '';
    }
    let digit = 3;
    if (typeof v === 'object') {
      digit = v.digit;
    }
    const a = getValues(value);
    const sum = trimZero((+a[0] + +a[1]).toFixed(digit));
    const dividedByTwo = isDividedByTwo
      ? ` ${trimZero((sum / 2).toFixed(Math.min(3, digit + 1)))}`
      : '';
    const result = [];
    result.push(a[0]);
    result.push('+');
    result.push(a[1]);
    result.push('=');
    // if (isDividedByTwo) {
    //   result.push(sum + ' half ' + dividedByTwo);
    // } else {
    result.push(sum);
    // }
    return result;
  },
  allowance(arr) {
    const v = arr[0];
    const isDividedByTwo = arr[1];
    const value = typeof v === 'object' && v ? v.value : v;
    if (!value || value == '#' || value.value) {
      return '';
    }
    let digit = 3;
    if (typeof v === 'object') {
      digit = v.digit;
    }
    const a = getValues(value);
    const sum = trimZero((+a[0] + +a[1]).toFixed(digit));
    const dividedByTwo = isDividedByTwo
      ? ` ${trimZero((sum / 2).toFixed(Math.min(3, digit + 1)))}`
      : '';
    return isDividedByTwo
      ? `<div class="d-flex text-right"><span>${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}<br/><span class="grey--text"><span class="mr-2">half</span>${dividedByTwo}</span></div>`
      : `<div class="d-flex text-right"><span>${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}</div>`;
  },
  alteration(value) {
    if (!value || value == '#') {
      return '';
    }
    const a = getValues(value);
    if (!a[0]) {
      a[0] = '';
    }
    if (!a[1]) {
      a[1] = '';
    }
    // console.log(`${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}`);
    return `<span style="margin-right: 10px;">${a[0]}</span>${a[1]}`;
  },
  tryon(arr) {
    const v = arr[0];
    const isDividedByTwo = arr[1];
    const value = typeof v === 'object' && v ? v.value : v;
    if (!value || value === '#' || value.value) {
      return '';
    }
    let digit = 3;
    if (typeof v === 'object') {
      digit = v.digit;
    }
    const a = getValues(value);
    // if (a[1] === "") {
    //   return a[0];
    // }
    if (!a[0]) {
      a[0] = 0;
    }
    if (!a[1]) {
      a[1] = 0;
    }
    const sum = trimZero((+a[0] + +a[1]).toFixed(digit));
    const str = a[1] >= 0 ? `+${a[1]}` : `${a[1]}`;
    const dividedByTwo = isDividedByTwo
      ? ` ${trimZero((sum / 2).toFixed(Math.min(3, digit + 1)))}`
      : '';
    const content =
      a[1] != 0
        ? `${a[0]}${str}<span class="math-symbol">=</span>${sum}`
        : `${a[0]}`;
    if (isDividedByTwo) {
      return (
        content +
        `<div class="d-flex justify-end mt-1 grey--text">
            <span class="mr-2">half</span>
            <span>${dividedByTwo}</span>
          </div>`
      );
    }
    return content;
  },
  tryonExcel(arr) {
    const v = arr[0];
    const isDividedByTwo = arr[1];
    const value = typeof v === 'object' && v ? v.value : v;
    if (!value || value === '#' || value.value) {
      return '';
    }
    let digit = 3;
    if (typeof v === 'object') {
      digit = v.digit;
    }
    const a = getValues(value);
    // if (a[1] === "") {
    //   return a[0];
    // }
    if (!a[0]) {
      a[0] = 0;
    }
    if (!a[1]) {
      a[1] = 0;
    }
    const sum = trimZero((+a[0] + +a[1]).toFixed(digit));
    const str = a[1] >= 0 ? `+${a[1]}` : `${a[1]}`;
    const dividedByTwo = isDividedByTwo
      ? ` ${trimZero((sum / 2).toFixed(Math.min(3, digit + 1)))}`
      : '';
    const content = a[1] != 0 ? `${a[0]}${str}=${sum}` : `${a[0]}`;
    return content;
  },
  isSelected(value) {
    const { inputType } = value || {};
    let returnVal = '';
    let stripedVal = '';
    if (value.name === 'source') {
      return value.selected_name;
    }

    if (value && inputType === 'FIXED_VALUE') {
      return value.hint;
    }

    if (
      (value && value.selected) ||
      (value && value.inputType === 'TRY_ON_ADJUSTMENT')
    ) {
      switch (inputType) {
        case 'BOOLEAN':
          returnVal = value.selected ? 'Yes' : 'No';
          break;
        case 'MULTI_SELECT':
          returnVal = isSelectedMS(value);
          break;
        case 'SINGLE_SELECT':
          returnVal = isSelectedSS(value);
          break;
        case 'TRIMMING_LIBRARY':
          returnVal = isSelectedTS(value);
          break;
        case 'TEXT':
          stripedVal = value.selected.replace(/<(.|\n)+?>/g, '');
          returnVal = stripedVal.length ? stripedVal : '';
          break;
        case 'DATE':
          returnVal = value.selected;
          break;
        case 'ALPHA_NUM':
          if (
            value.bookendType === 'BOOKEND_MEASUREMENT_TOP' &&
            value.name === 'Height'
          ) {
            returnVal = getNewHeightValue(value);
          } else {
            returnVal = value.selected;
          }
          break;
        case 'IMAGE':
          returnVal = value.selected ? 'selected' : '';
          break;
        case 'NUMERIC':
          if (
            value.bookendType === 'BOOKEND_MEASUREMENT_TOP' &&
            value.name === 'Weight'
          ) {
            returnVal = getNewWeightValue(value);
          } else {
            returnVal = value.selected;
          }
          break;
        case 'NUMERIC_ALLOWANCE':
          {
            const a = getValues(value.selected);
            const sum = +a[0] + +a[1];
            returnVal = `${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}`;
          }
          break;
        case 'TRY_ON_ADJUSTMENT':
          {
            const a = getValues(value.selected);
            if (a[1] === '') {
              return a[0];
            }
            if (!a[0]) {
              a[0] = 0;
            }
            if (!a[1]) {
              a[1] = 0;
            }
            const sum = +a[0] + +a[1];
            const str =
              a[1] >= 0
                ? `<span class="math-symbol">+</span>${a[1]}`
                : `<span class="math-symbol">-</span>${-a[1]}`;
            returnVal = `${a[0]}${str}<span class="math-symbol">=</span>${sum}`;
          }
          break;
        case 'ALTERATION_TYPE':
          {
            const a = getValues(value.selected);
            if (!a[0]) {
              a[0] = '';
            }
            if (!a[1]) {
              a[1] = '';
            }
            returnVal = `<span style="margin-right: 10px;">${a[0]}</span>${a[1]}`;
          }
          break;
        default:
          returnVal = '';
          break;
      }
      return returnVal;
    } else if (
      value &&
      value.inputType === 'SINGLE_SELECT' &&
      value.selected === 0
    ) {
      return (returnVal = isSelectedSS(value));
    } else if (value && value.inputType === 'BOOLEAN') {
      return (returnVal = value.selected ? 'Yes' : 'No');
    } else {
      return returnVal;
    }
  },
  isSelectedBeforeLock(value) {
    const { inputType } = value || {};
    let returnVal = '';
    let stripedVal = '';
    const resp = /^[0-9]+$/.test(value.value);
    if (value && (resp || value.inputType === 'TEXT')) {
      switch (inputType) {
        case 'MULTI_SELECT':
          returnVal = isSelectedMSPDF(value);
          break;
        case 'SINGLE_SELECT':
          returnVal = isSelectedSSPDF(value);
          break;
        case 'TEXT':
          stripedVal = value.value.replace(/<(.|\n)+?>/g, '');
          returnVal = stripedVal.length ? stripedVal : value.value;
          break;
        default:
          returnVal = value.value;
          break;
      }
      return returnVal;
    } else {
      returnVal = value.value;
      return returnVal;
    }
  },
  selectValue(value) {
    if (value === undefined || value === null) {
      return '';
    }

    if (typeof value == 'string') {
      try {
        let obj = JSON.parse(value);
        if (typeof obj === 'number') {
          return obj;
        }
        return obj.value;
      } catch (err) {
        if (value.includes('->')) {
          let arr = value.split('->');
          return arr[0];
        }
        return value || '';
      }
    } else if (typeof value == 'object') {
      return value.value;
    } else {
      return '';
    }
  },
  selectTrimmingValue(item) {
    if (item.selectedItem === undefined || item.selectedItem === null) {
      return '';
    }

    if (typeof item.selectedItem == 'string') {
      if (/^\d+$/.test(item.selectedItem.trim())) {
        // String just digits (e.g. "41")
        let id = parseInt(item.selectedItem.trim());
        let options = item.field
          ? item.field.libraryOptions
          : item.libraryOptions;
        let found = options.find((option) => option.id == id);
        return found ? found.value : item.selectedItem;
      }
      try {
        let obj = JSON.parse(item.selectedItem);
        if (typeof obj === 'number') {
          return obj;
        }
        return obj.value;
      } catch (err) {
        if (item.selectedItem.includes('->')) {
          let arr = item.selectedItem.split('->');
          let id = parseInt(arr[0].trim());
          let option;
          if (item.field) {
            option = item.field.libraryOptions.find(
              (option) => option.id === id
            );
          } else {
            option = item.libraryOptions.find((option) => option.id === id);
          }
          return option ? option.value : '';
        }
        return item.selectedItem || '';
      }
    } else if (typeof item.selectedItem == 'object') {
      return item.selectedItem.value;
    } else {
      return '';
    }
  },
  selectMfCode(value) {
    if (value === undefined || value === null) {
      return '';
    }

    if (typeof value == 'string') {
      try {
        let obj = JSON.parse(value);
        return obj.mfCode;
      } catch (err) {
        if (value.includes('->')) {
          let arr = value.split('->');
          return arr[1];
        }
        return '';
      }
    } else if (typeof value == 'object') {
      return value.mfCode;
    } else {
      return '';
    }
  },
  visible(value) {
    return value ? 'Show' : 'Hide';
  },
  notieTitle(value) {
    if (value == 1) {
      return 'Ready for Review';
    }
    return 'Notification';
  },
  notieDate(value) {
    const today = moment().startOf('day');
    const yesterday = moment().subtract(1, 'days').startOf('day');
    const curDate = moment(value);

    if (curDate.isSame(today, 'd')) {
      return `Today ${curDate.format('h:mma')}`;
    } else if (curDate.isSame(yesterday, 'd')) {
      return `Yesterday ${curDate.format('h:mma')}`;
    }
    return moment(value).format('M/D/YY h:mma');
  },
  notieOrderNumber(notie) {
    return `${notie.storeId}${notie.orderAliasId}`;
  },
  dividedByTwo(value) {
    if (isNaN(value) || isNullish(value) || value === '') {
      return '';
    }
    // return ` (${value / 2})`;
    return ` / 2 = ${value / 2}`;
  },
  status(v) {
    const st = (v || '').toLowerCase();
    switch (st) {
      case 'new':
        return 'Draft';
      case 'delivered':
        return 'Picked Up';
      case 'client contacted':
        return 'Customer Contacted';
    }
    return v;
  },
  heightField(v) {
    const value = v.value;
    const arr = (value || '').split(SEP_HEIGHT);
    const num = arr[1] || '';
    const { manufacturerData, isShowConversions } = v;
    let result = num;
    if (!num || +num == 0) {
      return '';
    }
    if (manufacturerData) {
      const { unit, targetUnit, heightUnit, targetHeightUnit } =
        manufacturerData;
      const srcUnit = isShowConversions ? targetUnit : unit;
      const dstUnit = isShowConversions ? targetHeightUnit : heightUnit;
      if (srcUnit) {
        result = `${(result * 2.54).toFixed(0)} cm`;
      } else {
        if (dstUnit) {
          result = `${(+result).toFixed(0)} in`;
        } else {
          result = `${Math.floor(result / 12)}' ${Math.floor(result % 12)}"`;
        }
      }
    }
    return result;
  },
  weightField(v) {
    const value = v.value;
    const arr = (value || '').split(SEP_WEIGHT);
    const num = arr[1] || '';
    const { manufacturerData, isShowConversions } = v;
    let result = num;
    if (!num || +num == 0) {
      return '';
    }
    if (manufacturerData) {
      const { unit, targetUnit } = manufacturerData;
      const srcUnit = isShowConversions ? targetUnit : unit;
      if (srcUnit) {
        result = `${(result * 0.453592).toFixed(1)} kg`;
      } else {
        result = `${(+result).toFixed(0)} lbs`;
      }
    }
    return result;
  },
};

export { trimZero, filters };
