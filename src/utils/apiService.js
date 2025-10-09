import { http } from '@/plugins/http';

export async function createSectionField(fieldData) {
  if (!fieldData.parentGarmentTypeId)
    throw new Error('Please referesh the page and try again.');

  const options = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const response = await http.post('/field', fieldData, options);
  return response;
}

export async function createField(fieldData) {
  if (!fieldData.parentGarmentTypeId && !fieldData.isTopField) {
    throw new Error('Please referesh the page and try again.');
  }

  const options = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  const response = await http.post('/field', fieldData, options);
  return response;
}
