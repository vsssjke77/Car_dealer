import $api from './axiosAuth';

export const createCar = async (car) => {
  const { data } = await $api.post('api/car', car);
  return data;
};

export const fetchCars = async () => {
  const { data } = await $api.get('api/car'); // публичный, но токен не добавится если его нет
  return data;
};

export const fetchCarsForUser = async (user_id) => {
  const { data } = await $api.get(`api/car?user_id=${user_id}`);
  return data;
};

export const fetchOneCar = async (id) => {
  const { data } = await $api.get(`api/car/${id}`);
  return data;
};

export const updateCar = async (id, car) => {
  const { data } = await $api.put(`api/car/${id}`, car);
  return data;
};

export const deleteCar = async (id, car) => {
  const { data } = await $api.delete(`api/car/${id}`, { data: car });
  return data;
};
