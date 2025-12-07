const Router = require('express');
const router = new Router();
const basketController = require('../controllers/basketController');
const authMiddleware = require("../middleware/authMiddleware");

router.post('/', basketController.addItem);
router.delete('/', basketController.deleteItem);
router.get('/', basketController.getBasketItems);

module.exports = router;
