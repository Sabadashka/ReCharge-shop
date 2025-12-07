const uuid = require('uuid');
const path = require('path');
const ApiError = require('../error/ApiError');
const crypto = require('crypto');
const orderController = require("./orderController");
const {Order} = require("../models/models");


class PaymentController {
    async PaymentCallBack(req, res, next) {
        const { data, signature } = req.body;

        const privateKey = process.env.REACT_APP_LIQPAY_PRIVATE_KEY;

        const calculatedSignature = crypto
            .createHash('sha1')
            .update(privateKey + data + privateKey)
            .digest('base64');

        if (calculatedSignature === signature) {
            const parsedData = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
            const { status, order_id } = parsedData;

            if (['success', 'sandbox', 'wait_accept'].includes(status)) {

                try {
                    const order = await Order.findByPk(order_id);
                    if (!order) {
                        return res.status(404).json({ message: "Order not found" });
                    }

                    await order.update({ status: 'pending' });
                } catch (error) {
                    return next(ApiError.badRequest('Failed to update order status'));
                }
            } else {
                console.log(`Order ${order_id} payment failed`);
            }

            return res.send('OK');
        } else {
            return res.status(400).send('Invalid signature');
        }
    }
}

module.exports = new PaymentController();