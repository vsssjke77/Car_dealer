const Router = require("express");
const router = new Router();
const maintenanceController = require("../controllers/maintenanceController");
const checkRole = require("../middleware/checkRoleMiddleware");


router.post('/', checkRole("ADMIN"), maintenanceController.create);
router.post('/:maintenanceId/add-part', checkRole("ADMIN"), maintenanceController.addPart);
router.get('/', maintenanceController.getAll)
router.get('/:id/parts', maintenanceController.getParts);
router.put('/:id', checkRole("ADMIN"), maintenanceController.update)
router.delete('/:id', checkRole("ADMIN"), maintenanceController.delete)
router.post('/remove-part', checkRole("ADMIN"), maintenanceController.removePartFromMaintenance);

module.exports = router;