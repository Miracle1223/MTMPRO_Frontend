const checkCondition = (curField, obj) => {
  const index =
    curField.selectedItem ||
    (curField.inputType != 'MULTI_SELECT' && curField.value) ||
    (curField.inputType == 'MULTI_SELECT' && curField.value);
  if (curField.inputType == 'BOOLEAN') {
    const value = index == 'true' || index == true ? 'Yes' : 'No';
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
        field.selectedItem = '';
      } else {
        field.selected = '';
      }
    }
  });
};

const checkConditionForForm = (curField, obj) => {
  const index = curField.selected;
  if (curField.inputType == 'BOOLEAN') {
    const value = index == 'true' || index == true ? 'Yes' : 'No';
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
  optionName = '',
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

  if (res.isChosen === 3) {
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
    res.optionName = obj[4] || '';
  }
  return res;
};

export {
  generateLogicString,
  parseLogicString,
  isVisibleField,
  isVisibleFieldForForm,
  checkVisibleFields,
};
