const { Basket, BasketDevice, Device, Discount} = require('../models/models');
const ApiError = require('../error/ApiError');

class BasketController {
    async addItem(req, res) {
        const { userId, deviceId } = req.body;

        console.log('User ID:', userId);
        console.log('Device ID:', deviceId);

        try {
            let basket = await Basket.findOne({ where: { userId } });

            if (!basket) {
                basket = await Basket.create({ userId });
            }

            const existingItem = await BasketDevice.findOne({
                where: { basketId: basket.id, deviceId }
            });

            if (existingItem) {
                return res.status(400).json({ message: 'Цей пристрій вже є в кошику' });
            }

            const basketDevice = await BasketDevice.create({
                basketId: basket.id,
                deviceId
            });

            return res.json({ message: 'Пристрій додано в кошик', basketDevice });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: 'Виникла помилка при додаванні пристрою в кошик' });
        }
    }

    async deleteItem(req, res, next) {
        try {
            const { userId, deviceId } = req.body;

            if (!userId || !deviceId) {
                return next(ApiError.badRequest('Необхідні userId та deviceId'));
            }

            const basket = await Basket.findOne({ where: { userId } });
            if (!basket) {
                return next(ApiError.badRequest('Кошик не знайдено'));
            }

            const basketItem = await BasketDevice.findOne({
                where: { basketId: basket.id, deviceId }
            });

            if (!basketItem) {
                return next(ApiError.badRequest('Цього товару немає в кошику'));
            }

            await basketItem.destroy();

            return res.json({ message: 'Товар успішно видалено з кошика' });
        } catch (error) {
            next(ApiError.badRequest(error.message));
        }
    }

    async getBasketItems(req, res) {
        const { userId } = req.query;

        try {
            const basket = await Basket.findOne({
                where: { userId },
                include: [{
                    model: BasketDevice,
                    include: [{
                        model: Device,
                        attributes: ['id', 'name', 'price', 'images'],
                        include: [{
                            model: Discount,
                            attributes: ['percentage', 'name', 'startDate', 'endDate']
                        }]
                    }]
                }]
            });

            if (!basket) {
                return res.status(404).json({ message: "Кошик не знайдений" });
            }

            const items = basket.basket_devices.map((basketDevice) => {
                const device = basketDevice.device.toJSON();
                let finalPrice = device.price;
                let activeDiscount = null;

                if (device.discount) {
                    const discount = device.discount;
                    const now = new Date();

                    const startDate = new Date(discount.startDate);
                    const endDate = discount.endDate ? new Date(discount.endDate) : null;

                    if (now >= startDate && (!endDate || now <= endDate)) {
                        activeDiscount = discount;

                        if (discount.percentage > 0) {
                            finalPrice = Math.round(device.price * (1 - discount.percentage / 100));
                        }
                    }
                }

                return {
                    device: {
                        ...device,
                        finalPrice: finalPrice,
                        activeDiscount: activeDiscount
                    },
                    quantity: basketDevice.quantity
                };
            });

            return res.json(items);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Помилка сервера" });
        }
    }
}

module.exports = new BasketController();
