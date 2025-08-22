const {Generation} = require("../models/models");
const ApiError = require("../error/ApiError");

class GenerationController {
    async create(req, res, next) {
        try {
            const {title, model_id,start_year, end_year} = req.body;

            if (!title || !model_id || !start_year || !end_year) {
                return next(ApiError.badRequest('Не все данные были предоставлены'));
            }


            const newGeneration = await Generation.create({title, model_id,start_year, end_year});
            return res.json(newGeneration);
        } catch (err) {
            return next(ApiError.internal('Ошибка при создании поколения'));
        }
    }

    async getAll(req, res, next) {
        let {model_id} = req.query;
        let generations;
        if (!model_id) {
            generations = await Generation.findAll();
        } else {
            generations = await Generation.findAll({where: {model_id: model_id}});
        }

        return res.json(generations);
    }
    
    async getOne(req, res) {
        const id = req.params.id;
        const generation = await Generation.findOne({where: {id}})
        res.json(generation);
    }

    async update(req, res, next) {
        try {
            const {id} = req.params;
            const {title, model_id} = req.body;

            if (!title || !model_id || id === 0) {
                return next(ApiError.badRequest('Не все данные были представлены'));
            }

            const candidate = await Generation.findOne({where: {title}});

            if (candidate && candidate.id !== parseInt(id)) {
                return next(ApiError.badRequest('Поколение с данным названием уже существует'));
            }


            const [affectedRows] = await Generation.update({title, model_id}, {where: {id}});

            if (affectedRows === 0) {
                return next(ApiError.badRequest('Поколение не найдена'));
            }

            const updatedModel = await Generation.findByPk(id);
            return res.json(updatedModel);
        } catch (err) {
            return next(ApiError.internal('Ошибка при изменении поколения'));
        }
    }

    async delete(req, res, next) {
        try {
            const {id} = req.params;
            if (id === 0) {
                return next(ApiError.badRequest('Выберите Поколение'));
            }
            const generation = await Generation.destroy({where: {id}});
            return res.json(generation);
        } catch (e) {
            return next(ApiError.internal('Ошибка при удалении поколения'));
        }

    }
}

module.exports = new GenerationController();
