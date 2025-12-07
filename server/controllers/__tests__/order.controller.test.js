const OrderController = require('../orderController');
const ApiError = require('../../error/ApiError');
const { Op, fn, col } = require('sequelize');
const dayjs = require('dayjs');

jest.mock('../../models/models', () => ({
    Order: {
        create: jest.fn(),
        findAndCountAll: jest.fn(),
        findOne: jest.fn(),
        findByPk: jest.fn(),
        destroy: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
    },
    OrderItem: {
        create: jest.fn(),
        destroy: jest.fn(),
        findAll: jest.fn(),
    },
    Device: {
        findByPk: jest.fn(),
    },
}));

jest.mock('sequelize', () => {
    const original = jest.requireActual('sequelize');
    return {
        ...original,
        fn: jest.fn(original.fn),
        col: jest.fn(original.col),
        Op: original.Op,
    };
});

const { Order, OrderItem, Device } = require('../../models/models');

const mockRes = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
};
const mockNext = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
});

describe('G1: create Order', () => {
    const mockOrderItems = [
        { deviceId: 101, description: '{"color": "red"}' },
        { deviceId: 102, description: '{"size": "L"}' },
    ];
    const mockReq = {
        body: {
            userId: 1,
            orderData: { status: 'processing' },
            orderItems: mockOrderItems,
        },
    };
    const mockOrder = { id: 1, userId: 1, status: 'processing' };

    // T1: Успішне створення ордера з елементами
    test('T1: should create an order and corresponding order items', async () => {
        Order.create.mockResolvedValue(mockOrder);
        OrderItem.create.mockResolvedValue({});

        await OrderController.create(mockReq, mockRes, mockNext);

        expect(Order.create).toHaveBeenCalledWith({
            userId: 1,
            status: 'processing',
        });
        expect(OrderItem.create).toHaveBeenCalledTimes(2);
        expect(mockRes.json).toHaveBeenCalledWith(mockOrder);
    });

    // T2: Створення ордера без елементів (порожній ордер)
    test('T2: should create an order even if orderItems are missing', async () => {
        const req = { body: { userId: 2, orderData: {} } };
        const orderWithoutItems = { id: 2, userId: 2, status: 'pending' };
        Order.create.mockResolvedValue(orderWithoutItems);

        await OrderController.create(req, mockRes, mockNext);

        expect(Order.create).toHaveBeenCalledWith({
            userId: 2,
            status: 'pending',
        });
        expect(OrderItem.create).not.toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith(orderWithoutItems);
    });

    // T3: Обробка помилки сервера
    test('T3: should call next with ApiError on failure (e.g., DB error)', async () => {
        const errorMessage = 'DB failure';
        Order.create.mockRejectedValue(new Error(errorMessage));

        await OrderController.create(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest(errorMessage));
    });

    // T17: Обробка помилки при створенні OrderItem
    test('T17: should call next with ApiError if OrderItem creation fails (e.g., non-existent deviceId)', async () => {
        const orderId = 3;
        const errorMessage = 'Foreign Key Constraint Violation: deviceId not found';
        Order.create.mockResolvedValue({ id: orderId });
        OrderItem.create
            .mockResolvedValueOnce({})
            .mockRejectedValueOnce(new Error(errorMessage));

        await OrderController.create(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest(errorMessage));
        expect(mockRes.json).not.toHaveBeenCalled();
    });
});

describe('G2: get Orders', () => {
    const mockDeviceData = { name: 'Laptop', price: 1000, images: '[]' };
    const mockOrderData = {
        id: 1,
        userId: 1,
        orderItems: [
            { id: 10, deviceId: 1, description: '{}', Device: mockDeviceData },
        ],
    };

    // T4: Успішне отримання всіх ордерів користувача
    test('T4: should return paginated list of orders for a user', async () => {
        const mockResult = { count: 1, rows: [mockOrderData] };
        Order.findAndCountAll.mockResolvedValue(mockResult);

        const req = { query: { userId: 1, page: 1, limit: 10 } };
        await OrderController.getAll(req, mockRes, mockNext);

        expect(Order.findAndCountAll).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    // T5: Користувач не має ордерів
    test('T5: should return a message if user has no orders', async () => {
        Order.findAndCountAll.mockResolvedValue({ count: 0, rows: [] });

        const req = { query: { userId: 999 } };
        await OrderController.getAll(req, mockRes, mockNext);

        expect(mockRes.json).toHaveBeenCalledWith({ message: "У вас ще немає замовлень." });
    });

    // T6: Успішне отримання одного ордера
    test('T6: should return a specific order by ID', async () => {
        Order.findOne.mockResolvedValue(mockOrderData);

        const req = { params: { orderId: 1 } };
        await OrderController.getOne(req, mockRes, mockNext);

        expect(Order.findOne).toHaveBeenCalledWith({
            where: { id: 1 },
            include: expect.any(Array),
        });
        expect(mockRes.json).toHaveBeenCalledWith(mockOrderData);
    });

    // T7: Ордер не знайдено
    test('T7: should return 404 if order is not found by ID', async () => {
        Order.findOne.mockResolvedValue(null);

        const req = { params: { orderId: 999 } };
        await OrderController.getOne(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Order not found" });
    });

    // T18: getAll - Обробка параметрів пагінації за замовчуванням
    test('T18: should use default limit=50 and page=1 when not provided', async () => {
        Order.findAndCountAll.mockResolvedValue({ count: 1, rows: [mockOrderData] });
        const req = { query: { userId: 1 } }; // Немає page і limit

        await OrderController.getAll(req, mockRes, mockNext);

        expect(Order.findAndCountAll).toHaveBeenCalledWith(
            expect.objectContaining({
                limit: 50,
                offset: 0,
            })
        );
    });

    // T19: getAll - Обробка помилки бази даних
    test('T19: should call next with ApiError on DB failure in getAll', async () => {
        const errorMessage = 'Network error while fetching orders';
        Order.findAndCountAll.mockRejectedValue(new Error(errorMessage));
        const req = { query: { userId: 1 } };

        await OrderController.getAll(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest(errorMessage));
        expect(mockRes.json).not.toHaveBeenCalled();
    });
});

describe('G3: update/delete Order', () => {
    const mockOrderInstance = {
        id: 1,
        status: 'pending',
        destroy: jest.fn().mockResolvedValue(),
        update: jest.fn().mockResolvedValue(),
    };

    // T8: Успішне оновлення статусу
    test('T8: should successfully update order status', async () => {
        Order.findByPk.mockResolvedValue(mockOrderInstance);

        const req = { params: { orderId: 1 }, body: { status: 'shipped' } };
        await OrderController.update(req, mockRes, mockNext);

        expect(Order.findByPk).toHaveBeenCalledWith(1);
        expect(mockOrderInstance.update).toHaveBeenCalledWith({ status: 'shipped' });
        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json.mock.calls[0][0].message).toContain('updated successfully');
    });

    // T9: Спроба оновити неіснуючий ордер
    test('T9: should return 404 when trying to update non-existent order', async () => {
        Order.findByPk.mockResolvedValue(null);

        const req = { params: { orderId: 999 }, body: { status: 'shipped' } };
        await OrderController.update(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Order not found" });
    });

    // T21: Успішне оновлення без додаткових полів
    test('T21: should correctly update the order with only the status field', async () => {
        Order.findByPk.mockResolvedValue(mockOrderInstance);

        const req = { params: { orderId: 1 }, body: { status: 'completed' } };
        await OrderController.update(req, mockRes, mockNext);

        // Перевіряємо, що в метод update було передано лише { status: 'completed' }
        expect(mockOrderInstance.update).toHaveBeenCalledWith({ status: 'completed' });
        expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    // T10: Успішне видалення ордера
    test('T10: should successfully delete order and associated items', async () => {
        Order.findByPk.mockResolvedValue(mockOrderInstance);
        OrderItem.destroy.mockResolvedValue(1);

        const req = { params: { orderId: 1 } };
        await OrderController.delete(req, mockRes, mockNext);

        expect(Order.findByPk).toHaveBeenCalledWith(1);
        expect(OrderItem.destroy).toHaveBeenCalledWith({ where: { orderId: 1 } });
        expect(mockOrderInstance.destroy).toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Order deleted successfully" });
    });

    // T11: Спроба видалити неіснуючий ордер
    test('T11: should return 404 when trying to delete non-existent order', async () => {
        Order.findByPk.mockResolvedValue(null);

        const req = { params: { orderId: 999 } };
        await OrderController.delete(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Order not found" });
    });

    // T20: Успішне видалення, коли немає OrderItems
    test('T20: should successfully delete order even if zero OrderItems are found', async () => {
        Order.findByPk.mockResolvedValue(mockOrderInstance);
        OrderItem.destroy.mockResolvedValue(0); // Жоден елемент не було знайдено/видалено

        const req = { params: { orderId: 2 } };
        await OrderController.delete(req, mockRes, mockNext);

        expect(OrderItem.destroy).toHaveBeenCalledWith({ where: { orderId: 2 } });
        expect(mockOrderInstance.destroy).toHaveBeenCalled(); // Ордер все одно видаляється
        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Order deleted successfully" });
    });
});

describe('G4: Status and Analytics', () => {

    beforeEach(() => {
        jest.clearAllMocks();
        Order.findAll = jest.fn();
        Order.count = jest.fn();
        OrderItem.findAll = jest.fn();
    });

    // T12: getAllByStatus - Успішне отримання замовлень за статусом
    test('T12: should return orders filtered by status with total count', async () => {
        const mockOrders = [{ id: 1, status: 'done' }];
        Order.findAll.mockResolvedValue(mockOrders);
        Order.count.mockResolvedValue(10);

        const req = { query: { status: 'done', page: 1, limit: 5 } };
        await OrderController.getAllByStatus(req, mockRes, mockNext);

        expect(Order.findAll).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { status: 'done' },
                limit: 5,
                offset: 0,
            })
        );
        expect(Order.count).toHaveBeenCalledWith({ where: { status: 'done' } });
        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith({ count: 10, rows: mockOrders });
    });

    // T22: getAllByStatus - Перевірка розрахунку зміщення (offset)
    test('T22: should correctly calculate offset for a non-first page', async () => {
        const mockOrders = [{ id: 6, status: 'done' }];
        Order.findAll.mockResolvedValue(mockOrders);
        Order.count.mockResolvedValue(10);

        const req = { query: { status: 'done', page: 2, limit: 5 } }; // Сторінка 2, ліміт 5
        await OrderController.getAllByStatus(req, mockRes, mockNext);

        expect(Order.findAll).toHaveBeenCalledWith(
            expect.objectContaining({
                offset: 5,
            })
        );
    });

    // T13: getAllByStatus - Відсутній параметр статусу
    test('T13: should return 400 if status parameter is missing', async () => {
        const req = { query: {} };
        await OrderController.getAllByStatus(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Status parameter is required" });
    });

    // T14: getTopProducts - Валідація обов'язкових полів
    test('T14: should return 400 if required analytics query parameters are missing', async () => {
        const req = { query: { topCount: 10, fromDate: '2025-01-01' } };
        await OrderController.getTopProducts(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'topCount, fromDate і toDate є обовʼязковими' });
    });

    // T15: getTopProducts - Успішне отримання топ-продуктів
    test('T15: should return correctly formatted top products based on sales', async () => {
        const saleDate1 = dayjs('2025-01-15').format('YYYY-MM-DD HH:mm:ss');
        const saleDate2 = dayjs('2025-01-20').format('YYYY-MM-DD HH:mm:ss');

        const mockAggregatedResult = [{
            deviceId: 5,
            soldCount: 2,
            saleDates: `${saleDate1},${saleDate2}`,
            device: { name: 'Best Seller', images: '[]' }
        }];

        OrderItem.findAll.mockResolvedValue(mockAggregatedResult);

        const req = {
            query: { topCount: 1, fromDate: '2025-01-01', toDate: '2025-01-31' }
        };

        await OrderController.getTopProducts(req, mockRes, mockNext);

        const result = mockRes.json.mock.calls[0][0][0];
        expect(result).toHaveProperty('deviceId', 5);
        expect(result.saleDates).toEqual([`${saleDate1}`, `${saleDate2}`]);
    });

    // T23: getTopProducts - Перевірка логіки "endOf('day')" для toDate
    test('T23: should use end-of-day for the toDate filter in the database query', async () => {
        const fromDate = '2025-01-01';
        const toDate = '2025-01-31';

        OrderItem.findAll.mockResolvedValue([]);

        const req = {
            query: { topCount: 1, fromDate, toDate }
        };

        await OrderController.getTopProducts(req, mockRes, mockNext);

        expect(OrderItem.findAll).toHaveBeenCalledWith(
            expect.objectContaining({
                include: expect.arrayContaining([
                    expect.objectContaining({
                        model: Order,
                        where: {
                            status: 'done',
                            createdAt: {
                                [Op.between]: [
                                    new Date(fromDate), // 2025-01-01 00:00:00.000
                                    dayjs(toDate).endOf('day').toDate(), // 2025-01-31 23:59:59.999
                                ],
                            },
                        },
                    }),
                ]),
            })
        );
    });

    // T16: getTopProducts - Обробка внутрішньої помилки (Перевіряє, що повертається 500)
    test('T16: should return 500 on unexpected internal error', async () => {
        OrderItem.findAll.mockRejectedValue(new Error('SQL Error'));

        const req = {
            query: { topCount: 1, fromDate: '2025-01-01', toDate: '2025-01-31' }
        };

        await OrderController.getTopProducts(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Внутрішня помилка сервера' });
    });
});