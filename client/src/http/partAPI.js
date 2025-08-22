import $api from './axiosAuth';

export const createPart = async (name, price) => {
  const { data } = await $api.post('api/part', { name, price });
  return data;
};

export const fetchParts = async () => {
  const { data } = await $api.get('api/part');
  return data;
};

export const fetchOnePart = async (id) => {
  const { data } = await $api.get(`api/part/${id}`);
  return data;
};

export const updatePart = async (id, name, price) => {
  const { data } = await $api.put(`api/part/${id}`, { name, price });
  return data;
};

export const deletePart = async (id) => {
  const { data } = await $api.delete(`api/part/${id}`);
  return data;
};
