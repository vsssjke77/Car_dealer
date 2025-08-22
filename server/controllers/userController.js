const ApiError = require('../error/ApiError');
const { generateTokens, hashPassword, comparePassword} = require('../utils/authUtils');
const jwt = require('jsonwebtoken');
const {User} = require('../models/models');

const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPhone = (phone) =>
    /^\+?[0-9]{10,15}$/.test(phone);


class UserController {
    async registration(req, res, next) {
        const {username, password, role, first_name, last_name, email, phone} = req.body;

        // Полная валидация
        if (!username || !password || !first_name || !last_name || !email || !phone) {
            return next(ApiError.badRequest("Заполните все поля: username, password, first_name, last_name, email, phone"));
        }

        if (!isValidEmail(email)) {
            return next(ApiError.badRequest("Некорректный email"));
        }

        if (!isValidPhone(phone)) {
            return next(ApiError.badRequest("Некорректный номер телефона. Используйте формат +79991234567"));
        }

        const existingUsername = await User.findOne({where: {username}});
        if (existingUsername) {
            return next(ApiError.badRequest('Пользователь с таким username уже существует'));
        }

        const existingEmail = await User.findOne({where: {email}});
        if (existingEmail) {
            return next(ApiError.badRequest('Пользователь с такой почтой уже существует'));
        }

        const existingPhone = await User.findOne({where: {phone}});
        if (existingPhone) {
            return next(ApiError.badRequest('Пользователь с таким номером уже существует'));
        }

        const hashed = await hashPassword(password);

        const user = await User.create({
            username,
            password: hashed,
            role,
            first_name,
            last_name,
            email,
            phone
        });

        const payload = {id: user.id, username: user.username};
        const {accessToken, refreshToken} = generateTokens(payload);

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        });

        return res.json({token: accessToken});
    }

    async login(req, res, next) {
        const {username, password} = req.body;
        const user = await User.findOne({where: {username}});
        if (!user) {
            return next(ApiError.internal("Пользователь с таким именем не найден"));
        }

        if (!comparePassword(password, user.password)) {
            return next(ApiError.internal("Указан неверный пароль"));
        }

        const payload = {id: user.id, username: user.username};
        const {accessToken, refreshToken} = generateTokens(payload);

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        });

        return res.json({token: accessToken});
    }

    async refresh(req, res, next) {
        try {
            const token = req.cookies.refreshToken;
            if (!token) {
                return next(ApiError.unauthorized('Отсутствует refresh токен'));
            }

            const userData = jwt.verify(token, process.env.SECRET_KEY);
            const payload = {
                id: userData.id,
                username: userData.username
            };

            const {accessToken, refreshToken} = generateTokens(payload);

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: 'strict',
                maxAge: 30 * 24 * 60 * 60 * 1000
            });

            return res.json({token: accessToken});
        } catch (e) {
            return next(ApiError.unauthorized('Ошибка обновления токена'));
        }
    }

    async checkPassword(req, res, next) {
        const {user_id, password} = req.body;
        if (!user_id || !password) {
            return next(ApiError.badRequest("Некорректный user_id или password"));
        }

        const user = await User.findOne({where: {id: user_id}});
        if (!user) {
            return next(ApiError.badRequest("Пользователь не найден"));
        }

        const isPasswordValid = comparePassword(password, user.password);
        if (!isPasswordValid) {
            return next(ApiError.badRequest("Неверный пароль"));
        }

        return res.json({isValid: true});
    }

    async check(req, res, next) {
        try {
            const user = await User.findByPk(req.user.id);
            if (!user) return next(ApiError.badRequest("Пользователь не найден"));

            const {accessToken} = generateTokens({
                id: user.id,
                username: user.username
            });

            return res.json({
                token: accessToken,
                id: user.id,
                username: user.username,
                role: user.role,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                phone: user.phone
            });
        } catch (e) {
            next(ApiError.badRequest(e.message));
        }
    }

    async edit(req, res, next) {
        const {user_id, username, password, first_name, last_name, email, phone} = req.body;

        if (!user_id || !username || !first_name || !last_name || !email || !phone) {
            return next(ApiError.badRequest("Все поля обязательны: user_id, username, first_name, last_name, email, phone"));
        }
        if (req.body.role || req.body.id) {
            return next(ApiError.badRequest("Редактирование роли и ID запрещено"));
        }


        if (!isValidEmail(email)) {
            return next(ApiError.badRequest("Некорректный email"));
        }

        if (!isValidPhone(phone)) {
            return next(ApiError.badRequest("Некорректный номер телефона. Используйте формат +79991234567"));
        }

        const user = await User.findByPk(user_id);
        if (!user) {
            return next(ApiError.badRequest("Пользователь не найден"));
        }

        if (username !== user.username) {
            const existingUsername = await User.findOne({where: {username}});
            if (existingUsername && existingUsername.id !== user_id) {
                return next(ApiError.badRequest("Пользователь с данным username уже существует"));
            }
            user.username = username;
        }

        if (email !== user.email) {
            const existingEmail = await User.findOne({where: {email}});
            if (existingEmail && existingEmail.id !== parseInt(user_id)) {
                return next(ApiError.badRequest("Пользователь с такой почтой уже существует"));
            }
            user.email = email;
        }

        if (phone !== user.phone) {
            const existingPhone = await User.findOne({where: {phone}});
            if (existingPhone && existingPhone.id !== user_id) {
                return next(ApiError.badRequest("Пользователь с такой почтой уже существует"));
            }
            user.phone = phone;
        }

        if (password) {
            const same = comparePassword(password, user.password);
            if (same) {
                return next(ApiError.internal("Новый пароль должен отличаться от старого"));
            }
            user.password = await hashPassword(password);
        }

        user.first_name = first_name;
        user.last_name = last_name;
        user.phone = phone;

        await user.save();

        const {accessToken} = generateTokens({
            id: user.id,
            username: user.username
        });

        return res.json({token: accessToken});
    }

    async logout(req, res) {
        res.clearCookie('refreshToken');
        return res.sendStatus(200);
    }
}

module.exports = new UserController();