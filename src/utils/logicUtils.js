const checkCondition = (curField, obj) => {
  const selectedOptionIndex =
    curField.selectedItem ||
    (curField.inputType != 'MULTI_SELECT' && curField.value) ||
    (curField.inputType == 'MULTI_SELECT' && curField.value);

  if (curField.inputType == 'BOOLEAN') {
    const value =
      selectedOptionIndex == 'true' || selectedOptionIndex == true
        ? 'Yes'
        : 'No';
    if (obj.isChosen == 2 && !value) {
      return true;
    }
    return obj.fieldOptions.some((opt) => opt == value);
  }

  if (Array.isArray(selectedOptionIndex)) {
    const options = selectedOptionIndex;
    if (obj.isChosen == 2 && !options.length) {
      return true;
    }
    return options.some((opt) => {
      const curOption = curField.options.find((o) => o.value === opt.value);
      return obj.fieldOptions.some(
        (fieldOpt) => fieldOpt == opt.value || fieldOpt == curOption.id
      );
    });
  } else {
    const option = selectedOptionIndex;
    if (obj.isChosen == 2 && !option) {
      return true;
    }
    if (!option) {
      return false;
    }
    let curOption = [];
    if (curField.options) {
      curOption = curField.options.find((o) => o.value == option.value);
    }
    return obj.fieldOptions.some(
      (fieldOpt) => fieldOpt == option.value || fieldOpt == curOption?.id
    );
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
  let lastRes = true;
  const res = obj.option.map((opt) => {
    let resp;
    const curField = fields.find((f) =>
      f.locked ? f.fieldId == opt.fieldId : f.id == opt.fieldId
    );
    if (curField) {
      const bCondition = checkCondition(curField, opt);
      if (bCondition) {
        resp =
          opt.isChosen === 1 || opt.isChosen === 3
            ? !obj.isVisible
            : obj.isVisible;
      } else {
        resp =
          opt.isChosen === 1 || opt.isChosen === 3
            ? obj.isVisible
            : !obj.isVisible;
      }
    }
    let result = opt.relation ? resp && lastRes : resp;
    lastRes = resp;
    return {
      result,
      relation: opt.relation,
    };
  });

  // Filter out the false relation followed by true relation
  const filteredRes = res.filter((opt, index, arr) => {
    return !(opt.relation === false && arr[index + 1]?.relation === true);
  });
  return filteredRes.some((res) => res.result);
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
  const selectedOptionIndex = curField.selected;
  if (curField.inputType == 'BOOLEAN') {
    const value =
      selectedOptionIndex == 'true' || selectedOptionIndex == true
        ? 'Yes'
        : 'No';
    if (obj.isChosen == 2 && !value) {
      return true;
    }
    return obj.fieldOptions.some((opt) => opt == value);
  }

  if (Array.isArray(selectedOptionIndex)) {
    const options = selectedOptionIndex
      .map(
        (i) =>
          curField.options[i] ||
          curField.options.find((option) => option.id === i)
      )
      .filter((o) => o);
    if (obj.isChosen == 2 && !options.length) {
      return true;
    }
    return options.some((opt) =>
      obj.fieldOptions.some(
        (fieldOpt) => fieldOpt == opt.value || fieldOpt == opt.id
      )
    );
  } else {
    let option = null;
    if (typeof selectedOptionIndex == 'number') {
      if (
        selectedOptionIndex < 0 ||
        selectedOptionIndex >= curField.options.length
      ) {
        option = curField.options.find(
          (option) => option.id === selectedOptionIndex
        );
      } else {
        option = curField.options[selectedOptionIndex];
      }
    } else {
      option = curField.options.find((o) => o.value == selectedOptionIndex);
    }
    if (obj.isChosen == 2 && !option) {
      return true;
    }
    if (!option) {
      return false;
    }
    return obj.fieldOptions.some(
      (fieldOpt) => fieldOpt == option.value || fieldOpt == option.id
    );
  }
};

const isVisibleFieldForForm = (isLogicField, field, fields) => {
  if (!isLogicField || !field.logic) {
    return true;
  }
  const obj = parseLogicString(field.logic);
  if (obj.option.length === 0) {
    return true;
  }
  let lastRes = true;
  const res = obj.option.map((opt) => {
    let resp;
    const curField = fields.find((f) => f.id == opt.fieldId);
    if (curField) {
      const bCondition = checkConditionForForm(curField, opt);
      if (bCondition) {
        resp =
          opt.isChosen === 1 || opt.isChosen === 3
            ? !obj.isVisible
            : obj.isVisible;
      } else {
        resp =
          opt.isChosen === 1 || opt.isChosen === 3
            ? obj.isVisible
            : !obj.isVisible;
      }
    }
    let result = opt.relation ? resp && lastRes : resp;
    lastRes = resp;
    return {
      result,
      relation: opt.relation,
    };
  });
  const filteredRes = res.filter((opt, index, arr) => {
    return !(opt.relation === false && arr[index + 1]?.relation === true);
  });
  return filteredRes.some((res) => res.result);
};

const generateLogicString = function ({ isVisible, isAlwaysVisible, option }) {
  const arr = [isVisible, isAlwaysVisible, option];
  return JSON.stringify(arr);
};

const parseLogicString = function (str) {
  let obj = null;
  try {
    obj = JSON.parse(str) || [];
  } catch (err) {
    obj = [];
  }
  const res = {
    isVisible: obj[0] === true,
  };
  if (!Array.isArray(obj[2])) {
    let option = {};
    option.fieldId = obj[3] || 0;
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
        data = obj[4] ? [obj[4]] : [];
      }
    }
    option.fieldOptions = data;
    option.relation = false;
    (option.isChosen = !obj[1]
      ? 1
      : obj[1] === true
      ? 1
      : obj[1] === false
      ? 2
      : 1),
      (res.option = [option]);
    res.isAlwaysVisible = !!obj[2];
  } else {
    res.isAlwaysVisible = !!obj[1];
    res.option = obj[2];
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
