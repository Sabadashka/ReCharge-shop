const Router = require('express');
const router = new Router();
const deviceController = require('../controllers/deviceController');
const checkRole = require('../middleware/checkRoleMiddleware');
const {UserViewedDevice, Device} = require("../models/models");

router.post('/', checkRole("ADMIN"), deviceController.create);
router.put('/updateDevice/:id', checkRole("ADMIN"), deviceController.updateDevice);
router.delete('/deleteDevice/:id', checkRole("ADMIN"), deviceController.deleteDevice);
router.post('/discount/device', checkRole("ADMIN"), deviceController.createDiscount);
router.get('/', deviceController.getAll);
router.get('/quick-search', deviceController.quickSearch);
router.get('/:id', deviceController.getOne);
router.get('/slider/device_slider', deviceController.getDeviceForSlider);
router.get('/recently_viewed/devices', deviceController.getInfoRecentlyViewedDevices);
router.get('/recommendations/devices', deviceController.getSmartRecommendationsByViews);

router.get('/similar/devices', deviceController.getSimilarDevices);

router.post('/user_recommendation_add', async (req, res) => {
    try {
        const { userId, deviceId } = req.body;

        console.log(userId, deviceId);

        if (!deviceId) return res.status(400).json({ message: "deviceId обов'язковий" });

        const existing = await UserViewedDevice.findOne({ where: { userId, deviceId } });
        if (!existing) {
            await UserViewedDevice.create({ userId, deviceId });
        }

        // Повертаємо останні 20 переглядів
        const history = await UserViewedDevice.findAll({
            where: { userId },
            order: [['createdAt', 'DESC']],
            limit: 20,
            include: [{ model: Device }]
        });

        res.json(history.map(h => h.device));
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Помилка при додаванні перегляду' });
    }
});

router.get('/user_recommendation/devices', deviceController.getSmartRecommendationsByViews);


module.exports = router