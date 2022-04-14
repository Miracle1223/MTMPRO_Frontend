const isNotNullish = function (v) {
  return v !== null && v !== undefined;
};
const isNullish = function (v) {
  return v === null || v === undefined;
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

const inputTypeMap = {
  NUMERIC: "Number",
  ALPHA_NUM: "Text",
  TEXT: "Text Area",
  SINGLE_SELECT: "Single Select",
  MULTI_SELECT: "Multi Select",
  BOOLEAN: "Checkbox",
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
    return pattern.test(value) || "Invalid e-mail.";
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
      return "Need By";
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
  isSelected(value) {
    const { inputType } = value || {};
    let returnVal = "";
    let stripedVal = "";
    if (value.name == "source") {
      return value.selected_name;
    }

    if (value && value.selected) {
      switch (inputType) {
        case "BOOLEAN":
          returnVal = value.selected ? "yes" : "no";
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
          returnVal = value.selected;
          break;
        case "IMAGE":
          returnVal = value.selected ? "selected" : "";
          break;
        case "NUMERIC":
          returnVal = value.selected;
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
      return (returnVal = value.selected ? "yes" : "no");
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
  { name: "New", color: "#4b7c77", icon: "mdi-hexagram" },
  {
    name: "Garment Submitted",
    color: "#353f54",
    icon: "mdi-email-check-outline",
  },
  {
    name: "Fabric Ordered",
    color: "#363f57",
    icon: "mdi-clipboard-check-outline",
  },
  { name: "Fabric Shipped", color: "#363f57", icon: "mdi-cube-send" },
  { name: "In Production", color: "#596679", icon: "mdi-content-cut" },
  {
    name: "In Rush Production",
    color: "#672635",
    icon: "mdi-clock-alert-outline",
  },
  { name: "Shipped from Mfr", color: "#333333", icon: "mdi-airplane" },
  {
    name: "Received at Store",
    color: "#25363e",
    icon: "mdi-package-variant",
  },
  {
    name: "Fitting Scheduled",
    color: "#333333",
    icon: "mdi-calendar",
  },
  {
    name: "Second Fitting Shipped to Mfr",
    color: "#333333",
    icon: "mdi-package-variant-closed",
    prependIcon: "mdi-numeric-2",
  },
  {
    name: "Second Fitting in Production",
    color: "#333333",
    icon: "mdi-content-cut",
    prependIcon: "mdi-numeric-2",
  },
  {
    name: "Second Fitting Shipped from Mfr",
    color: "#333333",
    icon: "mdi-airplane",
    prependIcon: "mdi-numeric-2",
  },
  {
    name: "Second Fitting Received at Store",
    color: "#516658",
    icon: "mdi-package-variant",
    prependIcon: "mdi-numeric-2",
  },
  { name: "In Alterations", color: "#887227", icon: "mdi-tag-outline" },
  {
    name: "Alterations Complete",
    color: "#958550",
    icon: "mdi-tag-text-outline",
  },
  {
    name: "Shipped to Client",
    color: "#333333",
    icon: "mdi-truck-check",
  },
  {
    name: "Delivered to Client",
    color: "#397652",
    icon: "mdi-check-bold",
  },
  { name: "Issue", color: "#82041a", icon: "mdi-alert" },
  // { name: "Question", color: "#9c3f21", icon: "mdi-help-rhombus" },
  { name: "Hold", color: "#333333", icon: "mdi-pause" },
  { name: "Cancelled", color: "#333333", icon: "mdi-cancel" },
];

const importantStatuses = [
  "New",
  "Garment Submitted",
  "Issue",
  "Delivered to Client",
];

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

const PREFIX_CLOUDINARY = "http://res.cloudinary.com/mtmpro-dev/image/upload/";
const GARMENT_CARD_IMAGE = {
  width: 800,
  height: 100,
};

export {
  isNotNullish,
  isNullish,
  inputTypeMap,
  formInputRules,
  filters,
  stateAbbrs,
  garmentStatuses,
  importantStatuses,
  updateDisplayName,
  isEmptyNote,
  formatFabricLength,
  PREFIX_CLOUDINARY,
  GARMENT_CARD_IMAGE,
};
