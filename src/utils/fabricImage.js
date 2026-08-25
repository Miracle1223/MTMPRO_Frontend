// Id of a garment's 'fabric image' field from a garment-form response: the
// first match across a single or composite garment type, so it lines up with
// the seeded/displayed row. Null when there is none.
export const resolveFabricImageFieldId = (formData) => {
  const garmentTypes =
    formData && formData.garmentType
      ? [formData.garmentType]
      : formData && formData.compositeGarmentType
      ? formData.compositeGarmentType.garmentTypeData || []
      : [];
  for (const gt of garmentTypes) {
    const match = (gt.childFields || []).find(
      (el) => el.name === 'fabric image' && el.type === 'BOOKEND_DESIGN_TOP'
    );
    if (match) return match.id;
  }
  return null;
};

// True when a Cloudinary URL sits on a non-image field: a fabric image misfiled
// onto (e.g.) the garment-number field. Cloudinary-specific so an ordinary
// pasted link is left alone.
export const isMisplacedUploadUrl = (value, inputType) =>
  inputType !== 'IMAGE' &&
  typeof value === 'string' &&
  /res\.cloudinary\.com/.test(value);
