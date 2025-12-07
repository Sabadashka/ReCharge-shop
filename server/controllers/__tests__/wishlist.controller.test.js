const WishlistController = require('../../controllers/wishlistController');
const ApiError = require('../../error/ApiError');
const { Op } = require('sequelize');

jest.mock('../../models/models', () => ({
    Wishlist: {
        create: jest.fn(),
        findByPk: jest.fn(),
        save: jest.fn(),
        destroy: jest.fn(),
        findAll: jest.fn(),
    },
    WishlistDevice: {
        create: jest.fn(),
        findAll: jest.fn(),
        destroy: jest.fn(),
    },
    Device: {
        attributes: jest.fn(),
    },
    Discount: {
        attributes: jest.fn(),
    }
}));

const { Wishlist, WishlistDevice, Device, Discount } = require('../../models/models');

const mockRes = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
};
const mockNext = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
});


describe('G1: Wishlist CRUD Operations', () => {
    const mockWishlist = {
        id: 1,
        userId: 10,
        name: 'My List',
        save: jest.fn(),
        destroy: jest.fn()
    };

    // T1: Успішне створення нового вішліста
    test('T1: should successfully create a new wishlist', async () => {
        Wishlist.create.mockResolvedValue(mockWishlist);
        const req = { body: { userId: 10, name: 'Vacation Gear' } };

        await WishlistController.create(req, mockRes, mockNext);

        expect(Wishlist.create).toHaveBeenCalledWith({ userId: 10, name: 'Vacation Gear' });
        expect(mockRes.json).toHaveBeenCalledWith(mockWishlist);
    });

    // T2: Успішне оновлення імені вішліста
    test('T2: should successfully update the wishlist name', async () => {
        Wishlist.findByPk.mockResolvedValue(mockWishlist);
        const req = { body: { wishlistId: 1, name: 'Holiday Sale' } };

        await WishlistController.updateWishlist(req, mockRes, mockNext);

        expect(mockWishlist.name).toBe('Holiday Sale');
        expect(mockWishlist.save).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith(mockWishlist);
    });

    // T3: Оновлення: Вішліст не знайдено
    test('T3: should return 400 if wishlist not found during update', async () => {
        Wishlist.findByPk.mockResolvedValue(null);
        const req = { body: { wishlistId: 999, name: 'New Name' } };

        await WishlistController.updateWishlist(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Wishlist not found'));
    });

    // T4: Успішне видалення вішліста
    test('T4: should successfully remove the wishlist', async () => {
        Wishlist.findByPk.mockResolvedValue(mockWishlist);
        const req = { params: { wishlistId: 1 } };

        await WishlistController.removeWishlist(req, mockRes, mockNext);

        expect(Wishlist.findByPk).toHaveBeenCalledWith(1);
        expect(mockWishlist.destroy).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Wishlist successfully removed' });
    });

    // T5: Видалення: Вішліст не знайдено
    test('T5: should return 400 if wishlist not found during removal', async () => {
        Wishlist.findByPk.mockResolvedValue(null);
        const req = { params: { wishlistId: 999 } };

        await WishlistController.removeWishlist(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Wishlist not found'));
    });
});

describe('G2: Device Management', () => {
    const mockWishlist = { id: 1, name: 'Test List' };
    const mockWishlistDevice = { wishlistId: 1, deviceId: 101 };

    // T6: Успішне додавання пристрою до вішліста
    test('T6: should successfully add a device to the specified wishlist', async () => {
        Wishlist.findByPk.mockResolvedValue(mockWishlist);
        WishlistDevice.create.mockResolvedValue(mockWishlistDevice);
        const req = { body: { wishlistId: 1, deviceId: 101 } };

        await WishlistController.addDeviceToFavorite(req, mockRes, mockNext);

        expect(Wishlist.findByPk).toHaveBeenCalledWith(1);
        expect(WishlistDevice.create).toHaveBeenCalledWith(mockWishlistDevice);
        expect(mockRes.json).toHaveBeenCalledWith(mockWishlistDevice);
    });

    // T7: Додавання: Вішліст не знайдено
    test('T7: should return 400 if wishlist not found when adding device', async () => {
        Wishlist.findByPk.mockResolvedValue(null);
        const req = { body: { wishlistId: 999, deviceId: 101 } };

        await WishlistController.addDeviceToFavorite(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Обраний список не знайдено"));
    });

    // T8: Успішне видалення пристрою зі списку вішлістів
    test('T8: should successfully delete device from multiple wishlists', async () => {
        WishlistDevice.destroy.mockResolvedValue(1);
        const req = { body: { wishlistIds: '1,2,3', deviceId: 101 } };

        await WishlistController.deleteFromWishlists(req, mockRes, mockNext);

        expect(WishlistDevice.destroy).toHaveBeenCalledTimes(3);
        expect(WishlistDevice.destroy).toHaveBeenCalledWith({
            where: { wishlistId: 1, deviceId: 101 }
        });
        expect(WishlistDevice.destroy).toHaveBeenCalledWith({
            where: { wishlistId: 3, deviceId: 101 }
        });
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Товар успішно видалено з вибраних списків улюбленого' });
    });

    // T9: Видалення: Невірний формат ID
    test('T9: should return 400 if wishlistIds format is invalid', async () => {
        const req = { body: { wishlistIds: '1,abc,3', deviceId: 101 } };

        await WishlistController.deleteFromWishlists(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Невірний формат ID вишлістів'));
        expect(WishlistDevice.destroy).not.toHaveBeenCalled();
    });
});

describe('G3: Data Retrieval and Discount Logic', () => {
    const userId = 10;
    const wishlistId = 1;
    const activeDiscount = { percentage: 10, startDate: new Date(Date.now() - 1000).toISOString(), endDate: new Date(Date.now() + 86400000).toISOString() };
    const inactiveDiscount = { percentage: 20, startDate: '2020-01-01', endDate: '2020-01-02' };

    const mockWishlistDeviceData = (id, price, discount, name = 'Device') => ({
        wishlistId: 1,
        deviceId: id,
        device: {
            id,
            name: `${name}_${id}`,
            price,
            rating: 5,
            images: '[]',
            discount: discount,
            toJSON: jest.fn(function() { return { id: this.id, name: this.name, price: this.price, rating: this.rating, images: this.images, discount: this.discount }; }),
        }
    });

    // T10: Успішне отримання списків бажань за ID користувача
    test('T10: should return all wishlists for a given userId', async () => {
        const mockLists = [{ id: 1, name: 'List 1' }, { id: 2, name: 'List 2' }];
        Wishlist.findAll.mockResolvedValue(mockLists);
        const req = { params: { userId } };

        await WishlistController.getFavoritesByUserId(req, mockRes, mockNext);

        expect(Wishlist.findAll).toHaveBeenCalledWith({ where: { userId } });
        expect(mockRes.json).toHaveBeenCalledWith(mockLists);
    });

    // T11: Користувач не має списків бажань
    test('T11: should return an empty array if no wishlists are found for the userId', async () => {
        Wishlist.findAll.mockResolvedValue([]);
        const req = { params: { userId } };

        await WishlistController.getFavoritesByUserId(req, mockRes, mockNext);

        expect(mockRes.json).toHaveBeenCalledWith([]);
    });

    // T12: Успішне отримання пристроїв з обчисленням активної знижки
    test('T12: should return devices with correct finalPrice and active discount', async () => {
        const device1 = mockWishlistDeviceData(1, 1000, activeDiscount); // 10% знижка
        Wishlist.findByPk.mockResolvedValue({ id: wishlistId, name: 'Test List' });
        WishlistDevice.findAll.mockResolvedValue([
            { device: device1.device }
        ]);

        const req = { params: { wishlistId } };
        await WishlistController.getFavoriteDevices(req, mockRes, mockNext);

        const result = mockRes.json.mock.calls[0][0][0];

        expect(result.devices.length).toBe(1);
        expect(result.name).toBe('Test List');
        expect(result.devices[0].device.finalPrice).toBe(900);
        expect(result.devices[0].device.activeDiscount).toEqual(activeDiscount);
    });

    // T13: Отримання пристроїв без активної знижки (неактивна/відсутня)
    test('T13: should return original price if discount is inactive or null', async () => {
        const device2 = mockWishlistDeviceData(2, 500, inactiveDiscount); // Неактивна знижка
        Wishlist.findByPk.mockResolvedValue({ id: wishlistId, name: 'Test List' });
        WishlistDevice.findAll.mockResolvedValue([
            { device: device2.device }
        ]);

        const req = { params: { wishlistId } };
        await WishlistController.getFavoriteDevices(req, mockRes, mockNext);

        const result = mockRes.json.mock.calls[0][0][0];

        // Ціна має залишитися 500
        expect(result.devices[0].device.finalPrice).toBe(500);
        expect(result.devices[0].device.activeDiscount).toBeNull();
    });

    // T14: getFavoriteDevices: Вішліст не знайдено
    test('T14: should return 400 if wishlist not found in getFavoriteDevices', async () => {
        Wishlist.findByPk.mockResolvedValue(null);
        const req = { params: { wishlistId: 999 } };

        await WishlistController.getFavoriteDevices(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Список обраного не знайдено"));
    });

    // T15: getFavoriteDevices: Порожній вішліст
    test('T15: should return an empty array if there are no devices in the wishlist', async () => {
        Wishlist.findByPk.mockResolvedValue({ id: wishlistId, name: 'Empty List' });
        WishlistDevice.findAll.mockResolvedValue([]);

        const req = { params: { wishlistId } };
        await WishlistController.getFavoriteDevices(req, mockRes, mockNext);

        const result = mockRes.json.mock.calls[0][0];

        expect(result.length).toBe(0);
    });
});