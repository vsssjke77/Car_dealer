import $api from './axiosAuth';

// Создание обслуживания
export const createMaintenance = async (install_date, count, car_id) => {
  const { data } = await $api.post("api/maintenance", { install_date, count, car_id });
  return data;
};

// Обновление обслуживания
export const updateMaintenance = async (id) => {
  const { data } = await $api.put(`api/maintenance/${id}`);
  return data;
};

// Удаление обслуживания
export const deleteMaintenance = async (id) => {
  const { data } = await $api.delete(`api/maintenance/${id}`);
  return data;
};

// Получить все ТО
export const fetchMaintenances = async () => {
  const { data } = await $api.get("api/maintenance");
  return data;
};

// Получить ТО для конкретной машины
export const fetchMaintenancesForCar = async (car_id) => {
  const { data } = await $api.get(`api/maintenance?car_id=${car_id}`);
  return data;
};

// Получить детали для конкретного обслуживания
export const fetchPartsForMaintenance = async (id) => {
  const { data } = await $api.get(`api/maintenance/${id}/parts`);
  return data;
};

// Привязать деталь к ТО
export const addPartToMaintenance = async (maintenanceId, partId, quantity) => {
  const { data } = await $api.post(`api/maintenance/${maintenanceId}/add-part`, {
    partId,
    quantity
  });
  return data;
};

// Удалить деталь из ТО
export const removePartFromMaintenance = async (maintenanceId, partId) => {
  const { data } = await $api.post("api/maintenance/remove-part", {
    maintenanceId,
    partId
  });
  return data;
};
