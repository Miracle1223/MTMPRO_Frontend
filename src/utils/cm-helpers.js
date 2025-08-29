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
export const normalizeLinkedRow = (row = {}, storeId) => {
  // --- showName logic ---
  let showName = 'Master Form';
  const manu = row?.field?.parentManufacturer;
  if (manu) {
    if (Array.isArray(manu.displayName) && manu.displayName.length) {
      const match = manu.displayName.find((ele) => ele.storeId === storeId);
      if (match?.displayName) {
        showName = match.displayName;
      }
    }
    if (!showName || showName === 'Master Form') {
      showName = manu.name || 'Master Form';
    }
  }

  // --- garmentType logic ---
  const garmentType = row?.field?.parentGarmentType?.name ?? 'NA';

  // --- profileName logic ---
  const profileName =
    row?.mastermeasurement?.length &&
    row.mastermeasurement[0]?.customerProfile?.name
      ? row.mastermeasurement[0].customerProfile.name
      : '';

  return {
    ...row,
    value:
      row?.value ??
      row?.selected ??
      row?.measurementValue ??
      row?.fieldValue ??
      row?.currentValue ??
      '',
    showName,
    garmentType,
    fieldName: row?.field?.name ?? '',
    profileName,
    selected: false, // always reset as in original
    defaultName: row?.defaultName ?? '',
    isMeasurementProfileEnabled:
      row?.isMeasurementProfileEnabled ??
      row?.profileEnabled ??
      row?.isProfileEnabled ??
      false,
  };
};
