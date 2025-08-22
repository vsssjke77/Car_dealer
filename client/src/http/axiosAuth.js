import axios from 'axios';
import {logout} from './userAPI';
import {toast} from "react-toastify";

let userStore = null;

export const setUserStore = (store) => {
    userStore = store;
};

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const $api = axios.create({
    baseURL: API_URL,
    withCredentials: true,
});

$api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

$api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const {data} = await axios.post(`${API_URL}api/user/refresh`, {}, {withCredentials: true});
                sessionStorage.setItem('accessToken', data.token);
                originalRequest.headers.Authorization = `Bearer ${data.token}`;
                return $api(originalRequest);
            } catch (refreshError) {
                sessionStorage.removeItem('accessToken');
                if (userStore) {
                    await logout(userStore);
                }
                toast.info('Ваша сессия закончилась. Вам необходимо авторизоваться повторно!');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 1000);
                return Promise.resolve({data: null});
            }
        }
        return Promise.reject(error);
    }
);

export default $api;
