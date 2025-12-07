import React, { useContext, useState } from 'react';
import { Context } from "../index";
import { Container, Row, Col, Form, Button, Card } from 'react-bootstrap';
import UserProfileTypeBar from "../components/UserProfileTypeBar";
import { observer } from "mobx-react-lite";
import {
    updateFirstName,
    updateLastName,
    updateEmail,
    updatePassword,
    updateMiddleName,
    updatePhoneNumber
} from "../http/userAPI";
import {
    emailSchema,
    firstNameSchema,
    lastNameSchema,
    middleNameSchema,
    passwordSchema,
    phoneSchema
} from "../utils/validationSchema";
import {toast, ToastContainer} from "react-toastify";

const saveButtonStyles = {
    padding: '8px 20px',
    fontWeight: '600',
    borderRadius: '6px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    transition: 'all 0.3s ease',
    fontSize: '15px'
};

const cardStyle = {
    borderRadius: '12px',
    padding: '40px',
};

const InputSection = React.memo(({ label, value, onChange, onSave, type = "text", placeholder, md = 6 }) => (
    <Row className="mb-4 align-items-end">
        <Col md={md} className="mb-3 mb-md-0">
            <Form.Label className="fw-bold">{label}</Form.Label>
            <Form.Control
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                style={{ borderRadius: '6px' }}
            />
        </Col>
        <Col md={3}>
            <Button
                style={saveButtonStyles}
                onClick={onSave}
                className="w-100"
            >
                Зберегти
            </Button>
        </Col>
    </Row>
));

InputSection.displayName = 'InputSection';

const PasswordInputSection = React.memo(({ label, value, onChange, placeholder }) => (
    <Row className="mb-3">
        <Col md={6}>
            <Form.Label className="fw-bold">{label}</Form.Label>
            <Form.Control
                type="password"
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                style={{ borderRadius: '6px' }}
            />
        </Col>
    </Row>
));

PasswordInputSection.displayName = 'PasswordInputSection';

const UserProfile = observer(() => {
    const { user } = useContext(Context);

    const [firstName, setFirstName] = useState(user.user.firstName || '');
    const [middleName, setMiddleName] = useState(user.user.middleName || '');
    const [lastName, setLastName] = useState(user.user.lastName || '');
    const [phoneNumber, setPhoneNumber] = useState(user.user.phoneNumber || '');
    const [email, setEmail] = useState(user.user.email || '');
    const [password, setPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleChange = (setter) => (event) => setter(event.target.value);

    const handleError = (error) => {
        let errorMessage = "Сталася помилка. Спробуйте ще раз.";

        if (error.name === "ValidationError") {
            errorMessage = error.message;
        }

        if (error.response?.data?.errors) {
            errorMessage = error.response.data.errors.map((err) => err.msg).join("\n");
        } else if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
        }

        toast.error(errorMessage);
    };

    const handleSaveFirstName = async () => {
        try {
            await firstNameSchema.validate({ firstName });
            const response = await updateFirstName(user.user.id, firstName);
            user.setUser(response);
            toast.success("Ім'я успішно збережено!");
        } catch (error) {
            handleError(error)
        }
    };

    const handleSaveMiddleName = async () => {
        try {
            await middleNameSchema.validate({ middleName });
            const response = await updateMiddleName(user.user.id, middleName);
            user.setUser(response);
            toast.success("По-батькові успішно збережено!");
        } catch (error) {
            handleError(error)
        }
    };

    const handleSaveLastName = async () => {
        try {
            await lastNameSchema.validate({ lastName });
            const response = await updateLastName(user.user.id, lastName);
            user.setUser(response);
            toast.success("Прізвище успішно збережено!");
        } catch (error) {
            handleError(error)
        }
    };

    const handleSavePhoneNumber = async () => {
        try {
            await phoneSchema.validate({ phoneNumber });
            const response = await updatePhoneNumber(user.user.id, phoneNumber);
            user.setUser(response);
            toast.success("Номер телефону успішно збережено!");
        } catch (error) {
            handleError(error);
        }
    };

    const handleSaveEmail = async () => {
        try {
            await emailSchema.validate({ email });
            const response = await updateEmail(user.user.id, email);
            user.setUser(response);
            toast.success("Електронну пошту успішно змінено!");
        } catch (error) {
            handleError(error);
        }
    };

    const handleSavePassword = async () => {
        try {
            await passwordSchema.validate({password, newPassword, confirmPassword });
            await updatePassword(user.user.id, password, newPassword);

            setPassword('');
            setNewPassword('');
            setConfirmPassword('');

            toast.success("Пароль успішно змінено!");
        } catch (error) {
            handleError(error);
        }
    };

    return (
        <Container style={{ maxWidth: '1500px' }}>
            <Row className="g-4">
                <Col xs={12} sm={3} lg={3}>
                    <UserProfileTypeBar />
                </Col>

                <Col sm={9}>
                    <h2 className="mb-4 mt-4" style={{ color: "#333", fontWeight: "700" }}>
                        ⚙️ Налаштування профілю
                    </h2>
                    <Card className="shadow-sm mb-4" style={cardStyle}>
                        <Form>
                            <h4 className="mb-4">Особисті дані</h4>

                            <InputSection
                                label="Ім'я"
                                value={firstName}
                                onChange={handleChange(setFirstName)}
                                onSave={handleSaveFirstName}
                                placeholder="Введіть ім'я"
                            />

                            <InputSection
                                label="По-батькові"
                                value={middleName}
                                onChange={handleChange(setMiddleName)}
                                onSave={handleSaveMiddleName}
                                placeholder="Введіть по-батькові"
                            />

                            <InputSection
                                label="Прізвище"
                                value={lastName}
                                onChange={handleChange(setLastName)}
                                onSave={handleSaveLastName}
                                placeholder="Введіть прізвище"
                            />

                            <h4 className="mb-4 pt-3" style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>Контакти</h4>

                            <InputSection
                                label="Номер телефону"
                                value={phoneNumber}
                                onChange={handleChange(setPhoneNumber)}
                                onSave={handleSavePhoneNumber}
                                placeholder="Введіть номер телефону"
                            />

                            <InputSection
                                label="Електронна пошта (Email)"
                                value={email}
                                onChange={handleChange(setEmail)}
                                onSave={handleSaveEmail}
                                placeholder="Введіть електронну пошту"
                                type="email"
                            />

                            <h4 className="mb-4 pt-3" style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>Зміна пароля</h4>

                            <PasswordInputSection
                                label="Старий пароль"
                                value={password}
                                onChange={handleChange(setPassword)}
                                placeholder="Введіть старий пароль"
                            />

                            <PasswordInputSection
                                label="Новий пароль"
                                value={newPassword}
                                onChange={handleChange(setNewPassword)}
                                placeholder="Введіть новий пароль"
                            />

                            <PasswordInputSection
                                label="Підтвердження паролю"
                                value={confirmPassword}
                                onChange={handleChange(setConfirmPassword)}
                                placeholder="Підтвердіть новий пароль"
                            />

                            <Row className="mt-4">
                                <Col md={6}>
                                    <Button
                                        style={{ ...saveButtonStyles, backgroundColor: '#007bff' }}
                                        onClick={handleSavePassword}
                                        className="w-100"
                                    >
                                        🔐 Зберегти пароль
                                    </Button>
                                </Col>
                            </Row>
                        </Form>
                    </Card>
                </Col>
            </Row>
            <ToastContainer
                position="bottom-left"
                autoClose={3000}
                closeButton={false}
                hideProgressBar={true}
            />
        </Container>
    );
});

export default UserProfile;