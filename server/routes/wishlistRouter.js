const Router = require('express');
const router = new Router();
const favoriteController = require('../controllers/wishlistController');

router.post('/', favoriteController.create);
router.post('/add-device', favoriteController.addDeviceToFavorite);
router.delete('/remove-wishlist/:wishlistId', favoriteController.removeWishlist);
router.post('/update-wishlist', favoriteController.updateWishlist);
router.get('/:wishlistId/devices', favoriteController.getFavoriteDevices);
router.get('/:userId/my-wishlist', favoriteController.getFavoritesByUserId);
router.delete('/remove-device', favoriteController.deleteFromWishlists);

module.exports = router