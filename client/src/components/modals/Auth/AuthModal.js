import { useFormik } from "formik";
import { registrationSchema, loginSchema, passwordResetSchema } from "../../../utils/validationSchema";
import React, { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LOGIN_ROUTE, REGISTRATION_ROUTE, SHOP_ROUTE } from "../../../utils/consts";
import {login, registration, sendVerificationCode, sendPasswordVerificationCode, resetPassword} from "../../../http/userAPI";
import { observer } from "mobx-react-lite";
import { Context } from "../../../index";
import { Modal, Button, Form, Row } from "react-bootstrap";

import { toast, ToastContainer } from "react-toastify";
import {FaEye, FaEyeSlash} from "react-icons/fa";

const AuthModal = observer(({ show, onHide }) => {
    const { user } = useContext(Context);
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(true);
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [verificationSent, setVerificationSent] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");

    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
            confirmPassword: "",
        },
        validationSchema: isLogin ? loginSchema : registrationSchema,
        onSubmit: async (values) => {
            try {
                if (isLogin) {
                    let data = await login(values.email, values.password);
                    if (data) {
                        user.setUser(data);
                        user.setIsAuth(true);
                        navigate(SHOP_ROUTE);
                        onHide();
                    }
                } else {
                    if (!verificationSent) {
                        await sendVerificationCode(values.email);
                        setVerificationSent(true);
                        toast.success("Код підтвердження відправлено на email!");
                    } else {
                        let data = await registration(values.email, values.password, verificationCode);
                        console.log(data);
                        if (data) {
                            user.setUser(data);
                            user.setIsAuth(true);
                            navigate(SHOP_ROUTE);
                            onHide();
                        }
                    }
                }
            } catch (error) {
                let errorMessage = "Помилка мережі. Спробуйте ще раз.";
                if (error.response?.data) {
                    if (error.response.data.errors) {
                        errorMessage = error.response.data.errors
                            .map(err => (typeof err.msg === "string" ? err.msg : err.msg.message))
                            .join("\n");
                    } else if (error.response.data.message) {
                        errorMessage = error.response.data.message;
                    }
                }
                toast.error(errorMessage);
            }
        },
    });

    // Окрема форма для скидання паролю
    const resetPasswordFormik = useFormik({
        initialValues: {
            email: "",
            newPassword: "",
            confirmNewPassword: "",
            verificationCode: "",
        },
        validationSchema: passwordResetSchema,
        onSubmit: async (values) => {
            try {
                if (!verificationSent) {
                    await sendPasswordVerificationCode(values.email);
                    setVerificationSent(true);
                    toast.success("Код для скидання паролю відправлено на email!");
                } else {
                    await resetPassword(values.email, values.newPassword, values.verificationCode);
                    toast.success("Пароль успішно змінено! Тепер ви можете увійти.");
                    setIsForgotPassword(false);
                    setIsLogin(true);
                    setVerificationSent(false);
                    resetPasswordFormik.resetForm();
                }
            } catch (error) {
                let errorMessage = "Помилка мережі. Спробуйте ще раз.";
                if (error.response?.data) {
                    if (error.response.data.errors) {
                        errorMessage = error.response.data.errors
                            .map(err => (typeof err.msg === "string" ? err.msg : err.msg.message))
                            .join("\n");
                    } else if (error.response.data.message) {
                        errorMessage = error.response.data.message;
                    }
                }
                toast.error(errorMessage);
            }
        },
    });

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setIsForgotPassword(false);
        setVerificationSent(false);
        setVerificationCode("");
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleForgotPassword = () => {
        setIsForgotPassword(true);
        setVerificationSent(false);
    };

    const resetToLogin = () => {
        setIsForgotPassword(false);
        setIsLogin(true);
        setVerificationSent(false);
        resetPasswordFormik.resetForm();
    };

    return (
        <Modal show={show} onHide={onHide} centered size="lg">
            <Modal.Header className='p-3' closeButton>
                <Modal.Title style={{fontSize:'30px'}}>
                    {isForgotPassword
                        ? "Відновлення паролю"
                        : isLogin
                            ? "Вхід до існуючого акаунта"
                            : "Створення нового акаунта"}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4 d-flex flex-column justify-content-between position-relative">
                {isForgotPassword ? (
                    <Form onSubmit={resetPasswordFormik.handleSubmit}>
                        <Form.Group className="mb-3">
                            <div className="d-flex justify-content-between align-items-center">
                                <h5 className="mb-0" style={{ fontSize: "20px" }}>Електронна пошта:</h5>
                            </div>
                            <Form.Control
                                type="email"
                                placeholder="example@email.com"
                                {...resetPasswordFormik.getFieldProps("email")}
                                isInvalid={resetPasswordFormik.touched.email && resetPasswordFormik.errors.email}
                                className="p-3"
                                style={{
                                    backgroundColor: "#F5F5F5",
                                    borderRadius: "10px",
                                    border: "none",
                                    marginTop: "8px",
                                }}
                                disabled={verificationSent}
                            />
                            {resetPasswordFormik.touched.email && resetPasswordFormik.errors.email && (
                                <Form.Control.Feedback type="invalid">
                                    {resetPasswordFormik.errors.email}
                                </Form.Control.Feedback>
                            )}
                        </Form.Group>

                        {verificationSent && (
                            <>
                                <Form.Group className="mb-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h5 style={{ fontSize: "20px" }}>Код підтвердження:</h5>
                                    </div>
                                    <Form.Control
                                        type="text"
                                        placeholder="Введіть код з email"
                                        {...resetPasswordFormik.getFieldProps("verificationCode")}
                                        isInvalid={resetPasswordFormik.touched.verificationCode && resetPasswordFormik.errors.verificationCode}
                                        className="p-3"
                                        style={{
                                            backgroundColor: "#F5F5F5",
                                            borderRadius: "10px",
                                            border: "none",
                                            marginTop: "8px",
                                        }}
                                    />
                                    {resetPasswordFormik.touched.verificationCode && resetPasswordFormik.errors.verificationCode && (
                                        <Form.Control.Feedback type="invalid">
                                            {resetPasswordFormik.errors.verificationCode}
                                        </Form.Control.Feedback>
                                    )}
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h5 style={{ fontSize: "20px" }}>Новий пароль:</h5>
                                    </div>
                                    <div className="position-relative">
                                        <Form.Control
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Введіть новий пароль..."
                                            {...resetPasswordFormik.getFieldProps("newPassword")}
                                            isInvalid={resetPasswordFormik.touched.newPassword && resetPasswordFormik.errors.newPassword}
                                            className="p-3"
                                            style={{
                                                backgroundColor: "#F5F5F5",
                                                borderRadius: "10px",
                                                border: "none",
                                                marginTop: "8px",
                                                paddingRight: "45px",
                                            }}
                                        />
                                        <Button
                                            variant="link"
                                            onClick={togglePasswordVisibility}
                                            style={{
                                                position: "absolute",
                                                top: "50%",
                                                right: "10px",
                                                transform: "translateY(-50%)",
                                                padding: 0,
                                                fontSize: "18px",
                                                color: "#515151",
                                            }}
                                        >
                                            {showPassword ? <FaEye /> : <FaEyeSlash />}
                                        </Button>
                                        {resetPasswordFormik.touched.newPassword && resetPasswordFormik.errors.newPassword && (
                                            <Form.Control.Feedback type="invalid">
                                                {resetPasswordFormik.errors.newPassword}
                                            </Form.Control.Feedback>
                                        )}
                                    </div>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h5 style={{ fontSize: "20px" }}>Підтвердження нового паролю:</h5>
                                    </div>
                                    <Form.Control
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Повторіть новий пароль..."
                                        {...resetPasswordFormik.getFieldProps("confirmNewPassword")}
                                        isInvalid={resetPasswordFormik.touched.confirmNewPassword && resetPasswordFormik.errors.confirmNewPassword}
                                        className="p-3"
                                        style={{
                                            backgroundColor: "#F5F5F5",
                                            borderRadius: "10px",
                                            border: "none",
                                            marginTop: "8px",
                                        }}
                                    />
                                    {resetPasswordFormik.touched.confirmNewPassword && resetPasswordFormik.errors.confirmNewPassword && (
                                        <Form.Control.Feedback type="invalid">
                                            {resetPasswordFormik.errors.confirmNewPassword}
                                        </Form.Control.Feedback>
                                    )}
                                </Form.Group>
                            </>
                        )}

                        <Button
                            variant="success"
                            type="submit"
                            className="w-100 p-3"
                            style={{ fontSize: "18px", fontWeight: "600" }}
                        >
                            {verificationSent ? "ЗМІНИТИ ПАРОЛЬ" : "НАДІСЛАТИ КОД"}
                        </Button>

                        <Button
                            onClick={resetToLogin}
                            className="d-block mt-3 p-0 border-0"
                            style={{
                                fontSize: "14px",
                                fontWeight: "600",
                                color: "#515151",
                                backgroundColor: "transparent",
                                textDecoration: "none",
                                transition: "color 0.3s ease, transform 0.3s ease",
                                display: "block",
                                margin: "0 auto"
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.color = "#979797";
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.color = "#515151";
                            }}
                        >
                            Повернутися до входу
                        </Button>
                    </Form>
                ) : (
                    <Form onSubmit={formik.handleSubmit}>
                        <Form.Group className="mb-3">
                            <div className="d-flex justify-content-between align-items-center">
                                <h5 className="mb-0" style={{ fontSize: "20px" }}>Електронна пошта:</h5>
                            </div>
                            <Form.Control
                                type="email"
                                placeholder="example@email.com"
                                {...formik.getFieldProps("email")}
                                isInvalid={formik.touched.email && formik.errors.email}
                                className="p-3"
                                style={{
                                    backgroundColor: "#F5F5F5",
                                    borderRadius: "10px",
                                    border: "none",
                                    marginTop: "8px",
                                }}
                            />
                            {formik.touched.email && formik.errors.email && (
                                <Form.Control.Feedback type="invalid">
                                    {formik.errors.email}
                                </Form.Control.Feedback>
                            )}
                        </Form.Group>

                        {!verificationSent && (
                            <>
                                <Form.Group className="mb-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h5 style={{ fontSize: "20px" }}>Пароль:</h5>
                                    </div>
                                    <div className="position-relative">
                                        <Form.Control
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Введіть пароль..."
                                            {...formik.getFieldProps("password")}
                                            isInvalid={formik.touched.password && formik.errors.password}
                                            className="p-3"
                                            style={{
                                                backgroundColor: "#F5F5F5",
                                                borderRadius: "10px",
                                                border: "none",
                                                marginTop: "8px",
                                                paddingRight: "45px",
                                            }}
                                        />
                                        <Button
                                            variant="link"
                                            onClick={togglePasswordVisibility}
                                            style={{
                                                position: "absolute",
                                                top: "50%",
                                                right: "10px",
                                                transform: "translateY(-50%)",
                                                padding: 0,
                                                fontSize: "18px",
                                                color: "#515151",
                                            }}
                                        >
                                            {showPassword ? <FaEye /> : <FaEyeSlash />}
                                        </Button>
                                        {formik.touched.password && formik.errors.password && (
                                            <Form.Control.Feedback type="invalid">
                                                {formik.errors.password}
                                            </Form.Control.Feedback>
                                        )}
                                    </div>

                                    {isLogin && (
                                        <Button
                                            onClick={handleForgotPassword}
                                            className="d-block p-0 border-0 mt-1"
                                            style={{
                                                fontSize: "14px",
                                                fontWeight: "600",
                                                color: "#515151",
                                                backgroundColor: "transparent",
                                                textDecoration: "none",
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.color = "#979797";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.color = "#515151";
                                            }}
                                        >
                                            Забув пароль
                                        </Button>
                                    )}
                                </Form.Group>

                                {!isLogin && (
                                    <Form.Group className="mb-3">
                                        <Form.Control
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Повторіть пароль..."
                                            {...formik.getFieldProps("confirmPassword")}
                                            isInvalid={formik.touched.confirmPassword && formik.errors.confirmPassword}
                                            className="p-3"
                                            style={{
                                                backgroundColor: "#F5F5F5",
                                                borderRadius: "10px",
                                                border: "none",
                                                marginTop: "8px",
                                            }}
                                        />
                                        {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                                            <Form.Control.Feedback type="invalid">
                                                {formik.errors.confirmPassword}
                                            </Form.Control.Feedback>
                                        )}
                                    </Form.Group>
                                )}
                            </>
                        )}

                        {verificationSent && (
                            <Form.Group className="mb-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 style={{ fontSize: "20px" }}>Код підтвердження:</h5>
                                </div>
                                <Form.Control
                                    type="text"
                                    placeholder="Введіть код"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value)}
                                    className="p-3"
                                    style={{
                                        backgroundColor: "#F5F5F5",
                                        borderRadius: "10px",
                                        border: "none",
                                        marginTop: "8px",
                                    }}
                                />
                            </Form.Group>
                        )}

                        <Button
                            variant="success"
                            type="submit"
                            className="w-100 p-3"
                            style={{ fontSize: "18px", fontWeight: "600" }}
                        >
                            {isLogin ? "УВІЙТИ" : verificationSent ? "ПІДТВЕРДИТИ КОД" : "СТВОРИТИ НОВИЙ АКАУНТ"}
                        </Button>

                        <Button
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setVerificationSent(false);
                                setVerificationCode("");
                            }}
                            className="d-block mt-3 p-0 border-0"
                            style={{
                                fontSize: "14px",
                                fontWeight: "600",
                                color: "#515151",
                                backgroundColor: "transparent",
                                textDecoration: "none",
                                transition: "color 0.3s ease, transform 0.3s ease",
                                display: "block",
                                margin: "0 auto"
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.color = "#979797";
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.color = "#515151";
                            }}
                        >
                            {isLogin ? "У мене ще немає акаунта" : "У мне вже є існуючий акаунт"}
                        </Button>

                        <Row className="p-3" style={{ fontSize: "14px" }}>
                            <Form.Check
                                type="checkbox"
                                id="consent-checkbox"
                                label={
                                    <span>
                                        Даю згоду на обробку своїх персональних даних відповідно до{" "}
                                        <a href="#" style={{ color: "#000", textDecoration: "underline dotted" }}>
                                            даної оферти
                                        </a>
                                    </span>
                                }
                                checked={true}
                                style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "5px",
                                }}
                            />
                        </Row>
                    </Form>
                )}
            </Modal.Body>
            <ToastContainer
                position="bottom-left"
                autoClose={3000}
                closeButton={false}
                hideProgressBar={true}
            />
        </Modal>
    );
});

export default AuthModal;