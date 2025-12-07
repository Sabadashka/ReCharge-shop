const Router = require('express');
const router = new Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/AuthMiddleware');
const {validateRequest} = require("../middleware/validationMiddleware");
const {registrationValidator, loginValidator, verificationCodeValidator, phoneValidator, emailValidator, nameValidator,
    middleNameValidator, lastNameValidator, passwordValidator
} = require("../utils/validators");
const {UserViewedDevice, Device} = require("../models/models");

router.post('/send-verification-code', verificationCodeValidator, validateRequest, userController.sendVerificationCode);
router.post('/send-password-reset-code', verificationCodeValidator, validateRequest, userController.sendPasswordResetCode);
router.post('/registration', registrationValidator, validateRequest, userController.registration);
router.post('/login', loginValidator, validateRequest, userController.login)
router.post('/resetPassword', loginValidator, validateRequest, userController.resetPassword)
router.get('/auth', authMiddleware, userController.check)
router.post('/newFirstName', nameValidator, validateRequest, userController.newFirstName);
router.post('/newMiddleName', middleNameValidator, validateRequest, userController.newMiddleName);
router.post('/newLastName', lastNameValidator, validateRequest, userController.newLastName);
router.post('/newEmail', emailValidator, validateRequest, userController.newEmail);
router.post('/newPhoneNumber', phoneValidator, validateRequest, userController.newPhoneNumber);
router.post('/newPassword', passwordValidator, validateRequest, userController.newPassword);

router.get('/:id', userController.getUserInfo);



module.exports = router