const {
  Brand, Model, Generation, Car,
  User, Part, Maintenance, Reserve, MaintenancePart
} = require('../models/models');

class UtilsController {
  async getDeletionSummary(req, res) {
    const { type, id } = req.query;
    if (!type || !id) return res.status(400).json({ message: "type и id обязательны" });

    const result = {};

    switch (type) {
      case 'brand': {
        const models = await Model.findAll({ where: { brand_id: id } });
        const modelIds = models.map(m => m.id);

        const generations = await Generation.findAll({ where: { model_id: modelIds } });
        const generationIds = generations.map(g => g.id);

        const cars = await Car.findAll({ where: { generation_id: generationIds } });
        const carIds = cars.map(c => c.id);

        const maintenances = await Maintenance.findAll({ where: { car_id: carIds } });
        const reserves = await Reserve.findAll({ where: { car_id: carIds } });

        result.models = models.length;
        result.generations = generations.length;
        result.cars = cars.length;
        result.maintenances = maintenances.length;
        result.reserves = reserves.length;
        break;
      }

      case 'model': {
        const generations = await Generation.findAll({ where: { model_id: id } });
        const generationIds = generations.map(g => g.id);

        const cars = await Car.findAll({ where: { generation_id: generationIds } });
        const carIds = cars.map(c => c.id);

        const maintenances = await Maintenance.findAll({ where: { car_id: carIds } });
        const reserves = await Reserve.findAll({ where: { car_id: carIds } });

        result.generations = generations.length;
        result.cars = cars.length;
        result.maintenances = maintenances.length;
        result.reserves = reserves.length;
        break;
      }

      case 'generation': {
        const cars = await Car.findAll({ where: { generation_id: id } });
        const carIds = cars.map(c => c.id);

        const maintenances = await Maintenance.findAll({ where: { car_id: carIds } });
        const reserves = await Reserve.findAll({ where: { car_id: carIds } });

        result.cars = cars.length;
        result.maintenances = maintenances.length;
        result.reserves = reserves.length;
        break;
      }

      case 'car': {
        const maintenances = await Maintenance.findAll({ where: { car_id: id } });
        const reserves = await Reserve.findAll({ where: { car_id: id } });
        result.maintenances = maintenances.length;
        result.reserves = reserves.length;
        break;
      }

      case 'user': {
        const reserves = await Reserve.findAll({ where: { user_id: id } });
        result.reserves = reserves.length;
        break;
      }

      case 'part': {
        const usedInMaintenances = await MaintenancePart.findAll({ where: { partId: id } });
        result.usedInMaintenances = usedInMaintenances.length;
        break;
      }

      default:
        return res.status(400).json({ message: "Неизвестный тип сущности" });
    }

    return res.json(result);
  }
}

module.exports = new UtilsController();
