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
      const fieldOptions = Array.isArray(curField.options)
        ? curField.options
        : Array.isArray(curField.field?.options)
        ? curField.field.options
        : null;
      if (!fieldOptions) {
        console.warn(
          '[logicUtils] MULTI_SELECT: curField has no options array',
          {
            fieldName: curField.name,
            fieldId: curField.id || curField.fieldId,
            inputType: curField.inputType,
            selectedOpt: opt,
            isLocked: curField.locked,
          }
        );
        if (curField.locked) return true;
        return false;
      }
      const trimmedOptValue = opt.value?.trim();
      const curOption =
        fieldOptions.find((o) => o.value?.trim() === trimmedOptValue) ||
        (opt.mfCode &&
          fieldOptions.find((o) => o.mfCode && o.mfCode === opt.mfCode));
      if (!curOption) {
        console.warn(
          '[logicUtils] MULTI_SELECT: selected option not found in field options',
          {
            fieldName: curField.name,
            fieldId: curField.id || curField.fieldId,
            selectedOptValue: opt.value,
            selectedOptMfCode: opt.mfCode,
            availableOptions: fieldOptions.map((o) => ({
              id: o.id,
              value: o.value,
              mfCode: o.mfCode,
            })),
            fieldOptions: obj.fieldOptions,
            isLocked: curField.locked,
          }
        );
        // For locked garments, the option may have been removed from the field
        // definition after locking. We can't evaluate the condition, so default
        // to visible to avoid a blank style section.
        if (curField.locked) return true;
      }
      return obj.fieldOptions.some(
        (fieldOpt) =>
          fieldOpt == trimmedOptValue ||
          fieldOpt == opt.value ||
          fieldOpt == curOption?.id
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
    let curOption;
    const singleFieldOptions = Array.isArray(curField.options)
      ? curField.options
      : Array.isArray(curField.field?.options)
      ? curField.field.options
      : null;
    if (!singleFieldOptions) {
      console.warn(
        '[logicUtils] SINGLE_SELECT: curField has no options array',
        {
          fieldName: curField.name,
          fieldId: curField.id || curField.fieldId,
          inputType: curField.inputType,
          selectedValue: option?.value ?? option,
          isLocked: curField.locked,
        }
      );
      if (curField.locked) return true;
    } else {
      curOption = singleFieldOptions.find(
        (o) => o.value?.trim() == option.value?.trim()
      );
      if (!curOption) {
        console.warn(
          '[logicUtils] SINGLE_SELECT: selected option not found in field options',
          {
            fieldName: curField.name,
            fieldId: curField.id || curField.fieldId,
            selectedValue: option?.value ?? option,
            availableOptions: singleFieldOptions.map((o) => ({
              id: o.id,
              value: o.value,
              mfCode: o.mfCode,
            })),
            fieldOptions: obj.fieldOptions,
            isLocked: curField.locked,
          }
        );
        if (curField.locked) return true;
      }
    }
    const trimmedOptionValue = option.value?.trim() ?? option;
    return obj.fieldOptions.some(
      (fieldOpt) =>
        fieldOpt == trimmedOptionValue ||
        fieldOpt == option.value ||
        fieldOpt == curOption?.id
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
  const individualConditionResults = obj.option.map((opt) => {
    const curField = fields.find((f) => f.id == opt.fieldId);
    let bConditionMatchedValue = false;

    if (curField) {
      bConditionMatchedValue = checkConditionForForm(curField, opt);
    }
    // `conditionMet` is true if the "is" or "is not" requirement is satisfied.
    return opt.isChosen === 1 || opt.isChosen === 3
      ? bConditionMatchedValue
      : !bConditionMatchedValue;
  });

  if (individualConditionResults.length === 0) {
    return true; // No conditions, so default visibility (which is true here)
  }

  // Combine the individual condition results using AND/OR logic with correct precedence.
  // Initialize with the result of the first condition.
  let combinedConditionsResult = false;
  let currentAndGroupResult = individualConditionResults[0]; // Holds result of the current AND chain

  // Iterate through the options starting from the second one to apply relations.
  for (let i = 1; i < obj.option.length; i++) {
    const relation = obj.option[i].relation; // `true` for AND, `false` for OR.
    const currentConditionTruth = individualConditionResults[i];

    if (relation === true) {
      currentAndGroupResult = currentAndGroupResult && currentConditionTruth;
    } else {
      combinedConditionsResult =
        combinedConditionsResult || currentAndGroupResult;
      currentAndGroupResult = currentConditionTruth;
    }
  }

  combinedConditionsResult = combinedConditionsResult || currentAndGroupResult;

  return obj.isVisible ? !combinedConditionsResult : combinedConditionsResult;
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
