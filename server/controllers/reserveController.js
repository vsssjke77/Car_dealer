const {Reserve, Car, User} = require("../models/models");
const ApiError = require("../error/ApiError");

class ReserveController {
    async create(req, res, next) {
        try {
            const {start_date, end_date, user_id, car_id} = req.body;
            const newReserve = await Reserve.create({start_date, end_date, user_id, car_id})
            return res.json(newReserve)
        } catch (e) {
            next(ApiError.badRequest('Не удалось забронировать на данное время'))
        }

    }

    async getAll(req, res) {
        try {
            const {user_id, car_id} = req.query;
            const where = {};
            if (user_id) where.user_id = user_id;
            if (car_id) where.car_id = car_id;

            const reserves = await Reserve.findAll({
                where,
                include: [
                    {model: User, attributes: ['first_name', 'last_name', 'phone', 'email']},
                    {model: Car, attributes: ['vin']}
                ],
                order: [['start_date', 'ASC']]
            });
            return res.json(reserves);
        } catch (e) {
            return res.status(500).json({message: "Ошибка при получении броней"});
        }
    }

    async getOne(req, res) {
        const {id} = req.params;
        const reserve = await Reserve.findOne({where: {id}});
        return res.json(reserve);
    }

    async update(req, res) {
        try {
            const {id} = req.params;
            const {start_date, end_date} = req.body;

            const reserve = await Reserve.findByPk(id);
            if (!reserve) {
                return res.status(404).json({message: 'Бронирование не найдено'});
            }

            // Обновляем только даты
            reserve.start_date = start_date;
            reserve.end_date = end_date;
            await reserve.save();

            return res.json({message: 'Бронирование обновлено', reserve});
        } catch (error) {
            console.error(error);
            return res.status(500).json({message: 'Ошибка при обновлении брони'});
        }
    }

    async setCompleted(req, res) {
        const {id} = req.params;
        try {
            const reserve = await Reserve.findByPk(id);
            if (!reserve) return res.status(404).json({message: "Бронь не найдена"});

            reserve.status = 'completed';
            await reserve.save();

            return res.json({message: "Статус обновлён", reserve});
        } catch (e) {
            return res.status(500).json({message: "Ошибка сервера"});
        }
    }

    async delete(req, res,next) {
        try {
            const {id} = req.params;
            if (id == 0) {
                return next(ApiError.badRequest('Выберите резервацию'))
            }
            const reserve = await Reserve.destroy({where: {id}});
            return res.json(reserve);
        } catch (e) {
            return next(ApiError.badRequest('Ошибка при удалении резервации'))
        }

    }
}

module.exports = new ReserveController();
