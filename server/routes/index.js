const Router = require('express');
const router = new Router();
const deviceRouter = require('./deviceRouter');
const brandRouter = require('./brandRouter');
const userRouter = require('./userRouter');
const typeRouter = require('./typeRouter');
const basketRouter = require('./basketRouter');
const orderRouter = require('./orderRouter');
const favoriteRouter = require('./wishlistRouter');
const ratingRouter = require('./ratingRouter');
const {getCitiesFromNovaPost, getWarehousesFromNovaPost} = require("../controllers/deliveryController");

const paymentController = require("../controllers/paymentController");

const chatRouter = require("./chatRouter");

const deviceController = require('../controllers/deviceController');
const compareRouter = require('./compareDeviceRouter');


const {readFileSync} = require("node:fs");

router.use('/user', userRouter)
router.use('/type', typeRouter)
router.use('/brand', brandRouter)
router.use('/device', deviceRouter)
router.use('/basket', basketRouter)
router.use("/order", orderRouter)
router.use("/wishlist", favoriteRouter)
router.use("/rating", ratingRouter)

router.use("/search", deviceController.search)

router.use('/compare', compareRouter);

// AI
router.use("/chat", chatRouter);

// Нова пошта API
router.get('/nova-post/cities', getCitiesFromNovaPost);
router.get('/nova-post/warehouses', getWarehousesFromNovaPost);

// LiqPay
router.post('/liqpay-callback', paymentController.PaymentCallBack)

router.get('/ngrok-url', (req, res) => {
    try {
        const url = readFileSync('ngrok_url.txt', 'utf-8');
        res.json({ url });
    } catch (error) {
        res.status(500).json({ message: 'Error reading the ngrok URL', error });
    }
});


module.exports = router