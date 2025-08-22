const {Maintenance, Car, Part, MaintenancePart} = require("../models/models");
const ApiError = require("../error/ApiError");

class MaintenanceController {
    async create(req, res, next) {
        try {
            const {install_date, count, car_id} = req.body;
            if (!install_date || !count || !car_id) {
                return next(ApiError.badRequest('Введите все данные!'))
            }
            const newMaintenance = await Maintenance.create({install_date, count, car_id})
            return res.json(newMaintenance)
        } catch (err) {
            return next(ApiError.badRequest('Ошибка при добавлении записи ТО'));
        }

    }

    async getAll(req, res) {
        let {car_id} = req.query;
        let where = {};
        if (car_id) where.car_id = car_id;

        const maintenance = await Maintenance.findAll({
            where,
            include: {
                model: Part,
                through: {
                    attributes: ['quantity', 'priceAtInstall']
                }
            }
        });

        return res.json(maintenance);
    }

    async update(req, res, next) {
    try {
        const { id } = req.params;

        if (!id || parseInt(id) === 0) {
            return next(ApiError.badRequest('Выберите запись'));
        }

        const updateData = {};

        if (req.body.count !== undefined) updateData.count = req.body.count;
        if (req.body.car_id !== undefined) updateData.car_id = req.body.car_id;

        if (Object.keys(updateData).length === 0) {
            return next(ApiError.badRequest('Нет данных для обновления'));
        }

        const maintenance = await Maintenance.update(updateData, { where: { id } });
        return res.json(maintenance);

    } catch (e) {
        console.error(e);
        return next(ApiError.badRequest('Ошибка при изменении записи ТО'));
    }
}

    async delete(req, res) {
        try {
            const {id} = req.params;
            const maintenance = await Maintenance.destroy({where: {id}})
            res.json(maintenance);
        } catch (e) {
            return next(ApiError.badRequest('Ошибка при удалении записи ТО'));
        }


    }

    async addPart(req, res, next) {
        try {
            const {maintenanceId} = req.params;
            const {partId, quantity} = req.body;

            const maintenance = await Maintenance.findByPk(maintenanceId);
            const part = await Part.findByPk(partId);
            if (!maintenance || !part) {
                return next(ApiError.badRequest('Неверный ID обслуживания или детали'));
            }

            await maintenance.addPart(part, {
                through: {
                    quantity: quantity || 1,
                    priceAtInstall: part.price
                }
            });

            return res.json({message: 'Деталь добавлена к обслуживанию'});
        } catch (e) {
            return next(ApiError.badRequest('Ошибка при добавлении детали к обслуживанию'));
        }


    }

    async getParts(req, res, next) {
        try {
            const {id} = req.params;

            const maintenance = await Maintenance.findByPk(id, {
                include: {
                    model: Part,
                    through: {
                        attributes: ['quantity', 'priceAtInstall']
                    }
                }
            });

            if (!maintenance) {
                return next(ApiError.badRequest("Обслуживание не найдено"));
            }

            return res.json(maintenance.parts);
        } catch (e) {
            console.error(e);
            return next(ApiError.badRequest("Ошибка при получении деталей обслуживания"));
        }
    }

    async removePartFromMaintenance(req, res, next) {
        try {
            const {maintenanceId, partId} = req.body;

            if (!maintenanceId || !partId) {
                return next(ApiError.badRequest('Неверный ID ТО или детали'));
            }

            const result = await MaintenancePart.destroy({
                where: {
                    maintenanceId,
                    partId
                }
            });

            if (result === 0) {
                return next(ApiError.badRequest('Связь не найдена или уже удалена'));
            }

            return res.json({message: 'Деталь успешно удалена из ТО'});
        } catch (err) {
            console.error(err);
            return next(ApiError.internal('Ошибка при удалении детали из ТО'));
        }
    }
}


module.exports = new MaintenanceController();