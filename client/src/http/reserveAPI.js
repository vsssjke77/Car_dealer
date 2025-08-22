import $api from './axiosAuth';

export const createReserve = async (start_date, end_date, user_id, car_id) => {
  const { data } = await $api.post('api/reserve', {
    start_date,
    end_date,
    user_id,
    car_id,
  });
  return data;
};

export const fetchAllReserves = async () => {
  const { data } = await $api.get('api/reserve');
  return data;
};

export const fetchReservesForUser = async (user_id) => {
  const { data } = await $api.get(`api/reserve?user_id=${user_id}`);
  return Array.isArray(data) ? data : []; // ← вот это защищает
};

export const fetchReservesForCar = async (car_id) => {
  const { data } = await $api.get(`api/reserve?car_id=${car_id}`);
  return data;
};


export const updateReserve = async (id, start_date, end_date) => {
    const {data} = await $api.put('api/reserve/' + id, { start_date, end_date });
    return data;
};

export const setReserveCompleted = async (id) => {
    const { data } = await $api.patch(`api/reserve/${id}/complete`);
    return data;
};

export const deleteReserve = async (id) => {
  const { data } = await $api.delete(`api/reserve/${id}`);
  return data;
};
