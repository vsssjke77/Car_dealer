import $api from "./axiosAuth";
import {jwtDecode} from "jwt-decode";

/**
 * Регистрация нового пользователя
 */
export const registration = async (
    username,
    password,
    role,
    first_name,
    last_name,
    email,
    phone
) => {
    const {data} = await $api.post("api/user/registration", {
        username,
        password,
        role,
        first_name,
        last_name,
        email,
        phone,
    });
    sessionStorage.setItem("accessToken", data.token);

    return jwtDecode(data.token);
};

/**
 * Вход в аккаунт
 */
export const login = async (username, password) => {
    const {data} = await $api.post("api/user/login", {username, password});
    sessionStorage.setItem("accessToken", data.token);
    return jwtDecode(data.token);
};

/**
 * Проверка авторизации (и получение данных)
 */
export const check = async () => {
    try {
        const { data } = await $api.get("api/user/auth");
        sessionStorage.setItem("accessToken", data.token);
        return {
            id: data.id,
            username: data.username,
            role: data.role,
            first_name: data.first_name,
            last_name: data.last_name,
            email: data.email,
            phone: data.phone,
        };
    } catch (e) {
        throw new Error(e.response?.data?.message || "Ошибка при аутентификации");
    }
};

/**
 * Проверка текущего пароля перед редактированием
 */
export const checkPassword = async (userId, password) => {
    try {
        const response = await $api.post("/api/user/check-password", {
            user_id: userId,
            password: password,
        });
        return response.data.isValid;
    } catch (error) {
        console.error("Ошибка при проверке пароля:", error);
        return false;
    }
};

/**
 * Обновление информации о пользователе
 */
export const edit = async (
    user_id,
    username,
    password,
    first_name,
    last_name,
    email,
    phone
) => {
    try {
        const {data} = await $api.put("api/user/edit", {
            user_id,
            username,
            password,
            first_name,
            last_name,
            email,
            phone,
        });
        if (data?.token) {
            sessionStorage.setItem("accessToken", data.token);
        }
        return jwtDecode(data.token);
    } catch (error) {
        console.error("Ошибка при изменении данных пользователя:", error);
        throw error;
    }
};

/**
 * Выход из аккаунта
 */
export const logout = async (user) => {
    try {
        await $api.post("/api/user/logout");
    } catch (e) {
        console.warn("Ошибка при logout:", e.message);
    }

    sessionStorage.removeItem("accessToken");
    user.setUser({});
    user.setIsAuth(false);
    user.setId(undefined);
    user.setRole("");
};
