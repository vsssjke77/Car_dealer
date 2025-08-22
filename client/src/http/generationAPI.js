import $api from './axiosAuth';

export const createGeneration = async ({ title, modelId, startYear, endYear }) => {
  const { data } = await $api.post('api/generation', {
    title,
    model_id: modelId,
    start_year: startYear,
    end_year: endYear
  });
  return data;
};

export const fetchGenerations = async () => {
  const { data } = await $api.get('api/generation');
  return data;
};

export const fetchGenerationsForModel = async (model_id) => {
  const { data } = await $api.get(`api/generation?model_id=${model_id}`);
  return data;
};

export const updateGeneration = async (id, { title, modelId, startYear, endYear }) => {
  const { data } = await $api.put(`api/generation/${id}`, {
    title,
    model_id: modelId,
    start_year: startYear,
    end_year: endYear
  });
  return data;
};

export const deleteGeneration = async (id) => {
  const { data } = await $api.delete(`api/generation/${id}`);
  return data;
};
