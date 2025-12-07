const {Wishlist, Device, WishlistDevice, Discount} = require('../models/models');
const ApiError = require('../error/ApiError');

class WishlistController {
    async create(req, res, next) {
        try {
            const { userId, name } = req.body;

            const wishlist = await Wishlist.create({
                userId: userId,
                name: name
            });

            return res.json(wishlist);
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async updateWishlist(req, res, next) {
        try {
            const { wishlistId, name } = req.body;

            const wishlist = await Wishlist.findByPk(wishlistId);
            if (!wishlist) {
                return next(ApiError.badRequest('Wishlist not found'));
            }

            wishlist.name = name;
            await wishlist.save();

            return res.json(wishlist);
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async removeWishlist(req, res, next) {
        try {
            const { wishlistId } = req.params;

            const wishlist = await Wishlist.findByPk(wishlistId);
            if (!wishlist) {
                return next(ApiError.badRequest('Wishlist not found'));
            }

            await wishlist.destroy();

            return res.json({ message: 'Wishlist successfully removed' });
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async addDeviceToFavorite(req, res, next) {
        try {
            const { wishlistId, deviceId } = req.body;

            const favorite = await Wishlist.findByPk(wishlistId);
            if (!favorite) {
                return next(ApiError.badRequest("Обраний список не знайдено"));
            }

            const wishlistDevice = await WishlistDevice.create({
                wishlistId: wishlistId,
                deviceId: deviceId
            });

            return res.json(wishlistDevice);
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async getFavoritesByUserId(req, res, next) {
        try {
            const { userId } = req.params;

            const userWishlists = await Wishlist.findAll({
                where: { userId: userId }
            });

            if (userWishlists.length === 0) {
                return res.json([]);
            } else {
                return res.json(userWishlists);
            }
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async getFavoriteDevices(req, res, next) {
        try {
            const { wishlistId } = req.params;

            const wishlist = await Wishlist.findByPk(wishlistId);
            if (!wishlist) {
                return next(ApiError.badRequest("Список обраного не знайдено"));
            }

            const wishlistsDevices = await WishlistDevice.findAll({
                where: { wishlistId: wishlistId },
                include: [{
                    model: Device,
                    attributes: ['id', 'name', 'price', 'rating', 'images'],
                    include: [{
                        model: Discount,
                        attributes: ['percentage', 'name', 'startDate', 'endDate']
                    }]
                }]
            });

            const groupedWishlist = wishlistsDevices.reduce((acc, item) => {
                if (!acc[item.wishlistId]) {
                    acc[item.wishlistId] = {
                        id: item.wishlistId,
                        name: wishlist.name,
                        devices: []
                    };
                }

                if (item.device) {
                    const deviceJson = item.device.toJSON();
                    let finalPrice = deviceJson.price;
                    let activeDiscount = null;

                    // Перевіряємо активність знижки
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

                    acc[item.wishlistId].devices.push({
                        device: {
                            ...deviceJson,
                            finalPrice,
                            activeDiscount
                        }
                    });
                }
                return acc;
            }, {});

            return res.json(Object.values(groupedWishlist));
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }



    async getAll(req, res, next) {

    }

    async getOne(req, res) {

    }

    async deleteFromWishlists(req, res, next) {
        try {
            const { wishlistIds, deviceId } = req.body;
            const wishlistIdsArray = wishlistIds.split(',').map(id => parseInt(id, 10));

            if (wishlistIdsArray.some(id => isNaN(id))) {
                return next(ApiError.badRequest('Невірний формат ID вишлістів'));
            }

            for (let wishlistId of wishlistIdsArray) {
                await WishlistDevice.destroy({
                    where: {
                        wishlistId: wishlistId,
                        deviceId: deviceId
                    }
                });
            }

            return res.json({ message: 'Товар успішно видалено з вибраних списків улюбленого' });
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async update(req, res) {

    }
}

module.exports = new WishlistController();
