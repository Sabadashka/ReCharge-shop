const RatingController = require('../../controllers/RatingController');
const ApiError = require('../../error/ApiError');

jest.mock('../../models/models', () => ({
    Rating: {
        findAndCountAll: jest.fn(),
        findByPk: jest.fn(),
        create: jest.fn(),
        findAll: jest.fn(),
        update: jest.fn(),
        destroy: jest.fn(),
        findOne: jest.fn(),
    },
    OrderItem: {
        findByPk: jest.fn(),
    },
    Device: {
        update: jest.fn(),
        findByPk: jest.fn(),
    },
    User: jest.fn(),
}));

const { Rating, OrderItem, Device } = require('../../models/models');

const mockRes = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
};
const mockNext = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
});

describe('G1: Rating Retrieval', () => {
    const deviceId = 101;
    const userId = 1;
    const ratingId = 5;
    const orderItemId = 201;

    // T1: Успішне отримання рейтингів за пристроєм з пагінацією
    test('T1: should return paginated ratings and reviews count by deviceId', async () => {
        const mockRatings = [{ id: 1, rate: 5 }, { id: 2, rate: 4 }];
        Rating.findAndCountAll.mockResolvedValue({ count: 20, rows: mockRatings });

        const req = { query: { deviceId, limit: 10, page: 2 } };
        await RatingController.getRatingsByDevice(req, mockRes);

        // Перевірка пагінації: offset = (2 - 1) * 10 = 10
        expect(Rating.findAndCountAll).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { deviceId },
                limit: 10,
                offset: 10,
            })
        );
        expect(mockRes.json).toHaveBeenCalledWith({
            ratings: mockRatings,
            reviewsCount: 20,
        });
    });

    // T2: Обробка помилки при отриманні рейтингів
    test('T2: should return 500 if unable to fetch ratings by device', async () => {
        Rating.findAndCountAll.mockRejectedValue(new Error('DB error'));

        const req = { query: { deviceId } };
        await RatingController.getRatingsByDevice(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Не вдалося отримати відгуки' });
    });

    // T3: Успішне отримання рейтингів за userId
    test('T3: should return all ratings for a specific user', async () => {
        const mockUserRatings = [{ id: 10, userId }, { id: 11, userId }];
        Rating.findAll.mockResolvedValue(mockUserRatings);

        const req = { params: { userId } };
        await RatingController.getRatingsByUserId(req, mockRes);

        expect(Rating.findAll).toHaveBeenCalledWith({ where: { userId } });
        expect(mockRes.json).toHaveBeenCalledWith(mockUserRatings);
    });

    // T4: Отримання відгуку за ID
    test('T4: should return a specific review by ratingId', async () => {
        const mockReview = { id: ratingId, rate: 5, text: 'Great!' };
        Rating.findOne.mockResolvedValue(mockReview);

        const req = { params: { ratingId } };
        await RatingController.getReviewById(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(mockReview);
    });

    // T5: Відгук за ID не знайдено
    test('T5: should return 404 if review not found by ratingId', async () => {
        Rating.findOne.mockResolvedValue(null);

        const req = { params: { ratingId } };
        await RatingController.getReviewById(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Відгук не знайдено' });
    });

    // T6: Отримання відгуку за orderItemId
    test('T6: should return a specific review by orderItemId', async () => {
        const mockReview = { id: ratingId, orderItemId };
        Rating.findOne.mockResolvedValue(mockReview);

        const req = { params: { orderItemId } };
        await RatingController.getOrderItemReview(req, mockRes);

        expect(Rating.findOne).toHaveBeenCalledWith({ where: { orderItemId } });
        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(mockReview);
    });

    // T7: Відгук за orderItemId не знайдено
    test('T7: should return 404 if review not found by orderItemId', async () => {
        Rating.findOne.mockResolvedValue(null);

        const req = { params: { orderItemId } };
        await RatingController.getOrderItemReview(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Відгук не знайдено' });
    });
});

describe('G2: addRating Logic (Create and Recalculate)', () => {
    const orderItemId = 301;
    const deviceId = 50;
    const userId = 2;
    const newRate = 5;
    const mockOrderItem = { deviceId, Device: { id: deviceId, rating: 4.0 } };
    const mockNewRating = { id: 10, orderItemId, userId, rate: newRate, text: 'New review' };

    // T8: Успішне додавання та перерахунок середнього рейтингу
    test('T8: should add rating, calculate new average, and update device rating', async () => {
        OrderItem.findByPk.mockResolvedValue(mockOrderItem);
        Rating.create.mockResolvedValue(mockNewRating);
        Rating.findAll.mockResolvedValue([
            { rate: 5 }, { rate: 3 }, { rate: 4 },
            { rate: newRate }
        ]);

        const req = { body: { orderItemId, userId, rate: newRate, text: 'Great!' } };
        await RatingController.addRating(req, mockRes);

        // Перевірка: OrderItem знайдено
        expect(OrderItem.findByPk).toHaveBeenCalledWith(orderItemId, expect.any(Object));

        // Перевірка: Рейтинг створено
        expect(Rating.create).toHaveBeenCalledWith(expect.objectContaining({
            orderItemId, userId, rate: newRate, text: 'Great!', deviceId
        }));

        // Перевірка: Виклик для отримання всіх рейтингів
        expect(Rating.findAll).toHaveBeenCalledWith({ where: { deviceId }, attributes: ['rate'] });

        // Перевірка: Рейтинг пристрою оновлено
        const expectedRoundedRate = 4.3;
        expect(Device.update).toHaveBeenCalledWith(
            { rating: expectedRoundedRate },
            { where: { id: deviceId } }
        );

        expect(mockRes.status).toHaveBeenCalledWith(201);
        expect(mockRes.json).toHaveBeenCalledWith(mockNewRating);
    });

    // T9: Обробка OrderItem не знайдено
    test('T9: should return 404 if Order Item is not found', async () => {
        OrderItem.findByPk.mockResolvedValue(null);

        const req = { body: { orderItemId, userId, rate: 5, text: 'T' } };
        await RatingController.addRating(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Order item not found' });
        expect(Rating.create).not.toHaveBeenCalled();
    });

    // T10: Перерахунок з одним рейтингом (для покриття allRatings.length = 1)
    test('T10: should correctly calculate rating when only one rating exists', async () => {
        OrderItem.findByPk.mockResolvedValue(mockOrderItem);
        Rating.create.mockResolvedValue(mockNewRating);
        Rating.findAll.mockResolvedValue([
            { rate: 4 }
        ]);

        const req = { body: { orderItemId, userId, rate: 4, text: 'T' } };
        await RatingController.addRating(req, mockRes);

        expect(Device.update).toHaveBeenCalledWith(
            { rating: 4.0 },
            { where: { id: deviceId } }
        );
    });

    // T11: Обробка помилки DB при додаванні
    test('T11: should return 500 on database error during rating creation', async () => {
        OrderItem.findByPk.mockResolvedValue(mockOrderItem);
        Rating.create.mockRejectedValue(new Error('SQL connection error'));

        const req = { body: { orderItemId, userId, rate: 5, text: 'T' } };
        await RatingController.addRating(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Не вдалося додати рейтинг' });
    });
});

describe('G3: updateRating and deleteRating', () => {
    const ratingId = 15;
    const mockRatingInstance = {
        id: ratingId,
        rate: 3,
        text: 'Old Text',
        save: jest.fn(),
        destroy: jest.fn(),
        deviceId: 10,
    };

    // T12: Успішне оновлення
    test('T12: should successfully update rate and text of an existing rating', async () => {
        Rating.findByPk.mockResolvedValue(mockRatingInstance);

        const req = { params: { ratingId }, body: { rate: 5, text: 'Updated Text' } };
        await RatingController.updateRating(req, mockRes);

        expect(mockRatingInstance.rate).toBe(5);
        expect(mockRatingInstance.text).toBe('Updated Text');
        expect(mockRatingInstance.save).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith(mockRatingInstance);
    });

    // T13: Оновлення: Рейтинг не знайдено
    test('T13: should return 404 if rating not found during update', async () => {
        Rating.findByPk.mockResolvedValue(null);

        const req = { params: { ratingId: 999 }, body: { rate: 5, text: 'Updated' } };
        await RatingController.updateRating(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Рейтинг не знайдено' });
        expect(mockRatingInstance.save).not.toHaveBeenCalled();
    });

    // --- deleteRating ---
    // T14: Успішне видалення
    test('T14: should successfully delete an existing rating', async () => {
        Rating.findByPk.mockResolvedValue(mockRatingInstance);

        const req = { params: { ratingId } };
        await RatingController.deleteRating(req, mockRes);

        expect(mockRatingInstance.destroy).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Рейтинг видалено' });
    });

    // T15: Видалення: Рейтинг не знайдено
    test('T15: should return 404 if rating not found during deletion', async () => {
        Rating.findByPk.mockResolvedValue(null);

        const req = { params: { ratingId: 999 } };
        await RatingController.deleteRating(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Рейтинг не знайдено' });
        expect(mockRatingInstance.destroy).not.toHaveBeenCalled();
    });
});