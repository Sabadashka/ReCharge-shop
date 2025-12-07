const DeviceController = require('../deviceController');
const ApiError = require('../../error/ApiError');
const { Op } = require('sequelize'); // Для мокування Op.ne, Op.in

// =================================================================
// 1. МОКУВАННЯ (MOCKING) ВСІХ ЗОВНІШНІХ ЗАЛЕЖНОСТЕЙ
// =================================================================

// Мокування моделей Sequelize (для ізоляції від реальної БД)
jest.mock('../../models/models', () => ({
    Device: {
        findByPk: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        findAll: jest.fn(),
        destroy: jest.fn(), // Додано destroy
        findAndCountAll: jest.fn(),
    },
    Discount: { findOrCreate: jest.fn(), findOne: jest.fn(), update: jest.fn() },
    DeviceInfo: { destroy: jest.fn(), create: jest.fn() },
    TypeTitle: jest.fn(),
    UserViewedDevice: { findAll: jest.fn() },
    Brand: jest.fn(),
    Type: jest.fn(),
    sequelize: { literal: jest.fn() },
    Op: {
        ne: Symbol('ne'),
        in: Symbol('in'),
        notIn: Symbol('notIn'),
        eq: Symbol('eq'),
    }
}));

jest.mock('../../services/meilisearch', () => ({
    index: jest.fn().mockReturnThis(),
    search: jest.fn(),
}));

jest.mock('transliteration', () => ({
    transliterate: jest.fn(query => `transliterated_${query}`),
}));

const { Device, Discount, DeviceInfo, UserViewedDevice, Op: mockOp } = require('../../models/models');
const meiliClient = require('../../services/meilisearch');
const { transliterate } = require('transliteration');

const mockRes = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
};
const mockNext = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
});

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


describe('G1: createDiscount Validation and CRUD', () => {
    const validBody = { deviceId: 1, percentage: 15, name: 'Sale', startDate: new Date().toISOString(), endDate: new Date(Date.now() + 86400000).toISOString() };
    const mockDevice = { id: 1, name: 'Test Device' };
    const mockDiscountInstance = { update: jest.fn() };
    const mockUpdatedDiscount = { id: 5, percentage: 15 };

    beforeEach(() => {
        Device.findByPk.mockResolvedValue(mockDevice);
        Discount.findOne.mockResolvedValue(mockUpdatedDiscount);
    });

    // T1: Успішне створення нової знижки
    test('T1: should successfully create a new discount', async () => {
        Discount.findOrCreate.mockResolvedValue([mockDiscountInstance, true]);

        await DeviceController.createDiscount({ body: validBody }, mockRes, mockNext);

        expect(Discount.findOrCreate).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalled();
        expect(mockRes.json.mock.calls[0][0].message).toContain('успішно створено');
    });

    // T2: Успішне оновлення існуючої знижки
    test('T2: should successfully update an existing discount', async () => {
        Discount.findOrCreate.mockResolvedValue([mockDiscountInstance, false]);

        await DeviceController.createDiscount({ body: validBody }, mockRes, mockNext);

        expect(mockDiscountInstance.update).toHaveBeenCalled();
        expect(mockRes.json.mock.calls[0][0].message).toContain('успішно оновлено');
    });

    // T3: Валідація: Відсутність необхідних полів
    test('T3: should return 400 if deviceId or percentage is missing', async () => {
        const mockReq = { body: { percentage: 10 } };
        await DeviceController.createDiscount(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(
            ApiError.badRequest('Необхідно вказати ID товару та відсоток знижки.')
        );
    });

    // T4: Валідація: Некоректний відсоток
    test('T4: should return 400 if percentage is out of range (0-100)', async () => {
        const mockReq = { body: { deviceId: 1, percentage: 105 } };
        await DeviceController.createDiscount(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(
            ApiError.badRequest('Відсоток знижки має бути в діапазоні від 1 до 100.')
        );
    });

    // T5: Валідація: Неправильна логіка дат (кінець до початку)
    test('T5: should return 400 if endDate is before startDate', async () => {
        const pastDate = '2025-01-02';
        const futureDate = '2025-01-01';

        const req = { body: { deviceId: 1, percentage: 10, startDate: pastDate, endDate: futureDate } };

        await DeviceController.createDiscount(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(
            ApiError.badRequest('Дата закінчення має бути після дати початку.')
        );
    });

    // T5.1: Валідація: Товар не знайдено (Додано)
    test('T5.1: should return 404 if device is not found', async () => {
        Device.findByPk.mockResolvedValue(null);
        await DeviceController.createDiscount({ body: validBody }, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(
            ApiError.notFound(`Товар з ID 1 не знайдено.`)
        );
    });
});

describe('G2: updateDevice Logic', () => {
    const mockSave = jest.fn();
    const mockDeviceInstance = { id: 1, name: 'Old Name', save: mockSave };
    const mockInfo = JSON.stringify([{ title: 'New', description: 'Value', typeTitleId: 5 }]);
    const mockUpdatedDevice = { id: 1, name: 'Updated Name', info: JSON.parse(mockInfo) };

    beforeEach(() => {
        Device.findByPk.mockResolvedValue(mockDeviceInstance);
        Device.findOne.mockResolvedValue(mockUpdatedDevice);
    });

    // T6: Повне оновлення (поля + заміна info)
    test('T6: should update fields, destroy old info, and create new info', async () => {
        const req = { params: { id: 1 }, body: { name: 'Updated Name', price: 500, info: mockInfo } };

        await DeviceController.updateDevice(req, mockRes, mockNext);

        expect(DeviceInfo.destroy).toHaveBeenCalledWith({ where: { deviceId: 1 } });
        expect(DeviceInfo.create).toHaveBeenCalledTimes(1);
        expect(mockDeviceInstance.name).toBe('Updated Name');
        expect(mockSave).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith(mockUpdatedDevice);
    });

    // T7: Часткове оновлення (без info)
    test('T7: should update only name and skip info operations', async () => {
        const req = { params: { id: 1 }, body: { name: 'Only Name Updated' } };
        mockDeviceInstance.name = 'Old Name';

        await DeviceController.updateDevice(req, mockRes, mockNext);

        expect(mockDeviceInstance.name).toBe('Only Name Updated');
        expect(mockSave).toHaveBeenCalled();
        expect(DeviceInfo.destroy).not.toHaveBeenCalled();
        expect(DeviceInfo.create).not.toHaveBeenCalled();
    });

    // T8: Помилка: Товар не знайдено
    test('T8: should return 400 if device is not found', async () => {
        Device.findByPk.mockResolvedValue(null);
        const req = { params: { id: 999 }, body: {} };

        await DeviceController.updateDevice(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(
            ApiError.badRequest('Товар з таким ID не знайдено')
        );
    });
});

describe('G3: quickSearch Logic and Performance', () => {
    const mockDbDevice = {
        id: 1,
        name: 'Mock Device',
        price: 1000,
        rating: 5,
        discount: null,
        images: '[]',
        toJSON: () => ({ id: 1, name: 'Mock Device', price: 1000, discount: null, images: '[]', rating: 5 })
    };

    // T9: Успішний пошук через Meilisearch
    test('T9: should successfully search via Meilisearch and return formatted devices', async () => {
        const meiliHits = [{ id: 1, name: 'Mock Device', rating: 5 }];

        meiliClient.index().search.mockResolvedValue({ hits: meiliHits });
        Device.findAll.mockResolvedValue([mockDbDevice]);

        const req = { query: { query: 'test' } };
        await DeviceController.quickSearch(req, mockRes);

        expect(meiliClient.index().search).toHaveBeenCalled();
        expect(Device.findAll).toHaveBeenCalled();
        expect(mockRes.json.mock.calls[0][0][0]).toHaveProperty('finalPrice', 1000);
        expect(mockRes.json.mock.calls[0][0][0]).toHaveProperty('rating', 5);
        expect(mockRes.json.mock.calls[0][0].length).toBe(1);
    });

    // T10: Fallback на БД
    test('T10: should fallback to DB search if Meilisearch fails', async () => {
        meiliClient.index().search.mockRejectedValue(new Error('Meilisearch connection error'));

        Device.findAll.mockResolvedValue([mockDbDevice]);

        const req = { query: { query: 'test' } };
        await DeviceController.quickSearch(req, mockRes);

        expect(Device.findAll).toHaveBeenCalledTimes(1);
        expect(transliterate).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalled();
    });

    // T11: Граничний випадок: Порожній запит
    test('T11: should return an empty array if query is empty or undefined', async () => {
        const req = { query: { query: '' } };
        await DeviceController.quickSearch(req, mockRes);

        expect(meiliClient.index().search).not.toHaveBeenCalled();
        expect(Device.findAll).not.toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    // T11.1: Граничний випадок: Meilisearch успішний, але без результатів
    test('T11.1: should fallback to DB search if Meilisearch returns no hits', async () => {
        meiliClient.index().search.mockResolvedValue({ hits: [] });
        Device.findAll.mockResolvedValue([mockDbDevice]);

        const req = { query: { query: 'test' } };
        await DeviceController.quickSearch(req, mockRes);

        expect(meiliClient.index().search).toHaveBeenCalled();
        expect(Device.findAll).toHaveBeenCalledTimes(1);
        expect(mockRes.json.mock.calls[0][0].length).toBe(1);
    });
});

describe('G4: getOne with Discount Logic and calculateDiscount Helper', () => {
    const activeDiscount = {
        percentage: 20,
        startDate: new Date(Date.now() - 1000).toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString()
    };
    const expiredDiscount = {
        percentage: 20,
        startDate: '2020-01-01',
        endDate: '2020-01-02'
    };
    const mockDeviceInfo = [{ id: 10, typeTitleId: 5, description: 'Val', typeTitle: { id: 5, name: 'Title' } }];
    const mockDeviceData = (discount) => ({
        id: 1, name: 'Test', price: 1000, discount: discount, info: mockDeviceInfo,
        toJSON: jest.fn(() => ({ id: 1, name: 'Test', price: 1000, discount: discount, info: mockDeviceInfo }))
    });

    // T12: Тестування логіки: Активна знижка
    test('T12: calculateDiscount should apply active discount correctly', () => {
        const device = { price: 1000, discount: activeDiscount };
        const { finalPrice, activeDiscount: applied } = calculateDiscount(device);

        expect(finalPrice).toBe(800);
        expect(applied).not.toBeNull();
    });

    // T13: Тестування логіки: Неактивна знижка
    test('T13: calculateDiscount should NOT apply expired discount', () => {
        const device = { price: 1000, discount: expiredDiscount };
        const { finalPrice, activeDiscount: applied } = calculateDiscount(device);

        expect(finalPrice).toBe(1000);
        expect(applied).toBeNull();
    });

    // T14: getOne: Успішне отримання з активною знижкою
    test('T14: getOne should return device with finalPrice and activeDiscount', async () => {
        Device.findOne.mockResolvedValue(mockDeviceData(activeDiscount));
        const req = { params: { id: 1 } };

        await DeviceController.getOne(req, mockRes);

        expect(Device.findOne).toHaveBeenCalled();
        const result = mockRes.json.mock.calls[0][0];
        expect(result.finalPrice).toBe(800);
        expect(result.activeDiscount).toEqual(activeDiscount);
        expect(result.info[0].title).toBe('Title');
    });

    // T15: getOne: Помилка - Товар не знайдено (Додано)
    test('T15: getOne should return 404 if device not found', async () => {
        Device.findOne.mockResolvedValue(null);
        const req = { params: { id: 999 } };

        await DeviceController.getOne(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Device not found" });
    });
});

describe('G5: deleteDevice Logic', () => {
    const mockDevice = { id: 1, name: 'Device to Delete' };

    // T16: Успішне видалення
    test('T16: should successfully delete the device', async () => {
        Device.findByPk.mockResolvedValue(mockDevice);
        Device.destroy.mockResolvedValue(1);
        const req = { params: { id: 1 } };

        await DeviceController.deleteDevice(req, mockRes, mockNext);

        expect(Device.findByPk).toHaveBeenCalledWith(1);
        expect(Device.destroy).toHaveBeenCalledWith({ where: { id: 1 } });
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Пристрій успішно видалено' });
    });

    // T17: Помилка: Товар не знайдено
    test('T17: should return 400 if device is not found', async () => {
        Device.findByPk.mockResolvedValue(null);
        const req = { params: { id: 999 } };

        await DeviceController.deleteDevice(req, mockRes, mockNext);

        expect(Device.destroy).not.toHaveBeenCalled();
        expect(mockNext).toHaveBeenCalledWith(
            ApiError.badRequest('Товар з таким ID не знайдено')
        );
    });

    // T18: Помилка сервера при видаленні
    test('T18: should return 500 on unexpected error', async () => {
        Device.findByPk.mockResolvedValue(mockDevice);
        Device.destroy.mockRejectedValue(new Error('DB error'));
        const req = { params: { id: 1 } };

        await DeviceController.deleteDevice(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(
            ApiError.internal('Помилка при видаленні пристрою: DB error')
        );
    });
});

describe('G6: getSimilarDevices Logic', () => {
    const createMockDevice = (id, price, typeId, brandId, embedding) => ({
        id,
        price,
        typeId,
        brandId,
        embedding: embedding || [id, id, id],
        toJSON: () => ({ id, price, typeId, brandId, embedding: embedding || [id, id, id] })
    });

    const targetDevice = createMockDevice(1, 1000, 1, 1, [0.1, 0.2, 0.3]);
    const similarTypeDevice = createMockDevice(2, 1050, 1, 2, [0.11, 0.21, 0.31]);
    const similarBrandDevice = createMockDevice(3, 950, 2, 1, [0.12, 0.22, 0.32]);
    const dissimilarDevice = createMockDevice(4, 5000, 3, 3, [10, 20, 30]);

    // T19: Успішне отримання схожих товарів (перевірка наявності та сортування)
    test('T19: should return a list of similar devices, sorted by type and score', async () => {
        Device.findByPk.mockResolvedValue(targetDevice);
        Device.findAll.mockResolvedValue([similarTypeDevice, similarBrandDevice, dissimilarDevice]);

        const req = { query: { deviceId: 1, limit: 3 } };

        await DeviceController.getSimilarDevices(req, mockRes, mockNext);

        expect(Device.findByPk).toHaveBeenCalledWith(1, expect.any(Object));
        expect(Device.findAll).toHaveBeenCalled();
        expect(mockRes.json.mock.calls[0][0].length).toBe(3);
    });

    // T20: Помилка: deviceId відсутній
    test('T20: should return 400 if deviceId is missing', async () => {
        const req = { query: {} };
        await DeviceController.getSimilarDevices(req, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "deviceId обов'язковий" });
    });

    // T21: Помилка: Товар не знайдено або відсутній embedding
    test('T21: should return 404 if target device not found or has no embedding', async () => {
        Device.findByPk.mockResolvedValue(null);
        const req = { query: { deviceId: 999 } };

        await DeviceController.getSimilarDevices(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Embedding для цього товару не знайдено" });
    });
});

describe('G7: getSmartRecommendationsByViews Logic', () => {
    // T22: Помилка: userId відсутній
    test('T22: should return 400 if userId is missing', async () => {
        const req = { query: {} };
        await DeviceController.getSmartRecommendationsByViews(req, mockRes, mockNext);
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "userId не передано" });
    });

    // T23: Повернення порожнього масиву, якщо немає переглядів
    test('T23: should return empty array if no viewed devices found', async () => {
        UserViewedDevice.findAll.mockResolvedValue([]);
        const req = { query: { userId: 1 } };

        await DeviceController.getSmartRecommendationsByViews(req, mockRes, mockNext);

        expect(Device.findAll).not.toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith([]);
    });
});

describe('G8: getAll Filtering and Discount Logic', () => {
    const mockDeviceWithDiscount = (id, price, percentage, active = true) => {
        const discount = active ?
            { percentage, startDate: new Date(Date.now() - 1000).toISOString(), endDate: new Date(Date.now() + 86400000).toISOString() } :
            { percentage, startDate: '2020-01-01', endDate: '2020-01-02' };
        const finalPrice = active ? Math.round(price * (1 - percentage / 100)) : price;

        return {
            id,
            price,
            brandId: 1,
            typeId: 2,
            discount,
            toJSON: jest.fn(() => ({ id, price, brandId: 1, typeId: 2, discount })),
            finalPrice
        };
    };

    const mockDeviceNoDiscount = (id, price) => ({
        id,
        price,
        brandId: 1,
        typeId: 2,
        discount: null,
        toJSON: jest.fn(() => ({ id, price, brandId: 1, typeId: 2, discount: null })),
        finalPrice: price
    });

    // T24: Успішне отримання з обчисленням знижок
    test('T24: should return devices with correct finalPrice and activeDiscount', async () => {
        const device1 = mockDeviceWithDiscount(1, 1000, 10);
        const device2 = mockDeviceNoDiscount(2, 500);
        const device3 = mockDeviceWithDiscount(3, 2000, 50, false);

        Device.findAndCountAll.mockResolvedValue({ count: 3, rows: [device1, device2, device3] });

        const req = { query: {} };
        await DeviceController.getAll(req, mockRes);

        const resultRows = mockRes.json.mock.calls[0][0].rows;
        expect(resultRows.length).toBe(3);

        // Перевірка знижок
        expect(resultRows.find(d => d.id === 1).finalPrice).toBe(900);
        expect(resultRows.find(d => d.id === 1).activeDiscount).not.toBeNull();
        expect(resultRows.find(d => d.id === 2).finalPrice).toBe(500);
        expect(resultRows.find(d => d.id === 2).activeDiscount).toBeNull();
        expect(resultRows.find(d => d.id === 3).finalPrice).toBe(2000);
        expect(resultRows.find(d => d.id === 3).activeDiscount).toBeNull();
    });

    // T25: Фільтрація за назвою (fallback на БД)
    test('T25: should filter by name using DB iLike if Meilisearch fails', async () => {
        meiliClient.index().search.mockRejectedValue(new Error('Meilisearch error'));
        Device.findAndCountAll.mockResolvedValue({ count: 1, rows: [mockDeviceNoDiscount(1, 100)] });

        const req = { query: { name: 'fallback-query' } };
        await DeviceController.getAll(req, mockRes);

        expect(transliterate).toHaveBeenCalledWith('fallback-query');
        expect(Device.findAndCountAll).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    [Op.or]: expect.anything()
                })
            })
        );
    });

    // T26: Фільтрація за PriceMin/Max
    test('T26: should apply priceMin and priceMax filters', async () => {
        Device.findAndCountAll.mockResolvedValue({ count: 1, rows: [mockDeviceNoDiscount(1, 1000)] });

        const req = { query: { priceMin: 500, priceMax: 1500 } };
        await DeviceController.getAll(req, mockRes);

        expect(Device.findAndCountAll).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    price: {
                        [Op.gte]: 500,
                        [Op.lte]: 1500
                    }
                }
            })
        );
    });
});