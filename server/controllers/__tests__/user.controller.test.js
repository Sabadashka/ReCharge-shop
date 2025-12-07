const UserController = require('../../controllers/userController');
const ApiError = require('../../error/ApiError');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

jest.mock('bcrypt', () => ({
    hash: jest.fn(async (password) => `hashed_${password}`),
    compareSync: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
    sign: jest.fn(),
}));

jest.mock('../../models/models', () => ({
    User: {
        findOne: jest.fn(),
        create: jest.fn(),
        findByPk: jest.fn(),
        save: jest.fn(),
        findAll: jest.fn(),
    },
    Basket: { create: jest.fn() },
    Favorite: jest.fn(),
    VerificationCode: {
        upsert: jest.fn(),
        findOne: jest.fn(),
        destroy: jest.fn(),
    },
}));

jest.mock('../../services/emailService', () => ({
    sendVerificationEmail: jest.fn().mockResolvedValue(true),
}));

jest.mock('../../utils/generateCode', () => jest.fn(() => '123456'));

const { User, Basket, VerificationCode } = require('../../models/models');
const { sendVerificationEmail } = require('../../services/emailService');

const mockRes = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
};
const mockNext = jest.fn();

const mockJWT = 'mock_jwt_token';
jwt.sign.mockReturnValue(mockJWT);

beforeEach(() => {
    jest.clearAllMocks();
    User.findOne.mockReset();
    User.findByPk.mockReset();
    User.create.mockReset();
    User.save.mockReset();

    VerificationCode.findOne.mockReset();
    VerificationCode.upsert.mockReset();
    VerificationCode.destroy.mockReset();

    bcrypt.hash.mockImplementation(async (password) => `hashed_${password}`);
});

describe('G1: sendVerificationCode', () => {
    const validEmail = 'test@example.com';

    // T1: Успішне відправлення коду новому користувачу
    test('T1: should generate and send verification code for a new email', async () => {
        User.findOne.mockResolvedValue(null);

        const req = { body: { email: validEmail } };
        await UserController.sendVerificationCode(req, mockRes, mockNext);

        expect(User.findOne).toHaveBeenCalledWith({ where: { email: validEmail } });
        expect(VerificationCode.upsert).toHaveBeenCalled();
        expect(sendVerificationEmail).toHaveBeenCalledWith(validEmail, '123456');
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Код підтвердження надіслано на email" });
    });

    // T2: Email відсутній
    test('T2: should return 400 if email is missing', async () => {
        const req = { body: {} };
        await UserController.sendVerificationCode(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Email обов'язковий"));
    });

    // T3: Користувач вже існує
    test('T3: should return 400 if user with email already exists', async () => {
        User.findOne.mockResolvedValue({ id: 1 });

        const req = { body: { email: validEmail } };
        await UserController.sendVerificationCode(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Користувач з таким email вже існує!"));
        expect(VerificationCode.upsert).not.toHaveBeenCalled();
    });
});

describe('G2: registration', () => {
    const validBody = {
        firstName: 'Test', middleName: 'M', lastName: 'User',
        email: 'new@user.com', password: 'password123',
        phoneNumber: '1234567890', role: 'USER', verificationCode: '123456'
    };
    const mockUser = { id: 1, ...validBody, password: 'hashed_password123' };
    const mockCodeRecord = { code: '123456', expiresAt: new Date(Date.now() + 60000), destroy: jest.fn() };

    beforeEach(() => {
        VerificationCode.findOne.mockResolvedValue(mockCodeRecord);
        User.create.mockResolvedValue(mockUser);
        Basket.create.mockResolvedValue({});
    });

    // T4: Успішна реєстрація
    test('T4: should successfully register user, create basket, and return JWT', async () => {
        const req = { body: validBody };
        await UserController.registration(req, mockRes, mockNext);

        expect(VerificationCode.findOne).toHaveBeenCalledWith({
            where: { email: validBody.email, code: validBody.verificationCode }
        });
        expect(VerificationCode.destroy).toHaveBeenCalled();
        expect(User.create).toHaveBeenCalled();
        expect(Basket.create).toHaveBeenCalledWith({ userId: mockUser.id });
        expect(mockRes.json).toHaveBeenCalledWith({ jwt_token: mockJWT });
    });

    // T5: Невірні дані (відсутній email/password/code)
    test('T5: should return 400 if email, password, or verificationCode is missing', async () => {
        const invalidBody = { ...validBody, password: undefined };
        const req = { body: invalidBody };
        await UserController.registration(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Невірні дані"));
    });

    // T6: Невірний код підтвердження
    test('T6: should return 400 if verification code is invalid', async () => {
        VerificationCode.findOne.mockResolvedValue(null);

        const req = { body: validBody };
        await UserController.registration(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Невірний код підтвердження" });
    });

    // T7: Прострочений код підтвердження
    test('T7: should return 400 if verification code is expired', async () => {
        // Код прострочений
        const expiredCode = { code: '123456', expiresAt: new Date(Date.now() - 60000), destroy: jest.fn() };
        VerificationCode.findOne.mockResolvedValue(expiredCode);

        const req = { body: validBody };
        await UserController.registration(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Код підтвердження прострочений" });
    });
});

describe('G3: login and check', () => {
    const mockUser = {
        id: 1, email: 'test@user.com', role: 'ADMIN', password: 'hashed_password123',
        firstName: 'Test', middleName: 'M', lastName: 'User', phoneNumber: '1234567890'
    };

    // T8: Успішний логін
    test('T8: should successfully log in and return JWT', async () => {
        User.findOne.mockResolvedValue(mockUser);
        bcrypt.compareSync.mockReturnValue(true); // Пароль вірний

        const req = { body: { email: mockUser.email, password: 'password123' } };
        await UserController.login(req, mockRes, mockNext);

        expect(bcrypt.compareSync).toHaveBeenCalledWith('password123', mockUser.password);
        expect(mockRes.json).toHaveBeenCalledWith({ jwt_token: mockJWT });
    });

    // T9: Користувача не знайдено
    test('T9: should return 404 if user not found during login', async () => {
        User.findOne.mockResolvedValue(null);

        const req = { body: { email: 'nonexistent@user.com', password: 'pass' } };
        await UserController.login(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.notFound("Користувача з таким email не знайдено!"));
    });

    // T10: Невірний пароль
    test('T10: should return 400 if password is incorrect', async () => {
        User.findOne.mockResolvedValue(mockUser);
        bcrypt.compareSync.mockReturnValue(false); // Пароль невірний

        const req = { body: { email: mockUser.email, password: 'wrongpassword' } };
        await UserController.login(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Пароль вказано невірно!"));
    });

    // T11: Check (перевірка токена)
    test('T11: should renew and return JWT token', async () => {
        const req = { user: mockUser };

        await UserController.check(req, mockRes, mockNext);

        expect(jwt.sign).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ jwt_token: mockJWT });
    });
});

describe('G4: password reset', () => {
    const email = 'reset@user.com';
    const newPassword = 'newSecretPassword';
    const verificationCode = '123456';
    const mockUser = { id: 2, email, password: 'old_hashed_pass', save: jest.fn(), ...{} };
    const mockCodeRecord = {
        code: verificationCode,
        expiresAt: new Date(Date.now() + 60000),
        destroy: jest.fn()
    };

    // T12: Успішне надсилання коду для відновлення
    test('T12: sendPasswordResetCode should send code for existing user', async () => {
        User.findOne.mockResolvedValue(mockUser);

        const req = { body: { email } };
        await UserController.sendPasswordResetCode(req, mockRes, mockNext);

        expect(User.findOne).toHaveBeenCalledWith({ where: { email } });
        expect(VerificationCode.upsert).toHaveBeenCalled();
        expect(sendVerificationEmail).toHaveBeenCalledWith(email, verificationCode);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Код для відновлення паролю надіслано на email" });
    });

    // T13: Користувача не знайдено для відновлення
    test('T13: sendPasswordResetCode should return 400 if user not found', async () => {
        User.findOne.mockResolvedValue(null);

        const req = { body: { email } };
        await UserController.sendPasswordResetCode(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Користувача з таким email не знайдено!"));
    });

    // T14: Успішне відновлення паролю
    test('T14: resetPassword should successfully update password', async () => {
        User.findOne.mockResolvedValue(mockUser);
        VerificationCode.findOne.mockResolvedValue(mockCodeRecord);

        const req = { body: { email, newPassword, verificationCode } };
        await UserController.resetPassword(req, mockRes, mockNext);

        expect(User.findOne).toHaveBeenCalled();
        expect(VerificationCode.findOne).toHaveBeenCalled();
        expect(mockUser.save).toHaveBeenCalled();
        expect(mockCodeRecord.destroy).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Пароль успішно змінено" });
    });

    // T15: Неправильний код підтвердження при відновленні
    test('T15: resetPassword should return 400 if verification code is invalid', async () => {
        User.findOne.mockResolvedValue(mockUser);
        VerificationCode.findOne.mockResolvedValue(null); // Невірний код

        const req = { body: { email, newPassword, verificationCode } };
        await UserController.resetPassword(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Неправильний код підтвердження"));
    });

    // T16: Прострочений код підтвердження при відновленні
    test('T16: resetPassword should return 400 if verification code is expired', async () => {
        const expiredCode = {
            code: verificationCode,
            expiresAt: new Date(Date.now() - 60000),
            destroy: jest.fn()
        };
        User.findOne.mockResolvedValue(mockUser);
        VerificationCode.findOne.mockResolvedValue(expiredCode);

        const req = { body: { email, newPassword, verificationCode } };
        await UserController.resetPassword(req, mockRes, mockNext);

        expect(expiredCode.destroy).toHaveBeenCalled();
        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Термін дії коду закінчився. Отримайте новий код"));
    });
});



describe('G5: user data update', () => {
    const initialPassword = 'old_hashed_pass';

    const mockUserInstance = (data) => ({
        id: 1,
        firstName: 'OldName',
        middleName: 'OldMid',
        lastName: 'OldLast',
        email: 'old@test.com',
        password: initialPassword,
        phoneNumber: '000',
        save: jest.fn().mockResolvedValue(),
        ...data
    });

    // T17: Зміна імені
    test('T17: newFirstName should update firstName and return new JWT', async () => {
        const user = mockUserInstance({});
        User.findByPk.mockResolvedValue(user);

        const req = { body: { userId: 1, firstName: 'NewName' } };
        await UserController.newFirstName(req, mockRes, mockNext);

        expect(user.firstName).toBe('NewName');
        expect(user.save).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Ім'я успішно змінено!", jwt_token: mockJWT });
    });

    // T18: Зміна прізвища
    test('T18: newLastName should update lastName and return new JWT', async () => {
        const user = mockUserInstance({});
        User.findByPk.mockResolvedValue(user);

        const req = { body: { userId: 1, lastName: 'NewLast' } };
        await UserController.newLastName(req, mockRes, mockNext);

        expect(user.lastName).toBe('NewLast');
        expect(user.save).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalled();
    });

    // T19: Зміна email (успіх)
    test('T19: newEmail should update email and return new JWT', async () => {
        const user = mockUserInstance({});
        User.findByPk.mockResolvedValue(user);
        User.findOne.mockResolvedValue(null); // Новий email не зайнятий
        const newEmail = 'new@test.com';

        const req = { body: { userId: 1, email: newEmail } };
        await UserController.newEmail(req, mockRes, mockNext);

        expect(user.email).toBe(newEmail);
        expect(user.save).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Email успішно змінено!", jwt_token: mockJWT });
    });

    // T20: Зміна email (email вже зайнятий)
    test('T20: newEmail should return 400 if new email is already taken', async () => {
        const user = mockUserInstance({});
        User.findByPk.mockResolvedValue(user);
        User.findOne.mockResolvedValue({ id: 2 });

        const req = { body: { userId: 1, email: 'taken@test.com' } };
        await UserController.newEmail(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Користувач з таким email вже існує!" });
        expect(user.save).not.toHaveBeenCalled();
    });

    // T21: Зміна пароля (успіх)
    test('T21: newPassword should hash and update password if old password matches', async () => {
        const user = mockUserInstance({});
        User.findByPk.mockResolvedValue(user);

        bcrypt.compareSync.mockReturnValue(true);

        const req = { body: { userId: 1, password: 'oldPass', newPassword: 'newPass' } };
        await UserController.newPassword(req, mockRes, mockNext);

        expect(bcrypt.compareSync).toHaveBeenCalledWith('oldPass', initialPassword);

        expect(user.password).toBe('hashed_newPass');
        expect(user.save).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Пароль успішно змінено!", jwt_token: mockJWT });
    });

    // T22: Зміна пароля (невірний старий пароль)
    test('T22: newPassword should return 500/internal error if old password is wrong', async () => {
        const user = mockUserInstance({});
        User.findByPk.mockResolvedValue(user);
        bcrypt.compareSync.mockReturnValue(false); // Старий пароль невірний

        const req = { body: { userId: 1, password: 'wrongPass', newPassword: 'newPass' } };
        await UserController.newPassword(req, mockRes, mockNext);

        expect(bcrypt.compareSync).toHaveBeenCalled();
        expect(mockNext).toHaveBeenCalledWith(ApiError.internal("Старий пароль невірний!"));
        expect(user.save).not.toHaveBeenCalled();
    });

    // T23: Зміна номера телефону (успіх)
    test('T23: newPhoneNumber should update phoneNumber and return new JWT', async () => {
        const user = mockUserInstance({});
        User.findByPk.mockResolvedValue(user);

        const req = { body: { userId: 1, phoneNumber: '777' } };
        await UserController.newPhoneNumber(req, mockRes, mockNext);

        expect(user.phoneNumber).toBe('777');
        expect(user.save).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalled();
    });

    // T24: Зміна номера телефону (той самий номер)
    test('T24: newPhoneNumber should return 400 if phone number is the same', async () => {
        const user = mockUserInstance({ phoneNumber: '000' });
        User.findByPk.mockResolvedValue(user);

        const req = { body: { userId: 1, phoneNumber: '000' } };
        await UserController.newPhoneNumber(req, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Цей номер вже встановлений!" });
        expect(user.save).not.toHaveBeenCalled();
    });
});

describe('G6: getUserInfo', () => {
    const mockUser1 = { id: 1, firstName: 'A', email: 'a@a.com', role: 'USER' };
    const mockUser2 = { id: 2, firstName: 'B', email: 'b@b.com', role: 'ADMIN' };

    // T25: Отримання одного користувача
    test('T25: should return a single user info when one ID is provided', async () => {
        User.findAll.mockResolvedValue([mockUser1]);

        const req = { params: { id: '1' } };
        await UserController.getUserInfo(req, mockRes, mockNext);

        expect(User.findAll).toHaveBeenCalledWith(
            expect.objectContaining({ where: { id: [1] } })
        );
        expect(mockRes.json).toHaveBeenCalledWith([mockUser1]);
    });

    // T26: Отримання кількох користувачів (списком)
    test('T26: should return a list of users when multiple IDs are provided', async () => {
        User.findAll.mockResolvedValue([mockUser1, mockUser2]);

        const req = { params: { id: '1,2' } };
        await UserController.getUserInfo(req, mockRes, mockNext);

        expect(User.findAll).toHaveBeenCalledWith(
            expect.objectContaining({ where: { id: [1, 2] } })
        );
        expect(mockRes.json).toHaveBeenCalledWith([mockUser1, mockUser2]);
    });

    // T27: Не знайдено жодного користувача
    test('T27: should return 404 if no users are found', async () => {
        User.findAll.mockResolvedValue([]);

        const req = { params: { id: '999' } };
        await UserController.getUserInfo(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.notFound("Користувачів не знайдено"));
    });

    // T28: ID користувача не передано
    test('T28: should return 400 if user ID is missing from params', async () => {
        const req = { params: {} };
        await UserController.getUserInfo(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest("Не передано ID користувача"));
    });

    // T29: Обробка внутрішньої помилки
    test('T29: should handle internal error during fetching', async () => {
        User.findAll.mockRejectedValue(new Error("DB Error"));

        const req = { params: { id: '1' } };
        await UserController.getUserInfo(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.internal("Сталася помилка при отриманні даних користувачів"));
    });
});