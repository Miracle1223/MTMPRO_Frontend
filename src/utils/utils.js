import moment from "moment";

const SEP_HEIGHT = "&&-HEIGHT-&&";
const SEP_WEIGHT = "&&-WEIGHT-&&";

const trimZero = function (v) {
  if (v == Math.floor(v)) {
    return Math.floor(v);
  }
  const value = `${v}`;
  if (!value.includes(".")) {
    return value;
  }
  return value.replace(/0+$/, "");
};

const getNewHeightValue = function (v) {
  const value = v.selected;
  const arr = (value || "").split(SEP_HEIGHT);
  const num = arr[1] || "";
  const { manufacturerData } = v;
  let result = num;
  if (manufacturerData) {
    const { unit, heightUnit } = manufacturerData;
    if (unit) {
      result = `${(result * 2.54).toFixed(0)} cm`;
    } else {
      if (heightUnit) {
        result = `${(+result).toFixed(0)} inches`;
      } else {
        result = `${Math.floor(result / 12)}' ${Math.floor(result % 12)}"`;
      }
    }
  }
  return result;
};

const getNewWeightValue = function (v) {
  const value = v.selected;
  const arr = (value || "").split(SEP_WEIGHT);
  const num = arr[1] || "";
  const { manufacturerData } = v;
  let result = num;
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

const isNotNullish = function (v) {
  return v !== null && v !== undefined;
};
const isNullish = function (v) {
  return v === null || v === undefined;
};

const checkEmpty = function (field) {
  const value =
    field.selectedItem || (field.inputType != "MULTI_SELECT" && field.value);
  if (
    (!value && value !== "0" && value !== 0) ||
    (value && value.length === 0) ||
    (((typeof value === "object" && !value.value) || !value) &&
      field.inputType == "SINGLE_SELECT") ||
    ((field.inputType == "NUMERIC_ALLOWANCE" ||
      field.inputType == "TRY_ON_ADJUSTMENT" ||
      field.inputType == "ALTERATION_TYPE") &&
      value == "#")
  ) {
    return true;
  }
  return false;
};

const filterSectionFields = function (arr, isMeasurement = false) {
  return arr.filter((el, index) => {
    if (el.inputType != "SECTION") {
      return true;
    }
    if (isMeasurement) {
      for (let i = index + 1; i < arr.length; i++) {
        const field = arr[i];
        if (field.toShow && field.inputType != "SECTION") {
          return true;
        }
      }
      return false;
    } else {
      const next = arr[index + 1];
      if ((next && next.inputType == "SECTION") || index == arr.length - 1) {
        return false;
      }
    }
  });
};

const convertSpecialStatus = function (v) {
  switch (v) {
    case "Shipped":
      return "Shipped from mfr";
    case "Received":
      return "Order Received";
    case "New":
      return "Submitted";
  }
  return v;
};

const getAllowance = function (val) {
  if (!val || val == "#") {
    return ["", ""];
  }

  const arr = val.split("#");
  if (!arr[0]) {
    arr[0] = "";
  }
  if (!arr[1]) {
    arr[1] = "";
  }
  return arr;
};

const isHideFixed = function (field) {
  const arr = (field.extra || "").split(",");
  if (arr[5] === "true") {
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
    return v;
  }
};

const checkLastSectionField = (cols) => {
  for (let i = 0; i < cols.length - 1; i++) {
    const col = cols[i];
    const nextCol = cols[i + 1];
    const lastField = col[col.length - 1];
    if (lastField && lastField.inputType === "SECTION") {
      nextCol.unshift(col.pop());
    }
  }
};

const convertMeasurementTemplates = (templates) => {
  for (const template of templates) {
    if (template.hasOwnProperty("name")) {
      template.tid = "measurement" + template.id;
    } else {
      template.tid = "tryon" + template.id;
      template.name = `${template.size} ${template.length}`;
    }
  }
  return templates;
};

const checkCondition = (curField, obj) => {
  const index =
    curField.selectedItem ||
    (curField.inputType != "MULTI_SELECT" && curField.value) ||
    (curField.inputType == "MULTI_SELECT" && curField.value);
  if (curField.inputType == "BOOLEAN") {
    const value = index == "true" || index == true ? "Yes" : "No";
    if (obj.isChosen == 2 && !value) {
      return true;
    }
    return value == obj.optionName;
  }

  if (Array.isArray(index)) {
    const options = index;
    if (obj.isChosen == 2 && !options.length) {
      return true;
    }
    if (obj.isChosen == 3) {
      return options.some((opt) => obj.optionName.indexOf(opt.value) > -1);
    } else {
      return options.some((opt) => opt.value == obj.optionName);
    }
  } else {
    const option = index;
    if (obj.isChosen == 2 && !option) {
      return true;
    }
    if (!option) {
      return false;
    }
    if (obj.isChosen == 3) {
      return obj.optionName.indexOf(option.value) > -1;
    } else {
      return obj.optionName == option.value;
    }
  }
};

const isVisibleField = function (isLogicField, field, fields) {
  if (!isLogicField || !field.logic) {
    return true;
  }
  const obj = parseLogicString(field.logic);

  if (obj.isAlwaysVisible) {
    return true;
  }

  const curField = fields.find((f) => {
    if (f.locked) {
      return f.fieldId == obj.fieldId;
    } else {
      return f.id == obj.fieldId;
    }
  });
  if (curField) {
    const bCondition = checkCondition(curField, obj);

    if (bCondition) {
      if (obj.isChosen == 1 || obj.isChosen == 3) {
        return !obj.isVisible;
      } else if (obj.isChosen == 2) {
        return obj.isVisible;
      }
    } else {
      if (obj.isChosen == 1 || obj.isChosen == 3) {
        return obj.isVisible;
      } else if (obj.isChosen == 2) {
        return !obj.isVisible;
      }
    }
  }
  return obj.isVisible;
};

const getLogicFieldId = (field) => {
  const obj = parseLogicString(field.logic);
  const fieldId = field.locked ? field.fieldId : field.id;
  if (!obj.fieldId) {
    return [obj.fieldId, fieldId];
  }
  return [obj.fieldId, fieldId];
};

function setInvisible(fieldId, nodes) {
  for (const node of nodes) {
    if (node[0] != fieldId || node[3]) {
      continue;
    }
    node[2] = false;
    node[3] = true;
    setInvisible(node[1], nodes);
  }
}

const checkVisibleFields = (fields, isPreview = false) => {
  const nodes = fields.map((field) => {
    return [...getLogicFieldId(field), field.isVisible, false];
  });
  for (const node of nodes) {
    if (!node[2] && !node[3]) {
      node[3] = true;
      setInvisible(node[1], nodes);
    }
  }
  fields.forEach((field, index) => {
    field.isVisible = nodes[index][2];
    if (!field.isVisible && !field.isReadonlyField) {
      if (isPreview) {
        field.selectedItem = "";
      } else {
        field.selected = "";
      }
    }
  });
};

const checkConditionForForm = (curField, obj) => {
  const index = curField.selected;
  if (curField.inputType == "BOOLEAN") {
    const value = index == "true" || index == true ? "Yes" : "No";
    if (obj.isChosen == 2 && !value) {
      return true;
    }
    return value == obj.optionName;
  }

  if (Array.isArray(index)) {
    const options = index.map((i) => curField.options[i]).filter((o) => o);
    if (obj.isChosen == 2 && !options.length) {
      return true;
    }
    if (obj.isChosen == 3) {
      return options.some((opt) => obj.optionName.indexOf(opt.value) > -1);
    } else {
      return options.some((opt) => opt.value == obj.optionName);
    }
  } else {
    const option = curField.options[index];
    if (obj.isChosen == 2 && !option) {
      return true;
    }
    if (!option) {
      return false;
    }
    if (obj.isChosen == 3) {
      return obj.optionName.indexOf(option.value) > -1;
    } else {
      return obj.optionName == option.value;
    }
  }
};

const isVisibleFieldForForm = (isLogicField, field, fields) => {
  if (!isLogicField || !field.logic) {
    return true;
  }
  const obj = parseLogicString(field.logic);

  const curField = fields.find((f) => f.id == obj.fieldId);
  if (curField) {
    const bCondition = checkConditionForForm(curField, obj);

    if (bCondition) {
      if (obj.isChosen == 1 || obj.isChosen == 3) {
        return !obj.isVisible;
      } else if (obj.isChosen == 2) {
        return obj.isVisible;
      }
    } else {
      if (obj.isChosen == 1 || obj.isChosen == 3) {
        return obj.isVisible;
      } else if (obj.isChosen == 2) {
        return !obj.isVisible;
      }
    }
  }
  return obj.isVisible;
};

const generateLogicString = function ({
  isVisible = false,
  isChosen = 1,
  isAlwaysVisible = true,
  fieldId = 0,
  optionName = "",
}) {
  const arr = [isVisible, isChosen, isAlwaysVisible, fieldId, optionName];

  return JSON.stringify(arr);
};

const parseLogicString = function (str) {
  let obj = null;
  try {
    obj = JSON.parse(str) || [];
  } catch (err) {
    obj = [];
  }

  const res = {};
  if (obj[0] === true) {
    res.isVisible = true;
  } else {
    res.isVisible = false;
  }
  if (!obj[1]) {
    res.isChosen = 1;
  } else {
    if (obj[1] === true) {
      res.isChosen = 1;
    } else if (obj[1] === false) {
      res.isChosen = 2;
    } else {
      res.isChosen = +obj[1];
    }
  }
  if (!obj[2]) {
    res.isAlwaysVisible = false;
  } else {
    res.isAlwaysVisible = true;
  }
  res.fieldId = obj[3] || 0;

  if (res.isChosen == 3) {
    let data = [];
    if (Array.isArray(obj[4])) {
      data = obj[4];
    } else {
      try {
        data = JSON.parse(obj[4]);
        if (!Array.isArray(data)) {
          data = [];
        }
      } catch (err) {
        data = [];
      }
    }

    res.optionName = data;
  } else {
    res.optionName = obj[4] || "";
  }
  return res;
};

const isSelectedMS = function (v) {
  const { options, selected } = v;
  const result = options
    .filter((f, index) => selected.includes(index))
    .map((el) => el.value);
  if (result && result.length) {
    return result.join(", ");
  } else {
    return "";
  }
};
const isSelectedSS = function (v) {
  const { options, selected } = v;
  if (selected || selected === 0) {
    return options[selected] ? options[selected].value : "";
  }
};
const isSelectedMSPDF = function (v) {
  const { options, value } = v;
  const result = options
    .filter((f, index) => value.includes(index))
    .map((el) => el.value);
  if (result && result.length) {
    return result.join(", ");
  } else {
    return "";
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

const getValues = function (value) {
  if (!value) {
    return ["", ""];
  }

  const arr = value.split("#");
  let a = "",
    b = "";
  if (arr[0]) {
    a = arr[0];
  }
  if (arr[1]) {
    b = arr[1];
  }
  return [a, b];
};

const getTryonValues = (value) => {
  if (!value || value == "#") {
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

const inputTypeMap = {
  NUMERIC: "Number",
  ALPHA_NUM: "Text",
  TEXT: "Text Area",
  SINGLE_SELECT: "Single Select",
  MULTI_SELECT: "Multi Select",
  BOOLEAN: "Checkmark",
  IMAGE: "Image",
};

const formInputRules = {
  required: (val) =>
    ((val && val.toString()) || "").length > 0 || "This field is required",
  imgRequired: (val) => Boolean(val && val.name) || "Image required",
  phone: (value) => {
    if (value === "" || !value) return true;
    const pattern = /^\D?(\d{3})\D?\D?(\d{3})\D?(\d{4})$/;
    return pattern.test(value) || "Invalid phone number";
  },
  email: (value) => {
    if (value === "" || !value) return true;
    const pattern =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return pattern.test(value) || "Invalid email";
  },
  zip: (value) => {
    if (value === "" || !value) return true;
    const pattern = /^\d{5}$/;
    return pattern.test(value) || "Invalid ZIP Code";
  },
  website: (value) => {
    if (value === "" || !value) return true;
    //eslint-disable-next-line
    const pattern = /(http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/;
    return pattern.test(value) || "Invalid url";
  },
  minpwd: (value) => {
    if (value === "" || !value) return true;
    return (value && value.length >= 6) || "Min 6 characters";
  },
};

const filters = {
  emptify(v) {
    if (v.name == "source") {
      return v.selectedItem;
    }

    if (v.name === "priority" && !v.selectedItem) {
      return "Standard";
    } else {
      return isNotNullish(v.selectedItem) ? v.selectedItem : "--";
    }
  },
  updateName(v) {
    if (v === "garment number") {
      return "Order #";
    } else if (v === "last order") {
      return "Prev Order #";
    } else if (v === "expected by") {
      return "Customer Need-by";
    } else {
      return v;
    }
  },
  updateFabricName(v) {
    if (v === "source") {
      return "Supplier";
    } else if (v === "fabric number") {
      return "Fabric #";
    } else if (v === "fabric length") {
      return "Length";
    } else if (v === "fabric image") {
      return "Image";
    } else {
      return v;
    }
  },
  name(cust) {
    if (isNullish(cust)) return "--";
    return `${cust.firstName} ${cust.middleName ? cust.middleName + " " : ""} ${
      cust.lastName
    }`;
  },
  boolean(v) {
    return v == "true" ? "Yes" : "No";
  },
  dobWithoutYr(date) {
    if (!date) return null;
    const [month, day] = date.split("/");
    return `${month}/${day}`;
  },
  filteredDate(date) {
    if (isNullish(date)) return "--";
    if (date === "") return "";
    const a = date.split("T")[0];
    const d = a.split("-")[2];
    const m = a.split("-")[1];
    const y = a.split("-")[0];
    const formatedyear = y.toString().substr(-2);
    return `${m}/${d}/${formatedyear}`;
  },
  filteredDate1(date) {
    if (isNullish(date)) return "--";
    if (date === "") return "";
    const a = date.split("T")[0];
    const d = a.split("-")[2];
    const m = a.split("-")[1];
    const y = a.split("-")[0];
    const formatedyear = y.toString().substr(-2);
    return `${parseInt(m)}/${parseInt(d)}/${formatedyear}`;
  },
  normalDate(date) {
    if (!date) return null;
    const [month, day, year] = date.split("/");
    const formatedyear = year.toString().substr(-2);
    return `${formatedyear}-${month}-${day}`;
  },
  normalDate1(date) {
    if (!date) return null;
    let [month, day, year] = date.split("/");
    let removeZero = (str) => (str[0] == "0" ? str.substring(1) : str);

    month = removeZero(month);
    day = removeZero(day);
    year = year.substr(-2);

    return `${month}/${day}/${year}`;
  },
  normalDate2(date) {
    if (!date) return null;
    const [month, day, year] = date.split("/");
    return `${year}-${month}-${day}`;
  },
  twoformatyear(date) {
    if (!date) return null;
    try {
      const [month, day, year] = date.split("/");
      const formatedyear = year.toString().substr(-2);
      return `${parseInt(month)}/${parseInt(day)}/${formatedyear}`;
    } catch (e) {
      console.log(e.message);
    }
  },
  twoformatyear1(date) {
    if (!date || typeof date != "object") {
      return null;
    }
    try {
      const year = `${date.getFullYear()}`;
      const month = `${date.getMonth() + 1}`;
      const day = `${date.getDate()}`;
      const formatedyear = year.toString().substr(-2);
      return `${month}/${day}/${formatedyear}`;
    } catch (e) {
      console.log(e.message);
    }
  },
  formatyear(date) {
    if (!date || typeof date != "object") {
      return null;
    }
    try {
      const year = `${date.getFullYear()}`;
      const month = `${date.getMonth() + 1}`;
      const day = `${date.getDate()}`;
      return `${month}/${day}/${year}`;
    } catch (e) {
      console.log(e.message);
    }
  },
  formatyear1(date) {
    if (!date || typeof date != "object") {
      return null;
    }
    try {
      const year = `${date.getFullYear()}`;
      const month = `${date.getMonth() + 1}`;
      const day = `${date.getDate()}`;
      return `${year}-${month}-${day}`;
    } catch (e) {
      console.log(e.message);
    }
  },
  allowance(arr) {
    const v = arr[0];
    const isDividedByTwo = arr[1];
    const value = typeof v === "object" && v ? v.value : v;
    if (!value || value == "#" || value.value) {
      return "";
    }
    let digit = 2;
    if (typeof v === "object") {
      digit = v.digit;
    }
    const a = getValues(value);
    const sum = trimZero((+a[0] + +a[1]).toFixed(digit));
    const dividedByTwo = isDividedByTwo
      ? ` ${trimZero((sum / 2).toFixed(digit + 1))}`
      : "";
    return isDividedByTwo
      ? `<div class="d-flex text-right"><span>${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}<br/><span class="grey--text"><span class="mr-2">half</span>${dividedByTwo}</span></div>`
      : `<div class="d-flex text-right"><span>${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}</div>`;
  },
  alteration(value) {
    if (!value || value == "#") {
      return "";
    }
    const a = getValues(value);
    if (!a[0]) {
      a[0] = "";
    }
    if (!a[1]) {
      a[1] = "";
    }
    // console.log(`${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}`);
    return `<span style="margin-right: 10px;">${a[0]}</span>${a[1]}`;
  },
  tryon(arr) {
    const v = arr[0];
    const isDividedByTwo = arr[1];
    const value = typeof v === "object" && v ? v.value : v;
    if (!value || value == "#" || value.value) {
      return "";
    }
    let digit = 2;
    if (typeof v === "object") {
      digit = v.digit;
    }
    const a = getValues(value);
    if (!a[0]) {
      a[0] = 0;
    }
    if (!a[1]) {
      a[1] = 0;
    }
    const sum = trimZero((+a[0] + +a[1]).toFixed(digit));
    const str = a[1] > 0 ? `+${a[1]}` : `${a[1]}`;
    const dividedByTwo = isDividedByTwo
      ? ` ${trimZero((sum / 2).toFixed(digit + 1))}`
      : "";
    const content = `
      <div class="d-flex justify-space-between">
        <span>Adjust</span>
        <span class="text-right">${str}</span>
      </div>
      <div class="d-flex justify-space-between mt-1">
        <span>Final</span>
        <span class="text-right">${sum}</span>
      </div>
    `;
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
  isSelected(value) {
    const { inputType } = value || {};
    let returnVal = "";
    let stripedVal = "";
    if (value.name == "source") {
      return value.selected_name;
    }

    if (value && inputType == "FIXED_VALUE") {
      return value.hint;
    }

    if (
      (value && value.selected) ||
      (value && value.inputType == "TRY_ON_ADJUSTMENT")
    ) {
      switch (inputType) {
        case "BOOLEAN":
          returnVal = value.selected ? "Yes" : "No";
          break;
        case "MULTI_SELECT":
          returnVal = isSelectedMS(value);
          break;
        case "SINGLE_SELECT":
          returnVal = isSelectedSS(value);
          break;
        case "TEXT":
          stripedVal = value.selected.replace(/<(.|\n)+?>/g, "");
          returnVal = stripedVal.length ? stripedVal : "";
          break;
        case "DATE":
          returnVal = value.selected;
          break;
        case "ALPHA_NUM":
          if (
            value.bookendType === "BOOKEND_MEASUREMENT_TOP" &&
            value.name === "Height"
          ) {
            returnVal = getNewHeightValue(value);
          } else {
            returnVal = value.selected;
          }
          break;
        case "IMAGE":
          returnVal = value.selected ? "selected" : "";
          break;
        case "NUMERIC":
          if (
            value.bookendType === "BOOKEND_MEASUREMENT_TOP" &&
            value.name === "Weight"
          ) {
            returnVal = getNewWeightValue(value);
          } else {
            returnVal = value.selected;
          }
          break;
        case "NUMERIC_ALLOWANCE":
          {
            const a = getValues(value.selected);
            const sum = +a[0] + +a[1];
            returnVal = `${a[0]}<span class="math-symbol">+</span>${a[1]}<span class="math-symbol">=</span>${sum}`;
          }
          break;
        case "TRY_ON_ADJUSTMENT":
          {
            const a = getValues(value.selected);
            if (!a[0]) {
              a[0] = 0;
            }
            if (!a[1]) {
              a[1] = 0;
            }
            const sum = +a[0] + +a[1];
            const str = a[1] > 0 ? `+${a[1]}` : `${a[1]}`;
            returnVal = `<span style="margin-right: 14px;">${str}</span>Final ${sum}`;
          }
          break;
        case "ALTERATION_TYPE":
          {
            const a = getValues(value.selected);
            if (!a[0]) {
              a[0] = "";
            }
            if (!a[1]) {
              a[1] = "";
            }
            returnVal = `<span style="margin-right: 10px;">${a[0]}</span>${a[1]}`;
          }
          break;
        default:
          returnVal = "";
          break;
      }
      return returnVal;
    } else if (
      value &&
      value.inputType === "SINGLE_SELECT" &&
      value.selected === 0
    ) {
      return (returnVal = isSelectedSS(value));
    } else if (value && value.inputType === "BOOLEAN") {
      return (returnVal = value.selected ? "Yes" : "No");
    } else {
      return returnVal;
    }
  },
  isSelectedBeforeLock(value) {
    const { inputType } = value || {};
    let returnVal = "";
    let stripedVal = "";
    const resp = /^[0-9]+$/.test(value.value);
    if (value && (resp || value.inputType === "TEXT")) {
      switch (inputType) {
        case "MULTI_SELECT":
          returnVal = isSelectedMSPDF(value);
          break;
        case "SINGLE_SELECT":
          returnVal = isSelectedSSPDF(value);
          break;
        case "TEXT":
          stripedVal = value.value.replace(/<(.|\n)+?>/g, "");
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
      return "";
    }

    if (typeof value == "string") {
      try {
        let obj = JSON.parse(value);
        if (typeof obj === "number") {
          return obj;
        }
        return obj.value;
      } catch (err) {
        if (value.includes("->")) {
          let arr = value.split("->");
          return arr[0];
        }
        return value || "";
      }
    } else if (typeof value == "object") {
      return value.value;
    } else {
      return "";
    }
  },
  selectMfCode(value) {
    if (value === undefined || value === null) {
      return "";
    }

    if (typeof value == "string") {
      try {
        let obj = JSON.parse(value);
        return obj.mfCode;
      } catch (err) {
        if (value.includes("->")) {
          let arr = value.split("->");
          return arr[1];
        }
        return "";
      }
    } else if (typeof value == "object") {
      return value.mfCode;
    } else {
      return "";
    }
  },
  visible(value) {
    return value ? "Show" : "Hide";
  },
  notieTitle(value) {
    if (value == 1) {
      return "Ready for Review";
    }
    return "Notification";
  },
  notieDate(value) {
    const today = moment().startOf("day");
    const yesterday = moment().subtract(1, "days").startOf("day");
    const curDate = moment(value);

    if (curDate.isSame(today, "d")) {
      return `Today ${curDate.format("h:mma")}`;
    } else if (curDate.isSame(yesterday, "d")) {
      return `Yesterday ${curDate.format("h:mma")}`;
    }
    return moment(value).format("M/D/YY h:mma");
  },
  notieOrderNumber(notie) {
    return `${notie.storeId}${notie.orderAliasId}`;
  },
  dividedByTwo(value) {
    if (isNaN(value) || isNullish(value) || value === "") {
      return "";
    }
    // return ` (${value / 2})`;
    return ` / 2 = ${value / 2}`;
  },
  status(v) {
    const st = (v || "").toLowerCase();
    switch (st) {
      case "new":
        return "Draft";
      case "delivered":
        return "Picked Up";
      case "client contacted":
        return "Customer Contacted";
    }
    return v;
  },
  heightField(v) {
    const value = v.value;
    const arr = (value || "").split(SEP_HEIGHT);
    const num = arr[1] || "";
    const { manufacturerData, isShowConversions } = v;
    let result = num;
    if (!num || +num == 0) {
      return "";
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
          result = `${(+result).toFixed(0)} inches`;
        } else {
          result = `${Math.floor(result / 12)}' ${Math.floor(result % 12)}"`;
        }
      }
    }
    return result;
  },
  weightField(v) {
    const value = v.value;
    const arr = (value || "").split(SEP_WEIGHT);
    const num = arr[1] || "";
    const { manufacturerData, isShowConversions } = v;
    let result = num;
    if (!num || +num == 0) {
      return "";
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

const stateAbbrs = [
  "AL",
  "AK",
  "AS",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "DC",
  "FM",
  "FL",
  "GA",
  "GU",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MH",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "MP",
  "OH",
  "OK",
  "OR",
  "PW",
  "PA",
  "PR",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VI",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
];

const garmentStatuses = [
  { name: "New", color: "#d4d4d4", icon: "mdi-octagram" }, //cdcdcd
  {
    name: "Ready for Review",
    color: "#d3a93e", // cdb223
    icon: "mdi-clipboard-search-outline",
  },
  {
    name: "Submitted",
    color: "#1c4b76", //365d59 46706c
    icon: "mdi-email-check",
  },
  {
    name: "Fabric Ordered",
    color: "#42719e", //386a99
    icon: "$fabricIconLight", //mdi-sticker-check-outline
  },
  // { name: "Fabric Shipped", color: "#24456c", icon: "mdi-cube-send" },
  { name: "Production Basted", color: "#5988b5", icon: "mdi-scissors-cutting" },
  { name: "Production", color: "#5988b5", icon: "mdi-content-cut" }, //507eab
  {
    name: "Rush Production",
    color: "#672635",
    icon: "mdi-clock-alert-outline",
  },
  { name: "Shipped from Mfr", color: "#39417e", icon: "mdi-airplane" },
  {
    name: "Received at Store",
    color: "#705c94",
    icon: "mdi-package-variant",
  },
  {
    name: "Ready for Pickup",
    color: "#917cb7", //36676d
    icon: "mdi-sticker-check-outline",
  },
  {
    name: "Client Contacted",
    color: "#4e847e", //36676d
    icon: "mdi-chat-processing",
  },
  { name: "Alterations", color: "#723d5a", icon: "mdi-tag" }, //#b9b532
  {
    name: "Alts Complete",
    color: "#99567a", //752626
    icon: "mdi-tag-check",
  },

  //   {
  //   name: "Fitting Scheduled",
  //   color: "#4e847e",
  //   icon: "mdi-calendar-today",
  // },
  {
    name: "Delivered",
    color: "#55a490",
    icon: "mdi-check-bold",
  },
  { name: "Shipped to Customer", color: "#55a490", icon: "mdi-cube-send" },
  { name: "Issue", color: "#82041a", icon: "mdi-alert" },
  { name: "Hold", color: "#333333", icon: "mdi-pause" },
  { name: "Cancelled", color: "#999999", icon: "mdi-cancel" },
];

const orderStatuses = [
  { name: "New", color: "#c5c5c5", icon: "mdi-octagram" }, //cdcdcd
  { name: "Received", color: "#705c94", icon: "mdi-package-variant-closed" },
  {
    name: "Awaiting Fabric",
    color: "#42719e", //386a99
    icon: "$fabricIconLight", //mdi-sticker-check-outline
  },
  // { name: "Fabric Shipped", color: "#24456c", icon: "mdi-cube-send" },
  { name: "Production", color: "#5988b5", icon: "mdi-scissors-cutting" },
  {
    name: "Rush Production",
    color: "#672635",
    icon: "mdi-clock-alert-outline",
  },
  { name: "Shipped", color: "#39417e", icon: "mdi-airplane" },
  { name: "Issue", color: "#82041a", icon: "mdi-alert" },
];

const invalidStatus = {
  name: "Select Status",
  color: "#333333",
};

const importantStatuses = [
  "New",
  "Review",
  "Submitted",
  "Fabric Ordered", // only if isPOEnabled
  "Alterations", // only if isAltsEnabled
  "Issue",
  "Shipped to Customer",
  "Delivered",
  "Cancelled",
];

//OLD STATUSES
// const garmentStatuses = [
//   { name: "New", color: "#cdcdcd", icon: "mdi-octagram" },
//   {
//     name: "Ready for Review",
//     color: "#d3a93e", // cdb223
//     icon: "mdi-clipboard-search-outline",
//   },
//   {
//     name: "Garment Submitted",
//     color: "#1c4b76", //365d59 46706c
//     icon: "mdi-email-check",
//   },
//   // {
//   //   name: "Fabric Ordered",
//   //   color: "#386a99", //365d59
//   //   icon: "mdi-sticker-check-outline",
//   // },
//   // { name: "Fabric Shipped", color: "#24456c", icon: "mdi-cube-send" },
//   { name: "In Production", color: "#507eab", icon: "mdi-content-cut" }, //638db5
//   // {
//   //   name: "In Rush Production",
//   //   color: "#672635",
//   //   icon: "mdi-clock-alert-outline",
//   // },
//   { name: "Shipped from Mfr", color: "#39417e", icon: "mdi-airplane" },
//   {
//     name: "Received at Store",
//     color: "#705c94",
//     icon: "mdi-package-variant",
//   },
//   { name: "Alterations", color: "#723d5a", icon: "mdi-tag" }, //#b9b532
//   {
//     name: "Alterations Complete",
//     color: "#99567a", //752626
//     icon: "mdi-tag-check",
//   },
//   {
//     name: "Client Contacted",
//     color: "#36676d", //386270
//     icon: "mdi-chat-processing",
//   },
//   {
//     name: "Fitting Scheduled",
//     color: "#4e847e",
//     icon: "mdi-calendar-today",
//   },
//   // {
//   //   name: "Second Fitting Shipped to Mfr",
//   //   color: "#333333",
//   //   icon: "mdi-package-variant-closed",
//   //   prependIcon: "mdi-numeric-2",
//   // },
//   // {
//   //   name: "Second Fitting in Production",
//   //   color: "#333333",
//   //   icon: "mdi-content-cut",
//   //   prependIcon: "mdi-numeric-2",
//   // },
//   // {
//   //   name: "Second Fitting Shipped from Mfr",
//   //   color: "#333333",
//   //   icon: "mdi-airplane",
//   //   prependIcon: "mdi-numeric-2",
//   // },
//   // {
//   //   name: "Second Fitting Received at Store",
//   //   color: "#516658",
//   //   icon: "mdi-package-variant",
//   //   prependIcon: "mdi-numeric-2",
//   // },

//   // {
//   //   name: "Shipped to Client",
//   //   color: "#333333",
//   //   icon: "mdi-truck-check",
//   // },
//   {
//     name: "Delivered to Client",
//     color: "#55a490",
//     icon: "mdi-check-bold",
//   },

//   { name: "Issue", color: "#82041a", icon: "mdi-alert" },
//   // { name: "Question", color: "#9c3f21", icon: "mdi-help-rhombus" },
//   { name: "Hold", color: "#333333", icon: "mdi-pause" },
//   { name: "Cancelled", color: "#999999", icon: "mdi-cancel" },
// ];

// const invalidStatus = {
//   name: "Select Status",
//   color: "#333333",
// };

// const importantStatuses = [
//   "New",
//   "Ready for Review",
//   "Garment Submitted",
//   "Alterations",
//   "Issue",
//   "Delivered to Client",
// ];

const fractions = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];

const updateDisplayName = (el, storeId) => {
  if (
    el.form &&
    el.form.manufacturer.displayName &&
    el.form.manufacturer.displayName.length
  ) {
    el.form.manufacturer.displayName.forEach((ele) => {
      if (ele.storeId === storeId) {
        el.form.manufacturer["showName"] = ele.displayName;
      }
    });
  } else if (el.form && el.form.manufacturer) {
    el.form.manufacturer["showName"] = el.form.manufacturer.name;
  }
  if (el.form && !el.form.manufacturer.showName) {
    el.form.manufacturer["showName"] = el.form.manufacturer.name;
  }
};

const isEmptyNote = (note) => {
  return !note || note == "<p></p>";
};

const formatFabricLength = (fabric_length, fabric_unit, dec) => {
  let v = parseFloat(fabric_length);
  let m = dec ? -1 : 1;
  v = isNaN(v) ? 0 : v;
  let newV = parseFloat(v + m * (fabric_unit ? 0.1 : 0.125)).toFixed(
    fabric_unit ? 1 : 3
  );

  newV = newV.replace(/(\.\d*?[1-9])0+$/g, "$1");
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

  newV = newV.replace(/(\.\d*?[1-9])0+$/g, "$1");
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

  newV = newV.replace(/(\.\d*?[1-9])0+$/g, "$1");

  if (newV <= 0) {
    return "";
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

const times = [
  { time: "12:00", value: "0" },
  { time: "12:30", value: 30 * 1 },
  { time: "1:00", value: 30 * 2 },
  { time: "1:30", value: 30 * 3 },
  { time: "2:00", value: 30 * 4 },
  { time: "2:30", value: 30 * 5 },
  { time: "3:00", value: 30 * 6 },
  { time: "3:30", value: 30 * 7 },
  { time: "4:00", value: 30 * 8 },
  { time: "4:30", value: 30 * 9 },
  { time: "5:00", value: 30 * 10 },
  { time: "5:30", value: 30 * 11 },
  { time: "6:00", value: 30 * 12 },
  { time: "6:30", value: 30 * 13 },
  { time: "7:00", value: 30 * 14 },
  { time: "7:30", value: 30 * 15 },
  { time: "8:00", value: 30 * 16 },
  { time: "8:30", value: 30 * 17 },
  { time: "9:00", value: 30 * 18 },
  { time: "9:30", value: 30 * 19 },
  { time: "10:00", value: 30 * 20 },
  { time: "10:30", value: 30 * 21 },
  { time: "11:00", value: 30 * 22 },
  { time: "11:30", value: 30 * 23 },
];

const am_pm = [{ text: "AM" }, { text: "PM" }];

const timezones = [
  { timezone: "UTC-11", value: -11 },
  { timezone: "UTC-10", value: -10 },
  { timezone: "UTC-9", value: -9 },
  { timezone: "UTC-8", value: -8 },
  { timezone: "UTC-7 Pacific Daylight Time (PDT)", value: -7 },
  { timezone: "UTC-6 Mountain Daylight Time (MDT)", value: -6 },
  { timezone: "UTC-5 Central Daylight Time (CDT)", value: -5 },
  { timezone: "UTC-4 Eastern Daylight Time (EDT)", value: -4 },
  { timezone: "UTC-3", value: -3 },
  { timezone: "UTC-2", value: -2 },
  { timezone: "UTC-1", value: -1 },
  { timezone: "UTC", value: "0" },
  { timezone: "UTC+1", value: +1 },
  { timezone: "UTC+2", value: +2 },
  { timezone: "UTC+3", value: +3 },
  { timezone: "UTC+4", value: +4 },
  { timezone: "UTC+5", value: +5 },
  { timezone: "UTC+6", value: +6 },
  { timezone: "UTC+7", value: +7 },
  { timezone: "UTC+8 China Standard Time (CST)", value: +8 },
  { timezone: "UTC+9", value: +9 },
  { timezone: "UTC+10", value: +10 },
  { timezone: "UTC+11", value: +11 },
  { timezone: "UTC+12", value: +12 },
];
const PREFIX_CLOUDINARY = "http://res.cloudinary.com/mtmpro-dev/image/upload/";
const LONG_TAP_TIMEOUT = 800;

const SECOND_FABRIC = {
  header: "fabric 2",
  form: [
    {
      adminSnapshot: false,
      createdBy: "null",
      globalStatus: false,
      header: "fabric 2",
      inputType: "ALPHA_NUM",
      isGlobal: true,
      mfCode: null,
      name: "source",
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      selected_name: "",
      sortOrder: 0,
      store: null,
      tid: 0,
      type: "BOOKEND_DESIGN_TOP",
    },
    {
      adminSnapshot: false,
      createdBy: "null",
      globalStatus: false,
      header: "fabric 2",
      inputType: "ALPHA_NUM",
      isGlobal: true,
      mfCode: null,
      name: "fabric number",
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 0,
      store: null,
      tid: 0,
      type: "BOOKEND_DESIGN_TOP",
    },
    {
      adminSnapshot: false,
      createdBy: "null",
      globalStatus: false,
      header: "fabric 2",
      inputType: "ALPHA_NUM",
      isGlobal: true,
      mfCode: null,
      name: "description",
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 0,
      store: null,
      tid: 0,
      type: "BOOKEND_DESIGN_TOP",
    },
    {
      adminSnapshot: false,
      createdBy: "null",
      globalStatus: false,
      header: "fabric 2",
      inputType: "IMAGE",
      isGlobal: true,
      mfCode: null,
      name: "fabric image",
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 0,
      store: null,
      tid: 0,
      type: "BOOKEND_DESIGN_TOP",
    },
    {
      adminSnapshot: false,
      createdBy: "null",
      globalStatus: false,
      header: "fabric 2",
      inputType: "NUMERIC",
      isGlobal: true,
      mfCode: null,
      name: "fabric length",
      options: [],
      parentManufacturer: null,
      required: false,
      selectStatus: true,
      selected: undefined,
      sortOrder: 0,
      store: null,
      tid: 0,
      type: "BOOKEND_DESIGN_TOP",
    },
  ],
};

const alterationActions = [
  {
    text: "Shorten",
    icon: "mdi-arrow-expand-up",
    iconSize: 18,
    style: "margin-left: 2px",
  },
  {
    text: "Lengthen",
    icon: "mdi-arrow-expand-down",
    iconSize: 18,
    style: "margin-left: 2px",
  },
  {
    text: "Take in",
    icon: "mdi-format-horizontal-align-center",
    iconSize: 22,
    style: "margin-top: -3px",
  },
  {
    text: "Let Out",
    icon: "mdi-arrow-expand-horizontal",
    iconSize: 22,
    style: "margin-top: -2px",
  },
  {
    text: "Take Up",
    icon: "mdi-arrow-collapse-up",
    iconSize: 18,
    style: "margin-left: 2px",
  },
  {
    text: "Lower",
    icon: "mdi-arrow-collapse-down",
    iconSize: 18,
    style: "margin-left: 2px",
  },
  {
    text: "Add",
    icon: "mdi-plus",
    iconSize: 25,
    style: "margin-left: -1px; margin-top:-5px",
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
    text: "Other",
    // icon: "mdi-reload",
    // iconSize: 22,
    // style: "margin-top: -1px; margin-left: 4px",
  },
];

const getNumericConv = (v, manuData) => {
  if (isNullish(v) || v === "") {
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
    return (v * 0.393701).toFixed(2);
  }
};

const getNumericAllowanceConv = (v, manuData) => {
  if (isNullish(v) || v === "" || v === "#") {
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
      first = (first * 0.393701).toFixed(2);
    }
    if (second) {
      second = (second * 0.393701).toFixed(2);
    }
  }
  return {
    value: `${first}#${second}`,
    digit: unit == 0 ? 1 : 2,
  };
};

const getTryonSizeConv = (v, manuData) => {
  if (isNullish(v) || v === "" || v === "#") {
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
      first = (first * 0.393701).toFixed(2);
    }
    if (second) {
      second = (second * 0.393701).toFixed(2);
    }
  }
  return {
    value: `${first}#${second}`,
    digit: unit == 0 ? 1 : 2,
  };
};

const getAlterationConv = (v, manuData) => {
  if (isNullish(v) || v === "" || v === "#") {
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
      second = (second * 0.393701).toFixed(2);
    }
  }
  return `${first}#${second}`;
};

export {
  SEP_HEIGHT,
  SEP_WEIGHT,
  checkLastSectionField,
  convertMeasurementTemplates,
  isNotNullish,
  isNullish,
  getParsedJson,
  getTryonValues,
  getAllowance,
  isHideFixed,
  inputTypeMap,
  formInputRules,
  filters,
  fractions,
  stateAbbrs,
  garmentStatuses,
  orderStatuses,
  importantStatuses,
  invalidStatus,
  alterationActions,
  convertSpecialStatus,
  updateDisplayName,
  isEmptyNote,
  formatFabricLength,
  formatFabricLengthForAttrs,
  formatFabricLengthForAlterations,
  getValues,
  generateLogicString,
  parseLogicString,
  isVisibleField,
  isVisibleFieldForForm,
  getLogicFieldId,
  checkVisibleFields,
  filterSectionFields,
  checkEmpty,
  times,
  am_pm,
  timezones,
  PREFIX_CLOUDINARY,
  SECOND_FABRIC,
  LONG_TAP_TIMEOUT,
  getNumericConv,
  getNumericAllowanceConv,
  getTryonSizeConv,
  getAlterationConv,
};
