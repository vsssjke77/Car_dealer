import $api from './axiosAuth';

export const createModel = async (title, brand_id) => {
  const { data } = await $api.post('api/model', { title, brand_id });
  return data;
};

export const fetchModels = async () => {
  const { data } = await $api.get('api/model');
  return data;
};

export const fetchModelsForBrand = async (brand_id) => {
  const { data } = await $api.get(`api/model?brand_id=${brand_id}`);
  return data;
};

export const updateModel = async (id, title, brand_id) => {
  const { data } = await $api.put(`api/model/${id}`, { title, brand_id });
  return data;
};

export const deleteModel = async (id) => {
  const { data } = await $api.delete(`api/model/${id}`);
  return data;
};
