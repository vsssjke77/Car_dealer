import $api from './axiosAuth'; // заменили $authHost и $host

export const createBrand = async (title) => {
  const { data } = await $api.post('api/brand', { title });
  return data;
};

export const fetchBrands = async () => {
  const { data } = await $api.get('api/brand'); // публичный, но $api сам не добавит токен, если его нет
  return data;
};

export const updateBrand = async (id, title) => {
  const { data } = await $api.put(`api/brand/${id}`, { title });
  return data;
};

export const deleteBrand = async (id) => {
  const { data } = await $api.delete(`api/brand/${id}`);
  return data;
};
