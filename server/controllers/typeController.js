const {Type, TypeTitle, DeviceInfo, Brand, Device} = require('../models/models');
const ApiError = require('../error/ApiError');

class TypeController {
    async create(req, res, next) {
        try {
            const { name, path, titles } = req.body;

            if (!name || !path || !Array.isArray(titles) || titles.length === 0) {
                return next(ApiError.badRequest("Поля 'name' і 'titles' є обов'язковими"));
            }

            const type = await Type.create({ name, path });

            const typeTitles = await Promise.all(
                titles.map(title => {
                    if (!title.title) {
                        throw new Error("Title cannot be empty");
                    }
                    return TypeTitle.create({ name: title.title, typeId: type.id, isVisible: title.isVisible });
                })
            );

            return res.json({ type, typeTitles });
        } catch (error) {
            console.error(error);
            next(ApiError.internal("Помилка сервера"));
        }
    }

    async getAll(req, res, next) {
        try {
            const types = await Type.findAll({
                include: [{
                    model: TypeTitle,
                    as: 'titles',
                    include: [{
                        model: DeviceInfo,
                        as: 'deviceInfos'
                    }]
                }, {
                    model: Device,
                    include: [{
                        model: Brand,
                        required: false
                    }]
                }]
            });
            return res.json(types);
        } catch (error) {
            next(ApiError.internal("Помилка сервера"));
        }
    }
}


module.exports = new TypeController()

