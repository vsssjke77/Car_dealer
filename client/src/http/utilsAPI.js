import $api from "./axiosAuth";

export const fetchDeletionSummary = async (type, id) => {
  const { data } = await $api.get('/api/utils/deletion-summary', {
    params: { type, id }
  });
  return data;
};