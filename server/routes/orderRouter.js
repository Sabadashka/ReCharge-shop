const Router = require('express');
const router = new Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require("../middleware/authMiddleware");
const checkRole = require("../middleware/checkRoleMiddleware");

router.post('/', orderController.create);
router.get('/', orderController.getAll);
router.get('/:orderId', orderController.getOne);
router.delete('/:orderId', orderController.delete);

// Для адміна
router.put('/updateOrder/:orderId', checkRole("ADMIN"), orderController.update)
router.get('/getByStatus/status', checkRole("ADMIN"), orderController.getAllByStatus)
router.get('/ordersTop/getTopProducts', orderController.getTopProducts)

module.exports = router;