const { body } = require("express-validator");

module.exports = {
    verificationCodeValidator: [
        body("email").isEmail().withMessage({message: "Некоректний email"}),
    ],

    registrationValidator: [
        body("email").isEmail().withMessage({message: "Некоректний email"}),
        body("password").isLength({ min: 6 }).withMessage({message: "Пароль має містити мінімум 6 символів"}),
    ],

    loginValidator: [
        body("email")
            .isEmail().withMessage("Некоректний email"),
    ],

    nameValidator: [
        body("firstName")
            .matches(/^[\u0400-\u04FF'-]+$/)
            .withMessage({message: "Ім'я повинно містити лише українські літери, апостроф або дефіс"}),
    ],

    middleNameValidator: [
        body("middleName")
            .matches(/^[\u0400-\u04FF'-]+$/)
            .withMessage("По батькові повинно містити лише українські літери, апостроф або дефіс"),
    ],

    lastNameValidator: [
        body("lastName")
            .matches(/^[\u0400-\u04FF'-]+$/)
            .withMessage("Прізвище повинно містити лише українські літери, апостроф або дефіс"),
    ],

    emailValidator: [
        body("email")
            .trim()
            .isEmail()
            .withMessage("Некоректний формат email")
            .notEmpty()
            .withMessage("Email є обов’язковим"),
    ],

    phoneValidator: [
        body("phoneNumber")
            .matches(/^\+380\d{9}$/)
            .withMessage("Номер телефону має бути у форматі +380XXXXXXXXX"),
    ],

    passwordValidator: [
        body("password").notEmpty().withMessage({message: "Для зміни паролю потрібно вказати старий"}),
        body("newPassword").isLength({ min: 6 }).withMessage({message: "Пароль має містити мінімум 6 символів"}),
    ],
};
