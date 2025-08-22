const jwt = require('jsonwebtoken');
const {User} = require('../models/models'); // путь к модели пользователя
const ApiError = require('../error/ApiError'); // если используешь свою обработку ошибок

module.exports = function (requiredRole) {
    return async function (req, res, next) {
        if (req.method === "OPTIONS") {
            return next();
        }

        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return res.status(401).json({message: "Не авторизован"});
            }

            const token = authHeader.split(" ")[1];
            if (!token) {
                return res.status(401).json({message: "Не авторизован"});
            }

            const decoded = jwt.verify(token, process.env.SECRET_KEY);
            const user = await User.findByPk(decoded.id);

            if (!user) {
                return res.status(401).json({message: "Пользователь не найден"});
            }

            if (user.role !== requiredRole) {
                return res.status(403).json({message: "Нет доступа"});
            }

            req.user = user; // сохраняем пользователя в req для будущего использования
            next();
        } catch (e) {
            return res.status(401).json({message: "Не авторизован"});
        }
    }
};