const { Order, OrderItem, Device } = require('../models/models');
const ApiError = require('../error/ApiError');
const {fn, col, Op} = require("sequelize");
const dayjs = require('dayjs');

class OrderController {

    async create(req, res, next) {
        try {
            const { userId, orderData, orderItems } = req.body;

            const order = await Order.create({
                userId: userId,
                status: orderData.status || "pending",
            });

            if (orderItems && orderItems.length > 0) {
                for (let item of orderItems) {
                    await OrderItem.create({
                        orderId: order.id,
                        deviceId: item.deviceId,
                        description: item.description,
                    });
                }
            }

            return res.json(order);
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

        async getAll(req, res, next) {
            try {
                const { userId, limit = 50, page = 1 } = req.query;
                const offset = (page - 1) * limit;

                let orders = await Order.findAndCountAll({
                    where: { userId },
                    limit,
                    offset,
                    include: [
                        {
                            model: OrderItem,
                            include: [{ model: Device, attributes: ['name', 'price', 'images'] }],
                        },
                    ],
                });

                if (orders.count === 0) {
                    return res.json({ message: "У вас ще немає замовлень." });
                }

                return res.json(orders);
            } catch (err) {
                next(ApiError.badRequest(err.message));
            }
        }

    async getOne(req, res, next) {
        try {
            const { orderId } = req.params;

            const order = await Order.findOne({
                where: { id: orderId },
                include: [
                    {
                        model: OrderItem,
                        include: [{ model: Device, attributes: ['name', 'price', 'images'] }],
                    },
                ],
            });

            if (!order) {
                return res.status(404).json({ message: "Order not found" });
            }

            return res.json(order);
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async delete(req, res, next) {
        try {
            const { orderId } = req.params;

            const order = await Order.findByPk(orderId);
            if (!order) {
                return res.status(404).json({ message: "Order not found" });
            }

            await OrderItem.destroy({ where: { orderId } });
            await order.destroy();

            return res.status(200).json({ message: "Order deleted successfully" });
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async update(req, res, next) {
        try {
            const { orderId } = req.params;
            const { status } = req.body;

            const order = await Order.findByPk(orderId);
            if (!order) {
                return res.status(404).json({ message: "Order not found" });
            }

            await order.update({ status });

            return res.status(200).json({ message: "Order updated successfully", order });
        } catch (err) {
            next(ApiError.badRequest(err.message));
        }
    }

    async getAllByStatus(req, res, next) {
        try {
            const { status, page, limit } = req.query;
            const offset = (page - 1) * limit;

            if (!status) {
                return res.status(400).json({ message: "Status parameter is required" });
            }

            const orders = await Order.findAll({
                where: { status },
                limit,
                offset,
                include: [
                    {
                        model: OrderItem,
                        include: [{ model: Device, attributes: ['id', 'name', 'price', 'images'] }],
                    },
                ],
            });

            const totalOrders = await Order.count({
                where: { status },
            });

            return res.status(200).json({
                count: totalOrders,
                rows: orders,
            });
        } catch (err) {
            console.error(err);
            next(ApiError.badRequest(err.message));
        }
    }

    async getTopProducts(req, res, next) {
        try {
            const { topCount, fromDate, toDate } = req.query;

            if (!topCount || !fromDate || !toDate) {
                return res.status(400).json({ message: 'topCount, fromDate і toDate є обовʼязковими' });
            }

            const endDate = dayjs(toDate).endOf('day').toDate();

            const topProducts = await OrderItem.findAll({
                attributes: [
                    'deviceId',
                    [fn('COUNT', col('order_item.id')), 'soldCount'],
                    [fn('STRING_AGG', fn('TO_CHAR', col('order.createdAt'), 'YYYY-MM-DD HH24:MI:SS'), ','), 'saleDates']
                ],
                include: [
                    {
                        model: Order,
                        attributes: [],
                        where: {
                            status: 'done',
                            createdAt: {
                                [Op.between]: [new Date(fromDate), endDate],
                            },
                        },
                    },
                    {
                        model: Device,
                        attributes: ['name', 'images'],
                    },
                ],
                group: ['deviceId', 'device.id'],
                order: [[fn('COUNT', col('order_item.id')), 'DESC']],
                limit: parseInt(topCount, 10),
                raw: true,
                nest: true,
            });

            topProducts.forEach(product => {
                product.saleDates = product.saleDates.split(',');
            });

            return res.json(topProducts);

        } catch (error) {
            console.error('Error getting top products:', error);
            return res.status(500).json({ message: 'Внутрішня помилка сервера' });
        }
    }

}

module.exports = new OrderController();
