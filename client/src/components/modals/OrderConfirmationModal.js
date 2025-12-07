import React from 'react';
import { Modal, Button } from "react-bootstrap";

const OrderConfirmationModal = ({ show, onHide, paymentMethod }) => {
    const isOnlinePayment = paymentMethod === 'card';

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title className="text-success">Дякуємо за покупку!</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <h4 className="text-center mb-4">
                    Ваше замовлення успішно створено
                </h4>

                <div className="text-secondary">
                    {isOnlinePayment ? (
                        <>
                            Ви обрали <strong>оплату на сайті</strong>. Перейдіть у розділ <strong>«Мої замовлення»</strong>,
                            щоб <strong>оплатити</strong> замовлення. Після оплати ви зможете відстежувати статус
                            обробки та відправки.
                        </>
                    ) : (
                        <>
                            Ви обрали <strong>оплату у відділенні</strong>. Слідкуйте за статусом у розділі <strong>«Мої замовлення»</strong>,
                            щоб дізнатися, коли замовлення буде відправлено та готове до отримання.
                        </>
                    )}
                </div>
            </Modal.Body>
            <Modal.Footer style={{ display: "flex", justifyContent: "center", width: "100%" }}>
                <div style={{ display: "flex", width: "100%", justifyContent: "space-between" }}>
                    <Button
                        variant="success"
                        onClick={onHide}
                        style={{ flex: 1, marginRight: "5px" }}
                    >
                        Мої замовлення
                    </Button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default OrderConfirmationModal;