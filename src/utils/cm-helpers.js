// cm-helpers.js
export const isEmpty = (v) =>
  v === null || v === undefined || v === '' || v === '#';

export const toBase = (v) => String(v ?? '').split('#')[0];

export const toNum = (v) => {
  if (isEmpty(v)) return null;
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isNaN(n) ? null : n;
};

export const floatEq = (a, b) => Math.abs(a - b) < 1e-6;

// Keep row fields consistent for UI/sorting if server returns varying shapes
// Only change needed: ensure each row exposes a `.value` used by the banner/mixin
export const normalizeLinkedRow = (row = {}) => ({
  ...row,
  value:
    row?.value ??
    row?.selected ??
    row?.measurementValue ??
    row?.fieldValue ??
    row?.currentValue ??
    '',
  showName:
    row?.showName ??
    row?.manufacturerName ??
    row?.manufacturer?.showName ??
    row?.manufacturer?.name ??
    row?.brand?.name ??
    '',
  garmentType:
    row?.garmentType ??
    row?.garmentTypeName ??
    row?.garment?.name ??
    row?.garmentType?.name ??
    '',
  fieldName:
    row?.fieldName ?? row?.field?.name ?? row?.measurementFieldName ?? '',
  profileName: row?.profileName ?? '',
  defaultName: row?.defaultName ?? '',
  isMeasurementProfileEnabled:
    row?.isMeasurementProfileEnabled ??
    row?.profileEnabled ??
    row?.isProfileEnabled ??
    false,
});
