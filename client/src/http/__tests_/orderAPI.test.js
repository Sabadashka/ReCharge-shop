import * as orderAPI from '../orderAPI';

const mockAuthHostPost = jest.fn();
const mockAuthHostGet = jest.fn();
const mockAuthHostPut = jest.fn();
const mockHostGet = jest.fn();

jest.mock('../index', () => ({
    $authHost: {
        post: (...args) => mockAuthHostPost(...args),
        get: (...args) => mockAuthHostGet(...args),
        put: (...args) => mockAuthHostPut(...args),
    },
    $host: {
        get: (...args) => mockHostGet(...args),
    }
}));

describe('orderAPI', () => {
    beforeEach(() => {
        mockAuthHostPost.mockClear();
        mockAuthHostGet.mockClear();
        mockAuthHostPut.mockClear();
        mockHostGet.mockClear();
    });

    const userId = 10;
    const orderId = 123;
    const orderData = { address: 'Kyiv', total: 100 };
    const orderItems = [{ deviceId: 1, quantity: 2 }];
    const mockData = { message: 'OK', result: true };

    test('createOrder: успішне створення ордера', async () => {
        mockAuthHostPost.mockResolvedValue({ data: mockData });

        const result = await orderAPI.createOrder(userId, orderData, orderItems);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/order', { userId, orderData, orderItems });
        expect(result).toEqual(mockData);
    });

    test('getUserOrders: успішне отримання ордерів', async () => {
        mockAuthHostGet.mockResolvedValue({ data: mockData });

        const result = await orderAPI.getUserOrders(userId);
        expect(mockAuthHostGet).toHaveBeenCalledWith('api/order', { params: { userId, limit: 50, page: 1 } });
        expect(result).toEqual(mockData);
    });

    test('getOrderById: успішне отримання одного ордера', async () => {
        mockAuthHostGet.mockResolvedValue({ data: mockData });

        const result = await orderAPI.getOrderById(orderId);
        expect(mockAuthHostGet).toHaveBeenCalledWith(`api/order/${orderId}`);
        expect(result).toEqual(mockData);
    });

    test('updateOrder: успішне оновлення статусу ордера', async () => {
        const status = 'shipped';
        mockAuthHostPut.mockResolvedValue({ data: mockData });

        const result = await orderAPI.updateOrder(orderId, status);
        expect(mockAuthHostPut).toHaveBeenCalledWith(`api/order/updateOrder/${orderId}`, { status });
        expect(result).toEqual(mockData);
    });

    test('getOrdersByStatus: отримання ордерів за статусом', async () => {
        const status = 'pending';
        const page = 1;
        const limit = 10;
        mockAuthHostGet.mockResolvedValue({ data: mockData });

        const result = await orderAPI.getOrdersByStatus(status, page, limit);
        expect(mockAuthHostGet).toHaveBeenCalledWith('/api/order/getByStatus/status', { params: { status, page, limit } });
        expect(result).toEqual(mockData);
    });

    test('getNgrokUrl: отримання URL ngrok', async () => {
        mockHostGet.mockResolvedValue({ data: { url: 'http://test.ngrok.io' } });

        const result = await orderAPI.getNgrokUrl();
        expect(mockHostGet).toHaveBeenCalledWith('/api/ngrok-url');
        expect(result).toBe('http://test.ngrok.io');
    });

    test('getSalesRating: отримання статистики продажів', async () => {
        const topCount = 5;
        const fromDate = '2025-01-01';
        const toDate = '2025-01-31';
        mockAuthHostGet.mockResolvedValue({ data: mockData });

        const result = await orderAPI.getSalesRating(topCount, fromDate, toDate);
        expect(mockAuthHostGet).toHaveBeenCalledWith('api/order/ordersTop/getTopProducts', {
            params: { topCount, fromDate, toDate }
        });
        expect(result).toEqual(mockData);
    });
});
