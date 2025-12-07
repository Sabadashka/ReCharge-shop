const { Rating, OrderItem, Device, User} = require('../models/models'); // Імпортуємо модель Rating

class RatingController {
    async getRatingsByDevice(req, res) {
        try {
            let { deviceId, limit, page} = req.query;
            page = page || 1;
            limit = limit || 15;
            let offset = page * limit - limit;

            const { count, rows } = await Rating.findAndCountAll({
                where: { deviceId },
                limit,
                offset,
            });

            res.json({
                ratings: rows,
                reviewsCount: count,
            });
        } catch (error) {
            res.status(500).json({ message: 'Не вдалося отримати відгуки' });
        }
    }

    async addRating(req, res) {
        try {
            const { orderItemId, userId, rate, text } = req.body;

            const orderItem = await OrderItem.findByPk(orderItemId, {
                include: {
                    model: Device,
                    attributes: ['id', 'rating']
                }
            });

            if (!orderItem) {
                return res.status(404).json({ message: 'Order item not found' });
            }

            const deviceId = orderItem.deviceId;

            const rating = await Rating.create({ orderItemId, userId, rate, text, deviceId });

            const allRatings = await Rating.findAll({
                where: { deviceId },
                attributes: ['rate']
            });

            const newAverageRating = allRatings.reduce((acc, { rate }) => acc + rate, 0) / allRatings.length;

            const roundedRate = parseFloat(newAverageRating.toFixed(1));

            await Device.update({ rating: roundedRate }, { where: { id: deviceId } });

            res.status(201).json(rating);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Не вдалося додати рейтинг' });
        }
    }

    async updateRating(req, res) {
        try {
            const { ratingId } = req.params;
            const { rate, text } = req.body;
            const rating = await Rating.findByPk(ratingId);

            if (!rating) {
                return res.status(404).json({ message: 'Рейтинг не знайдено' });
            }

            rating.rate = rate;
            rating.text = text;
            await rating.save();
            res.json(rating);
        } catch (error) {
            res.status(500).json({ message: 'Не вдалося оновити рейтинг' });
        }
    }

    async deleteRating(req, res) {
        try {
            const { ratingId } = req.params;
            const rating = await Rating.findByPk(ratingId);

            if (!rating) {
                return res.status(404).json({ message: 'Рейтинг не знайдено' });
            }

            await rating.destroy();
            res.json({ message: 'Рейтинг видалено' });
        } catch (error) {
            res.status(500).json({ message: 'Не вдалося видалити рейтинг' });
        }
    }

    async getRatingsByUserId (req, res) {
        const { userId } = req.params;

        try {
            const ratings = await Rating.findAll({
                where: {
                    userId: userId,
                },
            });

            return res.json(ratings);
        } catch (error) {
            return res.status(500).json({ message: 'Не вдалося отримати відгуки' });
        }
    };

    async getReviewById (req, res) {
        const { ratingId } = req.params;

        try {
            const review = await Rating.findOne({
                where: { id: ratingId },
            });

            if (!review) {
                return res.status(404).json({ message: 'Відгук не знайдено' });
            }

            return res.status(200).json(review);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Помилка на сервері' });
        }
    };

    async getOrderItemReview  (req, res) {
        const { orderItemId } = req.params;

        try {
            const review = await Rating.findOne({
                where: { orderItemId },
            });

            if (!review) {
                return res.status(404).json({ message: 'Відгук не знайдено' });
            }

            return res.status(200).json(review);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Помилка на сервері' });
        }
    };
}

module.exports = new RatingController();
