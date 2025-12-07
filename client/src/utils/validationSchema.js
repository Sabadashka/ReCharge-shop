import * as Yup from "yup";

const ukraineNameRegex = /^[А-ЩЬЮЯЇІЄҐа-щьюяїієґ'-]+$/;
const phoneRegex = /^\+380\d{9}$/;

export const registrationSchema = Yup.object({
    email: Yup.string()
        .email("Некоректний email")
        .required("Email є обов’язковим"),
    password: Yup.string()
        .min(6, "Пароль має містити мінімум 6 символів")
        .required("Пароль є обов’язковим"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("password"), null], "Паролі не збігаються")
        .required("Підтвердження паролю є обов’язковим"),
});

export const loginSchema = Yup.object({
    email: Yup.string()
        .email("Некоректний email")
        .required("Email є обов’язковим"),
    password: Yup.string().required("Пароль є обов’язковим"),
});

export const passwordResetSchema = Yup.object({
    email: Yup.string()
        .email("Некоректний email")
        .required("Email є обов'язковим"),
    verificationCode: Yup.string()
        .when('$isCodeSent', {
            is: true,
            then: () => Yup.string().required("Введіть код підтвердження"),
            otherwise: () => Yup.string()
        }),
    newPassword: Yup.string()
        .when('$isCodeSent', {
            is: true,
            then: () => Yup.string()
                .min(6, "Новий пароль має містити мінімум 6 символів")
                .required("Новий пароль є обов'язковим"),
            otherwise: () => Yup.string()
        }),
    confirmNewPassword: Yup.string()
        .when('$isCodeSent', {
            is: true,
            then: () => Yup.string()
                .oneOf([Yup.ref("newPassword"), null], "Паролі не збігаються")
                .required("Підтвердження нового паролю є обов'язковим"),
            otherwise: () => Yup.string()
        }),
});

export const firstNameSchema = Yup.object({
    firstName: Yup.string()
        .matches(ukraineNameRegex, "Ім'я має містити лише українські літери")
        .required("Ім'я є обов’язковим"),
});

export const middleNameSchema = Yup.object({
    middleName: Yup.string()
        .matches(ukraineNameRegex, "По батькові має містити лише українські літери")
        .required("По батькові є обов’язковим"),
});

export const lastNameSchema = Yup.object({
    lastName: Yup.string()
        .matches(ukraineNameRegex, "Прізвище має містити лише українські літери")
        .required("Прізвище є обов’язковим"),
});

export const emailSchema = Yup.object().shape({
    email: Yup.string()
        .email("Некоректний формат email")
        .required("Email є обов’язковим"),
});

export const phoneSchema = Yup.object({
    phoneNumber: Yup.string()
        .matches(phoneRegex, "Номер телефону має бути у форматі +380XXXXXXXXX")
        .required("Номер телефону є обов’язковим"),
});

export const passwordSchema = Yup.object({
    password: Yup.string()
        .required("Вкажіть старий пароль"),
    newPassword: Yup.string()
        .min(6, "Пароль має містити мінімум 6 символів")
        .required("Пароль є обов’язковим"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword"), null], "Паролі не збігаються!")
        .required("Підтвердження паролю є обов’язковим"),
});

export const validationOrderSchema = Yup.object({
    firstName: Yup.string().matches(ukraineNameRegex, "Ім'я має містити лише українські літери").required("Обов'язкове поле"),
    middleName: Yup.string().matches(ukraineNameRegex, "Ім'я по-батькові має містити лише українські літери").required("Обов'язкове поле"),
    lastName: Yup.string().matches(ukraineNameRegex, "Прізвище має містити лише українські літери").required("Обов'язкове поле"),
    phone: Yup.string().matches(phoneRegex, "Номер телефону має бути у форматі +380XXXXXXXXX").required("Обов'язкове поле"),
    region: Yup.string().required("Оберіть область"),
    city: Yup.string().required("Оберіть місто"),
    warehouse: Yup.string().required("Оберіть відділення"),
});
