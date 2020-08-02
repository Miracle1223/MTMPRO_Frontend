const isNotNullish = function(v) {
  return v !== null && v !== undefined;
};
const isNullish = function(v) {
  return v === null || v === undefined;
};

const inputTypeMap = {
  NUMERIC: "Numeric",
  ALPHA_NUM: "Alphanumeric",
  TEXT: "Long Text",
  SINGLE_SELECT: "Single Select",
  MULTI_SELECT: "Multi Select",
  BOOLEAN: "Boolean",
  IMAGE: "Image"
};

const formInputRules = {
  required: val =>
    ((val && val.toString()) || "").length > 0 || "This field is required",
  imgRequired: val => Boolean(val && val.name) || "Image required",
  phone: value => {
    if (value === "" || !value) return true;
    const pattern = /^\D?(\d{3})\D?\D?(\d{3})\D?(\d{4})$/;
    return pattern.test(value) || "Invalid phone number";
  },
  email: value => {
    if (value === "" || !value) return true;
    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return pattern.test(value) || "Invalid e-mail.";
  },
  zip: value => {
    if (value === "" || !value) return true;
    const pattern = /^\d{5}$/;
    return pattern.test(value) || "Invalid ZIP Code";
  },
  website: value => {
    if (value === "" || !value) return true;
    //eslint-disable-next-line
    const pattern = /(http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/;
    return pattern.test(value) || "Invalid url";
  }
};

const filters = {
  emptify(v) {
    return isNotNullish(v) ? v : "--";
  },
  name(cust) {
    if (isNullish(cust)) return "--";
    return `${cust.firstName} ${cust.middleName ? cust.middleName + " " : ""} ${
      cust.lastName
    }`;
  },
  filteredDate(date) {
    if (isNullish(date)) return "--";
    const a = date.split("T")[0];
    const d = a.split("-")[2];
    const m = a.split("-")[1];
    const y = a.split("-")[0];
    return `${m}/${d}/${y}`;
  },
  isSelected(value) {
    const valType = typeof value.selected;
    if (value && value.selected) {
      if (
        valType === "object" &&
        Object.keys(value.selected).length &&
        value.inputType !== "IMAGE"
      ) {
        return "Selected";
      }
      if (
        valType === "object" &&
        value.inputType === "IMAGE" &&
        value.selected.size
      ) {
        return "Selected";
      }
      if (valType === "boolean" && value.selected) {
        return "Selected";
      }
      if (valType === "number" && value.selected > 0) {
        return "Selected";
      }
      if (valType === "string" && value.selected) {
        return "Selected";
      }
      return "--";
    } else if (
      value &&
      value.inputType === "SINGLE_SELECT" &&
      value.selected === 0
    ) {
      return "Selected";
    } else {
      return "--";
    }
  }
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
  "WY"
];

export {
  isNotNullish,
  isNullish,
  inputTypeMap,
  formInputRules,
  filters,
  stateAbbrs
};
