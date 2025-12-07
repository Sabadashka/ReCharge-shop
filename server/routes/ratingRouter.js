const Router = require('express');
const router = new Router();
const ratingController = require('../controllers/ratingController');

router.get('/', ratingController.getRatingsByDevice);
router.post('/', ratingController.addRating);
router.put('/:ratingId', ratingController.updateRating);
router.delete('/:ratingId', ratingController.deleteRating);
router.get('/user/:userId', ratingController.getRatingsByUserId);
router.get('/reviewInfo/:ratingId', ratingController.getReviewById);

router.get('/orderItemReview/:orderItemId', ratingController.getOrderItemReview);

module.exports = router;
