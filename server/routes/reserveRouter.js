const Router = require("express");
const router = new Router();
const reserveController = require("../controllers/reserveController");
const checkRole = require("../middleware/checkRoleMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

router.post('/',authMiddleware, reserveController.create);
router.get('/',authMiddleware, reserveController.getAll)
router.get('/:id',authMiddleware,reserveController.getOne)
router.put('/:id',authMiddleware, reserveController.update)
router.delete('/:id',authMiddleware, reserveController.delete)
router.patch('/:id/complete', authMiddleware, checkRole("ADMIN"), reserveController.setCompleted);

module.exports = router;
