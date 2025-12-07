const ApiError = require("../error/ApiError")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const {User, Basket, Favorite, VerificationCode} = require("../models/models");
const {sendVerificationEmail} = require("../services/emailService");
const generateCode = require("../utils/generateCode");

const generateJWT = (id, firstName, middleName, lastName, email, phoneNumber, role) => {
    return jwt.sign(
        {id, firstName, middleName, lastName, email, phoneNumber, role},
        process.env.SECRET_KEY,
        {expiresIn: "24h"}
    );
}

class UserController {
    async sendVerificationCode(req, res, next) {
        const { email } = req.body;

        if (!email) {
            return next(ApiError.badRequest("Email обов'язковий"));
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return next(ApiError.badRequest("Користувач з таким email вже існує!"));
        }

        const code = generateCode();
        await VerificationCode.upsert({ email, code, expiresAt: new Date(Date.now() + 15 * 60 * 1000) });

        await sendVerificationEmail(email, code);

        res.json({ message: "Код підтвердження надіслано на email" });
    }

    async registration(req, res, next) {
        const { firstName, middleName, lastName, email, password, phoneNumber, role, verificationCode } = req.body;

        if (!email || !password || !verificationCode) {
            return next(ApiError.badRequest("Невірні дані"));
        }

        const storedCode = await VerificationCode.findOne({ where: { email, code: verificationCode } });

        if (!storedCode) {
            return res.status(400).json({ message: "Невірний код підтвердження" });
        }

        if (new Date() > storedCode.expiresAt) {
            return res.status(400).json({ message: "Код підтвердження прострочений" });
        }

        await VerificationCode.destroy({ where: { email } });

        const hashPassword = await bcrypt.hash(password, 5);
        const user = await User.create({ firstName, middleName, lastName, email, phoneNumber, role, password: hashPassword });
        await Basket.create({ userId: user.id });

        const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);
        return res.json({ jwt_token });
    }

    async sendPasswordResetCode(req, res, next) {
        const { email } = req.body;

        if (!email) {
            return next(ApiError.badRequest("Email обов'язковий"));
        }

        const existingUser = await User.findOne({ where: { email } });
        if (!existingUser) {
            return next(ApiError.badRequest("Користувача з таким email не знайдено!"));
        }

        const code = generateCode();
        await VerificationCode.upsert({ email, code, expiresAt: new Date(Date.now() + 15 * 60 * 1000) });

        await sendVerificationEmail(email, code);

        res.json({ message: "Код для відновлення паролю надіслано на email" });
    }

    async resetPassword(req, res, next) {
        const { email, newPassword, verificationCode } = req.body;


        if (!email || !newPassword || !verificationCode) {
            return next(ApiError.badRequest("Всі поля обов'язкові"));
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return next(ApiError.badRequest("Користувача з таким email не знайдено"));
        }

        const codeRecord = await VerificationCode.findOne({ where: { email, code: verificationCode } });
        if (!codeRecord) {
            return next(ApiError.badRequest("Неправильний код підтвердження"));
        }

        if (codeRecord.expiresAt < new Date()) {
            await codeRecord.destroy();
            return next(ApiError.badRequest("Термін дії коду закінчився. Отримайте новий код"));
        }

        user.password = await bcrypt.hash(newPassword, 5);
        await user.save();

        await codeRecord.destroy();

        res.json({ message: "Пароль успішно змінено" });
    }

    async login(req, res, next) {
        const {firstName, lastName, middleName, email, password} = req.body;

        const user = await User.findOne({where: {email}})
        if (!user) {
            return next(ApiError.notFound("Користувача з таким email не знайдено!"));
        }
        let comparePassword = await bcrypt.compareSync(password, user.password);

        if (!comparePassword) {
            return next(ApiError.badRequest("Пароль вказано невірно!"));
        }

        const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);

        return res.json({jwt_token});
    }

    async check(req, res) {
        const jwt_token = generateJWT(req.user.id, req.firstName, req.middleName, req.lastName, req.user.email, req.user.phoneNumber, req.user.role);

        return res.json({jwt_token});
    }

    async newFirstName(req, res, next) {
        try {
            const { userId, firstName } = req.body;
            const user = await User.findByPk(userId);

            if (!user) {
                return next(ApiError.internal("Користувача не знайдено!"));
            }

            user.firstName = firstName;
            await user.save();

            const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);
            return res.json({ message: "Ім'я успішно змінено!", jwt_token });
        } catch (error) {
            return next(ApiError.internal("Помилка зміни імені!"));
        }
    }

    async newMiddleName(req, res, next) {
        try {
            const { userId, middleName } = req.body;
            const user = await User.findByPk(userId);
            if (!user) {
                return next(ApiError.internal("Користувача не знайдено!"));
            }

            user.middleName = middleName;
            await user.save();

            const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);
            return res.json({ message: "Ім'я успішно змінено!", jwt_token });
        } catch (error) {
            return next(ApiError.internal("Помилка зміни!"));
        }
    }

    async newLastName(req, res, next) {
        try {
            const { userId, lastName } = req.body;
            const user = await User.findByPk(userId);
            if (!user) {
                return next(ApiError.internal("Користувача не знайдено!"));
            }
            user.lastName = lastName;
            await user.save();

            const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);
            return res.json({ message: "Прізвище успішно змінено!", jwt_token });
        } catch (error) {
            return next(ApiError.internal("Помилка зміни прізвища!"));
        }
    }

    async newPhoneNumber(req, res, next) {
        try {
            const { userId, phoneNumber } = req.body;
            const user = await User.findByPk(userId);
            if (!user) {
                return next(ApiError.internal("Користувача не знайдено!"));
            }

            if (user.phoneNumber === phoneNumber) {
                return res.status(400).json({ message: "Цей номер вже встановлений!" });
            }

            user.phoneNumber = phoneNumber;
            await user.save();

            const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);
            return res.json({ message: "Номер телефону успішно змінено!", jwt_token });
        } catch (error) {
            return next(ApiError.internal("Помилка зміни прізвища!"));
        }
    }

    async newEmail(req, res, next) {
        try {
            const { userId, email } = req.body;

            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(404).json({ message: "Користувача не знайдено!" });
            }

            if (user.email === email) {
                return res.status(400).json({ message: "Цей email вже встановлений!" });
            }

            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                return res.status(400).json({ message: "Користувач з таким email вже існує!" });
            }

            user.email = email;
            await user.save();

            const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);

            return res.json({ message: "Email успішно змінено!", jwt_token });
        } catch (error) {
            console.error("Помилка сервера:", error);
            return res.status(500).json({ message: "Помилка зміни email. Спробуйте ще раз." });
        }
    }


    async newPassword(req, res, next) {
        try {
            const { userId, password, newPassword } = req.body;
            const user = await User.findByPk(userId);
            if (!user) {
                return next(ApiError.internal("Користувача не знайдено!"));
            }
            const comparePassword = bcrypt.compareSync(password, user.password);
            if (!comparePassword) {
                return next(ApiError.internal("Старий пароль невірний!"));
            }

            const hashPassword = await bcrypt.hash(newPassword, 5);

            user.password = hashPassword;
            await user.save();

            const jwt_token = generateJWT(user.id, user.firstName, user.middleName, user.lastName, user.email, user.phoneNumber, user.role);

            return res.json({ message: "Пароль успішно змінено!", jwt_token });
        } catch (error) {
            return next(ApiError.internal("Помилка зміни пароля!"));
        }
    }

    async getUserInfo(req, res, next) {
        try {
            const { id } = req.params;
            if (!id) {
                return next(ApiError.badRequest("Не передано ID користувача"));
            }

            let userIds = id.includes(',') ? id.split(',').map(Number) : [Number(id)];

            const users = await User.findAll({
                where: { id: userIds }, // Пошук по списку ID
                attributes: ['id', 'firstName', 'middleName', 'lastName', 'email', 'role']
            });

            if (!users.length) {
                return next(ApiError.notFound("Користувачів не знайдено"));
            }

            return res.json(users);
        } catch (error) {
            console.error("Error fetching user info:", error);
            return next(ApiError.internal("Сталася помилка при отриманні даних користувачів"));
        }
    }

}

module.exports = new UserController()