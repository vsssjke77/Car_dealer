const Router = require("express");
const router = new Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");


router.post('/registration', userController.registration)
router.post('/login', userController.login)
router.get('/auth', authMiddleware, userController.check)
router.put('/edit', authMiddleware, userController.edit)
router.post('/check-password',authMiddleware, userController.checkPassword);

router.post('/refresh', userController.refresh);
router.post('/logout', userController.logout);

module.exports = router;