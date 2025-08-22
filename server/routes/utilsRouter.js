const Router = require('express');
const router = new Router();
const utilsController = require('../controllers/utilsController');
const checkRole = require('../middleware/checkRoleMiddleware');

router.get('/deletion-summary', checkRole('ADMIN'), utilsController.getDeletionSummary);

module.exports = router;
