const Router = require('express');
const router = new Router();
const { Device, UserViewedDevice } = require('../models/models');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/add', authMiddleware, async (req, res) => {
    try {
        const { deviceId } = req.body;
        const userId = req.user.id;

        if (!deviceId) return res.status(400).json({ message: "deviceId обов'язковий" });

        const existing = await UserViewedDevice.findOne({ where: { userId, deviceId } });
        if (!existing) {
            await UserViewedDevice.create({ userId, deviceId });
        }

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

module.exports = router;
