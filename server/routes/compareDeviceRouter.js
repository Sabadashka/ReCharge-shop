const Router = require('express');
const router = new Router();
const CompareDeviceController = require('../controllers/CompareDeviceController');

router.post('/create-compare', CompareDeviceController.create);
router.get('/get-compare', CompareDeviceController.getCompareDevices);
router.delete('/delete-compare', CompareDeviceController.deleteCompareDevice);

module.exports = router;