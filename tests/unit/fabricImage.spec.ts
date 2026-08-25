import {
  resolveFabricImageFieldId,
  isMisplacedUploadUrl,
} from '@/utils/fabricImage';

// The upload must target the FIRST fabric-image field, matching the seeded and
// displayed row.
describe('resolveFabricImageFieldId', () => {
  const fabricImage = (id: number) => ({
    id,
    name: 'fabric image',
    type: 'BOOKEND_DESIGN_TOP',
  });

  it('returns the field id for a single garment type', () => {
    const data = { garmentType: { childFields: [fabricImage(11)] } };
    expect(resolveFabricImageFieldId(data)).toBe(11);
  });

  it('finds the field on a composite component', () => {
    const data = {
      compositeGarmentType: {
        garmentTypeData: [
          { childFields: [{ id: 1, name: 'lapel', type: 'DESIGN_OPTION' }] },
          { childFields: [fabricImage(22)] },
        ],
      },
    };
    expect(resolveFabricImageFieldId(data)).toBe(22);
  });

  it('returns the first fabric-image field when a composite has several', () => {
    const data = {
      compositeGarmentType: {
        garmentTypeData: [
          { childFields: [fabricImage(33)] },
          { childFields: [fabricImage(44)] },
        ],
      },
    };
    expect(resolveFabricImageFieldId(data)).toBe(33);
  });

  it('returns null when the form has no fabric-image field', () => {
    const data = {
      garmentType: {
        childFields: [
          { id: 5, name: 'photo 1', type: 'BOOKEND_DESIGN_BOTTOM' },
          { id: 6, name: 'lapel', type: 'DESIGN_OPTION' },
        ],
      },
    };
    expect(resolveFabricImageFieldId(data)).toBeNull();
  });

  it('returns null for an empty or missing form', () => {
    expect(resolveFabricImageFieldId(null)).toBeNull();
    expect(resolveFabricImageFieldId({})).toBeNull();
  });
});

// A Cloudinary URL on a non-image field is a misfiled fabric image; ordinary
// links are left alone.
describe('isMisplacedUploadUrl', () => {
  it('flags a URL on a non-image field', () => {
    expect(
      isMisplacedUploadUrl(
        'http://res.cloudinary.com/mtmpro/x.jpg',
        'ALPHA_NUM'
      )
    ).toBe(true);
  });

  it('allows a URL on an image field', () => {
    expect(
      isMisplacedUploadUrl('https://res.cloudinary.com/mtmpro/x.jpg', 'IMAGE')
    ).toBe(false);
  });

  it('allows an ordinary value on a non-image field', () => {
    expect(isMisplacedUploadUrl('JTP-5113-1', 'ALPHA_NUM')).toBe(false);
  });

  it('allows a non-Cloudinary link on a non-image field', () => {
    expect(
      isMisplacedUploadUrl('https://example.com/reference', 'ALPHA_NUM')
    ).toBe(false);
  });

  it('ignores non-string values', () => {
    expect(isMisplacedUploadUrl(3, 'NUMBER')).toBe(false);
    expect(isMisplacedUploadUrl(null, 'ALPHA_NUM')).toBe(false);
  });
});
