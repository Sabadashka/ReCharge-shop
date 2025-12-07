const BasketController = require('../../controllers/basketController');
const ApiError = require('../../error/ApiError');

jest.mock('../../models/models', () => ({
    Basket: {
        findOne: jest.fn(),
        create: jest.fn(),
    },
    BasketDevice: {
        findOne: jest.fn(),
        create: jest.fn(),
        destroy: jest.fn(),
    },
    Device: {
        attributes: jest.fn(),
    },
    Discount: {
        attributes: jest.fn(),
    }
}));

const { Basket, BasketDevice, Device, Discount } = require('../../models/models');

const mockRes = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
};
const mockNext = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
});

describe('G1: addItem', () => {
    const userId = 10;
    const deviceId = 101;
    const mockBasket = { id: 5, userId };
    const mockBasketDevice = { basketId: 5, deviceId };

    // T1: Успішне додавання, кошик вже існує
    test('T1: should add device to existing basket', async () => {
        Basket.findOne.mockResolvedValue(mockBasket);
        BasketDevice.findOne.mockResolvedValue(null);
        BasketDevice.create.mockResolvedValue(mockBasketDevice);

        const req = { body: { userId, deviceId } };
        await BasketController.addItem(req, mockRes);

        expect(Basket.create).not.toHaveBeenCalled();
        expect(BasketDevice.findOne).toHaveBeenCalledWith({ where: { basketId: mockBasket.id, deviceId } });
        expect(BasketDevice.create).toHaveBeenCalledWith(mockBasketDevice);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Пристрій додано в кошик', basketDevice: mockBasketDevice });
    });

    // T2: Успішне додавання, кошик створюється
    test('T2: should create a new basket if none exists and then add device', async () => {
        Basket.findOne.mockResolvedValue(null);
        Basket.create.mockResolvedValue(mockBasket);
        BasketDevice.findOne.mockResolvedValue(null);
        BasketDevice.create.mockResolvedValue(mockBasketDevice);

        const req = { body: { userId, deviceId } };
        await BasketController.addItem(req, mockRes);

        expect(Basket.create).toHaveBeenCalledWith({ userId });
        expect(BasketDevice.create).toHaveBeenCalledWith(mockBasketDevice);
        expect(mockRes.json).toHaveBeenCalled();
    });

    // T3: Пристрій вже є в кошику
    test('T3: should return 400 if device already exists in the basket', async () => {
        Basket.findOne.mockResolvedValue(mockBasket);
        BasketDevice.findOne.mockResolvedValue(mockBasketDevice); // Вже існує

        const req = { body: { userId, deviceId } };
        await BasketController.addItem(req, mockRes);

        expect(BasketDevice.create).not.toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Цей пристрій вже є в кошику' });
    });

    // T4: Обробка помилки сервера
    test('T4: should return 500 on unexpected database error', async () => {
        Basket.findOne.mockRejectedValue(new Error('DB connection failed'));

        const req = { body: { userId, deviceId } };
        await BasketController.addItem(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Виникла помилка при додаванні пристрою в кошик' });
    });
});

describe('G2: deleteItem', () => {
    const userId = 10;
    const deviceId = 101;
    const mockBasket = { id: 5, userId };
    const mockBasketItem = { id: 10, basketId: 5, deviceId, destroy: jest.fn() };

    // T5: Успішне видалення
    test('T5: should successfully delete device from the basket', async () => {
        Basket.findOne.mockResolvedValue(mockBasket);
        BasketDevice.findOne.mockResolvedValue(mockBasketItem);

        const req = { body: { userId, deviceId } };
        await BasketController.deleteItem(req, mockRes, mockNext);

        expect(mockBasketItem.destroy).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Товар успішно видалено з кошика' });
    });

    // T6: Відсутній userId або deviceId
    test('T6: should return 400 if userId or deviceId is missing', async () => {
        const req = { body: { userId } };
        await BasketController.deleteItem(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Необхідні userId та deviceId'));
    });

    // T7: Кошик користувача не знайдено
    test('T7: should return 400 if basket is not found for the user', async () => {
        Basket.findOne.mockResolvedValue(null);

        const req = { body: { userId: 999, deviceId } };
        await BasketController.deleteItem(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Кошик не знайдено'));
    });

    // T8: Пристрій не знайдено в кошику
    test('T8: should return 400 if device is not found in the basket', async () => {
        Basket.findOne.mockResolvedValue(mockBasket);
        BasketDevice.findOne.mockResolvedValue(null);

        const req = { body: { userId, deviceId: 999 } };
        await BasketController.deleteItem(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Цього товару немає в кошику'));
        expect(mockBasketItem.destroy).not.toHaveBeenCalled();
    });
});

describe('G3: getBasketItems', () => {
    const userId = 10;
    const activeDiscount = { percentage: 20, startDate: new Date(Date.now() - 1000).toISOString(), endDate: new Date(Date.now() + 86400000).toISOString() };
    const expiredDiscount = { percentage: 10, startDate: '2020-01-01', endDate: '2020-01-02' };

    const mockDeviceData = (id, price, discount) => ({
        id,
        name: `Device ${id}`,
        price,
        images: '[]',
        discount,
        toJSON: jest.fn(function() { return { id: this.id, name: this.name, price: this.price, images: this.images, discount: this.discount }; }),
    });

    const mockBasket = (devices) => ({
        id: 5,
        userId,
        basket_devices: devices.map(d => ({
            id: d.id,
            deviceId: d.device.id,
            quantity: 1,
            device: d.device
        })),
    });

    // T9: Успішне отримання з активною та неактивною знижкою
    test('T9: should return items with calculated final price and active discount data', async () => {
        const device1 = mockDeviceData(1, 1000, activeDiscount);
        const device2 = mockDeviceData(2, 500, expiredDiscount);
        const device3 = mockDeviceData(3, 200, null);

        const basket = mockBasket([
            { id: 11, device: device1 },
            { id: 12, device: device2 },
            { id: 13, device: device3 }
        ]);

        Basket.findOne.mockResolvedValue(basket);

        const req = { query: { userId } };
        await BasketController.getBasketItems(req, mockRes);

        const result = mockRes.json.mock.calls[0][0];

        // Перевірка активної знижки (Device 1)
        expect(result.find(item => item.device.id === 1).device.finalPrice).toBe(800);
        expect(result.find(item => item.device.id === 1).device.activeDiscount).toEqual(activeDiscount);

        // Перевірка неактивної знижки (Device 2)
        expect(result.find(item => item.device.id === 2).device.finalPrice).toBe(500);
        expect(result.find(item => item.device.id === 2).device.activeDiscount).toBeNull();

        // Перевірка відсутності знижки (Device 3)
        expect(result.find(item => item.device.id === 3).device.finalPrice).toBe(200);
        expect(result.find(item => item.device.id === 3).device.activeDiscount).toBeNull();
    });

    // T10: Кошик не знайдено
    test('T10: should return 404 if basket is not found for the user', async () => {
        Basket.findOne.mockResolvedValue(null);

        const req = { query: { userId: 999 } };
        await BasketController.getBasketItems(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Кошик не знайдений" });
    });

    // T11: Помилка сервера при отриманні
    test('T11: should return 500 on unexpected server error', async () => {
        Basket.findOne.mockRejectedValue(new Error('Internal DB failure'));

        const req = { query: { userId } };
        await BasketController.getBasketItems(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Помилка сервера" });
    });
});