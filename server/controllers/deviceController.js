const uuid = require('uuid');
const path = require('path');
const {Device, DeviceInfo, TypeTitle, Rating, Type, Brand, WishlistDevice, sequelize, UserViewedDevice, Discount} = require('../models/models');
const ApiError = require('../error/ApiError');
const {Op, Sequelize} = require("sequelize");
const { transliterate } = require('transliteration');
const err = require("../error/ApiError");
const {indexDevice} = require("../utils/indexProducts");
const meiliClient = require('../services/meilisearch');
const INDEX_NAME = 'devices';


function cosineSimilarity(embedA, embedB) {
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < embedA.length; i++) {
        dot += embedA[i] * embedB[i];
        normA += embedA[i] ** 2;
        normB += embedB[i] ** 2;
    }
    if (normA === 0 || normB === 0) return 0;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

const calculateDiscount = (device) => {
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

    return { finalPrice, activeDiscount };
};

class DeviceController {
    async create(req, res, next) {
        try {
            let { name, price, brandId, typeId, info } = req.body;
            let { images } = req.files;

            if (!Array.isArray(images)) {
                images = [images];
            }

            let fileNames = [];
            images.forEach(image => {
                let fileName = uuid.v4() + path.extname(image.name);
                image.mv(path.resolve(__dirname, '..', 'static', fileName));
                fileNames.push(fileName);
            });

            const device = await Device.create({
                name,
                price,
                brandId,
                typeId,
                images: fileNames,
            });

            if (info) {
                info = JSON.parse(info);
                info.forEach(i => {
                    DeviceInfo.create({
                        title: i.title,
                        description: i.description,
                        deviceId: device.id,
                        typeTitleId: i.typeTitleId,
                    });
                });
            }

            await indexDevice(device);

            return res.json(device);
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async getSimilarDevices(req, res, next) {
        try {
            const deviceId = parseInt(req.query.deviceId, 10);
            const limit = parseInt(req.query.limit, 10) || 5;

            if (!deviceId) {
                return res.status(400).json({ message: "deviceId обов'язковий" });
            }

            // Цільовий товар
            const targetDevice = await Device.findByPk(deviceId, {
                include: [{ model: Brand }, { model: Type }]
            });

            if (!targetDevice || !targetDevice.embedding) {
                return res.status(404).json({ message: "Embedding для цього товару не знайдено" });
            }

            const allDevices = await Device.findAll({
                where: {
                    id: { [Op.ne]: deviceId },
                    embedding: { [Op.ne]: null },
                },
                include: [{ model: Brand }, { model: Type }]
            });

            function similarityScore(device) {
                const embedSim = cosineSimilarity(targetDevice.embedding, device.embedding);
                const priceSim = 1 - Math.abs(targetDevice.price - device.price) / Math.max(targetDevice.price, device.price);
                const brandSim = targetDevice.brandId === device.brandId ? 1 : 0;
                const typeSim = targetDevice.typeId === device.typeId ? 1 : 0;

                return 0.4 * priceSim + 0.3 * (brandSim + typeSim) / 2 + 0.3 * embedSim;
            }

            const scored = allDevices.map(d => ({
                device: d,
                score: similarityScore(d)
            }));

            // Сортуємо спочатку за типом, потім за score
            scored.sort((a, b) => {
                if (b.device.typeId === targetDevice.typeId && a.device.typeId !== targetDevice.typeId) return 1;
                if (a.device.typeId === targetDevice.typeId && b.device.typeId !== targetDevice.typeId) return -1;
                return b.score - a.score;
            });

            const topDevices = scored.slice(0, limit).map(d => d.device);
            return res.json(topDevices);
        } catch (e) {
            console.error(e);
            return res.status(500).json({ message: "Помилка при отриманні схожих товарів" });
        }
    }


    async updateDevice(req, res, next) {
        try {
            const { id } = req.params;
            const { name, price, availability, brandId, typeId, info } = req.body;

            console.log(name, price, availability, brandId, typeId, info);

            const device = await Device.findByPk(id);
            if (!device) {
                return next(ApiError.badRequest("Товар з таким ID не знайдено"));
            }

            if (name !== undefined) device.name = name;
            if (price !== undefined) device.price = price;
            if (availability !== undefined) device.availability = availability;
            if (brandId !== undefined) device.brandId = brandId;
            if (typeId !== undefined) device.typeId = typeId;

            await device.save();

            if (info) {
                const parsedInfo = typeof info === 'string' ? JSON.parse(info) : info;

                await DeviceInfo.destroy({ where: { deviceId: id } });

                for (const i of parsedInfo) {
                    await DeviceInfo.create({
                        title: i.title,
                        description: i.description,
                        deviceId: id,
                        typeTitleId: i.typeTitleId || null
                    });
                }
            }

            const updatedDevice = await Device.findOne({
                where: { id },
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
                    }
                ]
            });

            return res.json(updatedDevice);
        } catch (err) {
            console.error(err.message);
            next(ApiError.badRequest(err.message));
        }
    }

    async deleteDevice(req, res, next) {
        try {
            const {id} = req.params;

            const device = await Device.findByPk(id);
            if (!device) {
                return next(ApiError.badRequest("Товар з таким ID не знайдено"));
            }


            await Device.destroy({
                where: {
                    id: id,
                }
            });

            return res.json({message: 'Пристрій успішно видалено'});

        } catch (e) {
            console.error(e);
            next(ApiError.internal('Помилка при видаленні пристрою: ' + e.message));
        }
    }

    async search(req, res) {
        try {
            let {query} = req.query;
            console.log(query);

            if (!query) {
                return res.status(400).json({message: "Query parameter is required"});
            }

            const normalizeQuery = transliterate(query).toLowerCase();

            const devices = await Device.findAll({
                where: {
                    name: {
                        [Op.iLike]: `%${normalizeQuery}%`,
                    },
                }
            });

            if (devices.length === 0) {
                return res.status(404).json({message: "No devices found"});
            }

            return res.json(devices);
        } catch (error) {
            console.error(error);
            return res.status(500).json({message: "Server error"});
        }
    }

    async getAll(req, res) {
        let { brandId, typeId, limit, page, typeTitleId, deviceDescription, sortPrice, priceMin, priceMax, name } = req.query;
        page = page || 1;
        limit = parseInt(limit) || 15;
        let offset = page * limit - limit;


        let brandIds = brandId ? (Array.isArray(brandId) ? brandId : brandId.split(',')) : null;
        let deviceDescriptions = deviceDescription ? (Array.isArray(deviceDescription) ? deviceDescription : [deviceDescription]) : null;
        let typeTitleIds = typeTitleId ? (Array.isArray(typeTitleId) ? typeTitleId : [typeTitleId]) : null;

        let order = [];

        if (sortPrice) order.push(['price', sortPrice.toUpperCase()]);

        let priceFilter = {};
        if (priceMin !== undefined) priceFilter[Op.gte] = priceMin;
        if (priceMax !== undefined) priceFilter[Op.lte] = priceMax;

        let where = {};
        if (brandIds) where.brandId = { [Op.in]: brandIds };
        if (typeId) where.typeId = parseInt(typeId, 10);
        if (priceMin !== undefined || priceMax !== undefined) where.price = priceFilter;

        let searchIds = null;
        if (name && name.trim().length > 0) {
            let searchQuery = name.trim();

            try {
                const searchResults = await meiliClient.index(INDEX_NAME).search(searchQuery, {
                    limit: 1000,
                });

                searchIds = searchResults.hits.map(hit => hit.id);
                console.log(`🔍 Found ${searchIds.length} matches in Meilisearch`);
            } catch (err) {
                console.error('Meilisearch search error:', err);
            }
        }

        if (searchIds && searchIds.length > 0) {
            where.id = { [Op.in]: searchIds };
        } else if (name && searchIds && searchIds.length === 0) {
            return res.json({ count: 0, rows: [] });
        } else if (name) {
            let transliteratedQuery = transliterate(name.trim());
            where[Op.or] = [
                { name: { [Op.iLike]: `%${name.trim()}%` } },
                { name: { [Op.iLike]: `%${transliteratedQuery}%` } }
            ];
        }

        let devices;
        const discountInclude = {
            model: Discount,
            attributes: ['percentage', 'name', 'startDate', 'endDate']
        };

        if (!brandIds && !typeId && !typeTitleId && !deviceDescription) {
            devices = await Device.findAndCountAll({
                where,
                include: [discountInclude],
                limit,
                offset,
                order
            });
        } else if (typeTitleIds && deviceDescriptions) {
            let whereClauses = typeTitleIds.map((typeTitleId, index) => ({
                [Op.and]: [
                    { typeTitleId: typeTitleId },
                    { description: { [Op.in]: deviceDescriptions[index].split(',').map(desc => desc.trim()) } }
                ]
            }));

            devices = await Device.findAndCountAll({
                where,
                include: [
                    {
                        model: DeviceInfo,
                        as: 'info',
                        where: { [Op.or]: whereClauses },
                        required: true,
                    },
                    discountInclude
                ],
                limit,
                offset,
                order
            });

            devices.rows = devices.rows.filter(device => {
                return typeTitleIds.every((typeTitleId, index) =>
                    device.info.some(info =>
                        info.typeTitleId == typeTitleId &&
                        deviceDescriptions[index].split(',').map(desc => desc.trim()).includes(info.description)
                    )
                );
            });
            devices.count = devices.rows.length;
        } else {
            devices = await Device.findAndCountAll({
                where,
                include: [discountInclude],
                limit,
                offset,
                order
            });
        }

        devices.rows = devices.rows.map(device => {
            const deviceJson = device.toJSON();
            const { finalPrice, activeDiscount } = calculateDiscount(deviceJson);
            return {
                ...deviceJson,
                finalPrice,
                activeDiscount
            };
        });

        return res.json(devices);
    }

    async quickSearch(req, res) {
        const { query } = req.query;

        if (!query || !query.trim()) {
            return res.json([]);
        }

        const searchQuery = query.trim();
        const transliteratedQuery = transliterate(searchQuery);

        try {
            const searchResults = await meiliClient.index(INDEX_NAME).search(searchQuery, {
                limit: 10,
                sort: ['rating:desc'],
            });

            let hits = searchResults.hits || [];

            if (hits.length > 0) {
                let searchIds = hits.map(hit => hit.id);

                const idOrderMap = new Map(searchIds.map((id, index) => [id, index]));

                let devicesFromDb = await Device.findAll({
                    where: { id: { [Op.in]: searchIds } },
                    include: [{
                        model: Discount,
                        attributes: ['percentage', 'name', 'startDate', 'endDate']
                    }],
                    attributes: ['id', 'name', 'price', 'images', 'rating'],
                });

                let devices = devicesFromDb.map(device => {
                    const deviceJson = device.toJSON();
                    const { finalPrice, activeDiscount } = calculateDiscount(deviceJson);
                    return {
                        id: deviceJson.id,
                        name: deviceJson.name,
                        images: Array.isArray(deviceJson.images) ? deviceJson.images : JSON.parse(deviceJson.images || '[]'),
                        price: deviceJson.price,
                        rating: deviceJson.rating || 0,
                        finalPrice,
                        activeDiscount
                    };
                });

                devices.sort((a, b) => idOrderMap.get(a.id) - idOrderMap.get(b.id));

                devices = devices.slice(0, 5);

                return res.json(devices);
            }
        } catch (err) {
            console.error('⚠️ Meilisearch quick search error:', err.message);
        }

        try {
            const devices = await Device.findAll({
                where: {
                    [Op.or]: [
                        { name: { [Op.iLike]: `%${searchQuery}%` } },
                        { name: { [Op.iLike]: `%${transliteratedQuery}%` } },
                    ],
                },
                include: [{
                    model: Discount,
                    attributes: ['percentage', 'name', 'startDate', 'endDate']
                }],
                limit: 10,
                attributes: ['id', 'name', 'price', 'images', 'rating'],
            });

            let parsedDevices = devices.map(device => {
                const deviceJson = device.toJSON();
                const { finalPrice, activeDiscount } = calculateDiscount(deviceJson);
                return {
                    id: deviceJson.id,
                    name: deviceJson.name,
                    images: Array.isArray(deviceJson.images) ? deviceJson.images : JSON.parse(deviceJson.images || '[]'),
                    price: deviceJson.price,
                    rating: deviceJson.rating || 0,
                    finalPrice,
                    activeDiscount
                };
            });

            parsedDevices.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            parsedDevices = parsedDevices.slice(0, 5);

            return res.json(parsedDevices);
        } catch (dbErr) {
            console.error('⚠️ DB quick search error:', dbErr.message);
            return res.status(500).json({ message: 'Помилка при пошуку' });
        }
    }

    async getOne(req, res) {
        try {
            const { id } = req.params;
            const device = await Device.findOne({
                where: { id },
                include: [
                    {
                        model: DeviceInfo,
                        as: 'info',
                        include: [
                            {
                                model: TypeTitle,
                                as: 'typeTitle',
                                attributes: ['id','name']
                            },
                        ],
                    },
                    {
                        model: Discount,
                        as: 'discount',
                        attributes: ['percentage', 'name', 'startDate', 'endDate']
                    }
                ],
            });

            if (!device) {
                return res.status(404).json({ message: "Device not found" });
            }

            const deviceData = device.toJSON();
            let finalPrice = deviceData.price;
            let activeDiscount = null;

            if (deviceData.discount) {
                const discount = deviceData.discount;
                const now = new Date();

                const startDate = new Date(discount.startDate);
                const endDate = discount.endDate ? new Date(discount.endDate) : null;

                if (now >= startDate && (!endDate || now <= endDate)) {
                    activeDiscount = discount;

                    if (discount.percentage > 0) {
                        finalPrice = Math.round(deviceData.price * (1 - discount.percentage / 100));
                    }
                }
            }

            const formattedDevice = {
                ...deviceData,
                info: deviceData.info.map((infoItem) => ({
                    title: infoItem.typeTitle ? infoItem.typeTitle.name : null,
                    typeTitleId: infoItem.typeTitle ? infoItem.typeTitle.id : null,
                    description: infoItem.description,
                })),
                finalPrice: finalPrice,
                activeDiscount: activeDiscount
            };

            return res.json(formattedDevice);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Server error" });
        }
    }

    async getDeviceForSlider(req, res) {
        try {
            let { page, limit } = req.query;
            page = page || 1;
            limit = limit || 6;
            let offset = page * limit - limit;

            let devices;

            devices = await Device.findAll({
                limit,
                offset,
                order: Sequelize.literal('RANDOM()'),
            });

            if (devices.length === 0) {
                return res.status(404).json({ message: "No devices found" });
            }

            return res.json(devices);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Server error" });
        }
    }

    async getInfoRecentlyViewedDevices(req, res) {
        try {
            const { deviceIds } = req.query;

            if (!deviceIds || deviceIds.length === 0) {
                return res.status(400).json({ message: "Масив ID товарів порожній або відсутній" });
            }

            const ids = Array.isArray(deviceIds) ? deviceIds.map(id => id.trim()) : deviceIds.split(",").map(id => id.trim());

            const devices = await Device.findAll({
                where: {
                    id: {
                        [Op.in]: ids,
                    },
                },
                include: [{
                    model: Discount,
                    attributes: ['percentage', 'name', 'startDate', 'endDate']
                }]
            });

            if (!devices || devices.length === 0) {
                return res.status(404).json({ message: "Товари не знайдено" });
            }

            const orderedDevices = ids
                .map(id => devices.find(device => device.id === parseInt(id, 10)))
                .filter(Boolean)
                .map(device => {
                    const deviceJson = device.toJSON();
                    let finalPrice = deviceJson.price;
                    let activeDiscount = null;

                    if (deviceJson.discount) {
                        const discount = deviceJson.discount;
                        const now = new Date();
                        const startDate = new Date(discount.startDate);
                        const endDate = discount.endDate ? new Date(discount.endDate) : null;

                        if (now >= startDate && (!endDate || now <= endDate)) {
                            activeDiscount = discount;
                            if (discount.percentage > 0) {
                                finalPrice = Math.round(deviceJson.price * (1 - discount.percentage / 100));
                            }
                        }
                    }

                    return {
                        ...deviceJson,
                        finalPrice,
                        activeDiscount
                    };
                });

            return res.json(orderedDevices);
        } catch (error) {
            console.error("Помилка при отриманні товарів:", error);
            return res.status(500).json({ message: "Внутрішня помилка сервера" });
        }
    }

    async getSmartRecommendationsByViews(req, res) {
        try {
            const userId = req.query.userId;
            if (!userId) return res.status(400).json({ message: "userId не передано" });

            const viewed = await UserViewedDevice.findAll({
                where: { userId },
                order: [["createdAt", "DESC"]],
                limit: 20,
                include: [{ model: Device }]
            });

            if (!viewed.length) return res.json([]);

            const viewedIds = viewed.map(v => v.deviceId);
            const embeddings = viewed.map(v => v.device.embedding).filter(Boolean);

            const viewedTypeIds = [...new Set(viewed.map(v => v.device.typeId))];
            const viewedBrandIds = [...new Set(viewed.map(v => v.device.brandId))];

            const allDevices = await Device.findAll({
                where: {
                    id: { [Op.notIn]: viewedIds },
                    embedding: { [Op.ne]: null },
                }
            });

            const scored = allDevices.map(device => {
                let maxSim = 0;
                embeddings.forEach(embed => {
                    const sim = cosineSimilarity(embed, device.embedding);
                    if (sim > maxSim) maxSim = sim;
                });

                if (viewedTypeIds.includes(device.typeId)) maxSim += 0.05;
                if (viewedBrandIds.includes(device.brandId)) maxSim += 0.05;

                return { device, score: maxSim };
            });

            scored.sort((a, b) => b.score - a.score);
            let topDevices = scored.slice(0, 10).map(s => s.device);

            topDevices = topDevices.sort(() => Math.random() - 0.5);

            res.json(topDevices);
        } catch (e) {
            console.error(e);
            res.status(500).json({ message: "Помилка при отриманні рекомендацій" });
        }
    }

    async createDiscount(req, res, next) {
        try {
            const { deviceId, percentage, name, startDate, endDate } = req.body;

            if (!deviceId || !percentage) {
                return next(ApiError.badRequest('Необхідно вказати ID товару та відсоток знижки.'));
            }

            const parsedDeviceId = parseInt(deviceId, 10);
            if (isNaN(parsedDeviceId) || parsedDeviceId <= 0) {
                return next(ApiError.badRequest('ID товару має бути позитивним числом.'));
            }

            const parsedPercentage = parseInt(percentage, 10);
            if (isNaN(parsedPercentage) || parsedPercentage < 1 || parsedPercentage > 100) {
                return next(ApiError.badRequest('Відсоток знижки має бути в діапазоні від 1 до 100.'));
            }

            const device = await Device.findByPk(parsedDeviceId);
            if (!device) {
                return next(ApiError.notFound(`Товар з ID ${parsedDeviceId} не знайдено.`));
            }

            const discountName = name || `Акція ${parsedPercentage}%`;

            const sDate = startDate ? new Date(startDate) : new Date();
            const eDate = endDate && endDate !== '' ? new Date(endDate) : null;

            if (isNaN(sDate.getTime())) {
                return next(ApiError.badRequest('Некоректний формат дати початку.'));
            }
            if (eDate !== null && isNaN(eDate.getTime())) {
                return next(ApiError.badRequest('Некоректний формат дати закінчення.'));
            }

            if (eDate && eDate < sDate) {
                return next(ApiError.badRequest('Дата закінчення має бути після дати початку.'));
            }

            const [discount, created] = await Discount.findOrCreate({
                where: { deviceId: parsedDeviceId },
                defaults: {
                    percentage: parsedPercentage,
                    name: discountName,
                    startDate: sDate,
                    endDate: eDate,
                    deviceId: parsedDeviceId,
                }
            });

            if (!created) {
                await discount.update({
                    percentage: parsedPercentage,
                    name: discountName,
                    startDate: sDate,
                    endDate: eDate,
                });
            }

            const updatedDiscount = await Discount.findOne({
                where: { deviceId: parsedDeviceId }
            });

            return res.json({
                message: created ? 'Знижку успішно створено.' : 'Існуючу знижку успішно оновлено.',
                discount: updatedDiscount,
                device: device.name,
            });

        } catch (err) {
            console.error('CRITICAL SERVER ERROR IN createDiscount:', err.message, err.stack);
            next(ApiError.internal('Непередбачена помилка сервера при обробці знижки.'));
        }
    }

}

module.exports = new DeviceController()

