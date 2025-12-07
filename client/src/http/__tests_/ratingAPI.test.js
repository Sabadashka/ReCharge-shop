import * as ratingAPI from '../ratingAPI';

const mockAuthHostPost = jest.fn();
const mockHostGet = jest.fn();

jest.mock('../index', () => ({
    $authHost: {
        post: (...args) => mockAuthHostPost(...args),
    },
    $host: {
        get: (...args) => mockHostGet(...args),
    }
}));

describe('ratingAPI', () => {
    beforeEach(() => {
        mockAuthHostPost.mockClear();
        mockHostGet.mockClear();
    });

    const orderItemId = 101;
    const userId = 10;
    const rate = 5;
    const text = 'Excellent!';
    const deviceId = 55;
    const page = 1;
    const limit = 10;
    const mockData = { message: 'OK', result: true };

    test('addReview: успішне додавання відгуку', async () => {
        mockAuthHostPost.mockResolvedValue({ data: mockData });

        const result = await ratingAPI.addReview(orderItemId, userId, rate, text);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/rating', { orderItemId, userId, rate, text });
        expect(result).toEqual(mockData);
    });

    test('getRatingsByUserId: успішне отримання рейтингів користувача', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });

        const result = await ratingAPI.getRatingsByUserId(userId);
        expect(mockHostGet).toHaveBeenCalledWith(`api/rating/user/${userId}`);
        expect(result).toEqual(mockData);
    });

    test('getReviewByOrderItemId: успішне отримання відгуку за orderItemId', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });

        const result = await ratingAPI.getReviewByOrderItemId(orderItemId);
        expect(mockHostGet).toHaveBeenCalledWith(`/api/rating/orderItemReview/${orderItemId}`);
        expect(result).toEqual(mockData);
    });

    test('getReviewsByDeviceId: успішне отримання відгуків за deviceId з пагінацією', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });

        const result = await ratingAPI.getReviewsByDeviceId(deviceId, page, limit);
        expect(mockHostGet).toHaveBeenCalledWith(`/api/rating/`, { params: { deviceId, page, limit } });
        expect(result).toEqual(mockData);
    });

    test('addReview: обробка помилки сервера', async () => {
        mockAuthHostPost.mockRejectedValueOnce(new Error('Server error'));

        await expect(ratingAPI.addReview(orderItemId, userId, rate, text))
            .rejects.toThrow('Server error');
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/rating', { orderItemId, userId, rate, text });
    });

    test('getRatingsByUserId: обробка помилки сервера', async () => {
        mockHostGet.mockRejectedValueOnce(new Error('Server error'));

        await expect(ratingAPI.getRatingsByUserId(userId)).rejects.toThrow('Server error');
        expect(mockHostGet).toHaveBeenCalledWith(`api/rating/user/${userId}`);
    });
});
