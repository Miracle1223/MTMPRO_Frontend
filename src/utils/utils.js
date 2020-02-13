const isNotNullish = function(v) {
  return v !== null && v !== undefined;
};

const inputTypeMap = {
  NUMERIC: "Numeric",
  ALPHA_NUM: "Alphanumeric",
  TEXT: "Long Text",
  SINGLE_SELECT: "Single Select",
  MULTI_SELECT: "Multi Select",
  BOOLEAN: "Boolean"
};

export { isNotNullish, inputTypeMap };
