const {UserComparedDevice, Device, Order, OrderItem, DeviceInfo, TypeTitle, Type} = require('../models/models');
const ApiError = require('../error/ApiError');

class CompareDeviceController {
    async create(req, res, next) {
        try {
            const { userId, deviceId } = req.body;

            if (!userId || !deviceId) {
                return next(ApiError.badRequest('Не вказано userId або deviceId'));
            }

            const device = await Device.findByPk(deviceId);
            if (!device) {
                return next(ApiError.badRequest('Пристрій не знайдено'));
            }

            const existing = await UserComparedDevice.findOne({
                where: { userId, deviceId },
            });

            if (existing) {
                return res.json({ message: 'Товар вже є у порівнянні' });
            }

            const compared = await UserComparedDevice.create({ userId, deviceId });

            return res.json({ message: 'Товар додано до порівняння', compared });
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async getCompareDevices(req, res) {
        try {
            const userId = req.query.userId;

            if (!userId) {
                return res.status(400).json({ message: 'Не вказано userId' });
            }

            const compares = await UserComparedDevice.findAll({
                where: { userId },
                include: [
                    {
                        model: Device,
                        as: 'device',
                        include: [
                            {
                                model: DeviceInfo,
                                as: 'info',
                                include: [
                                    {
                                        model: TypeTitle,
                                        as: 'typeTitle',
                                        attributes: ['id', 'name']
                                    }
                                ]
                            },
                            {
                                model: Type,
                                as: 'type',
                                attributes: ['id', 'name']
                            }
                        ]
                    }
                ]
            });

            const grouped = {};

            compares.forEach(c => {
                const device = c.device;
                if (!device || !device.type) return;

                const typeName = device.type.name;
                if (!grouped[typeName]) grouped[typeName] = [];

                grouped[typeName].push({
                    id: device.id,
                    name: device.name,
                    price: device.price,
                    brandId: device.brandId,
                    typeId: device.typeId,
                    // ВІДДАЄМО ВСІ ФОТО ЯК Є (масив або те, що в полі images)
                    images: device.images ?? device.img ?? device.image ?? null,
                    info: device.info?.map(i => ({
                        title: i.typeTitle?.name,
                        description: i.description
                    })) || []
                });
            });

            return res.json(grouped);
        } catch (e) {
            console.error(e);
            return res.status(500).json({ message: 'Помилка при отриманні порівняння' });
        }
    }

    async deleteCompareDevice(req, res, next) {
        try {
            const { userId, deviceId } = req.body;
            console.log("deviceId", deviceId);
            console.log("userId", userId);

            if (!userId || !deviceId) {
                return next(ApiError.badRequest('Не вказано userId або deviceId'));
            }

            const compared = await UserComparedDevice.findOne({
                where: { userId, deviceId },
            });

            if (!compared) {
                return next(ApiError.badRequest('Товар не знайдено у порівнянні'));
            }

            await compared.destroy();

            return res.json({ message: 'Товар видалено з порівняння' });
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

}

module.exports = new CompareDeviceController()