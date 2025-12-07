import React, { useState } from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import CreateType from "../components/modals/AdminPage/CreateType";
import CreateBrand from "../components/modals/AdminPage/CreateBrand";
import CreateDevice from "../components/modals/AdminPage/CreateDevice";
import UpdateDevice from "../components/modals/AdminPage/UpdateDevice";
import CreateDiscount from "../components/modals/AdminPage/CreateDiscount";
import SalesRatingModal from "../components/modals/AdminPage/SalesRatingModal";
import OrderDetailsModal from "../components/modals/AdminPage/OrderDetailsModal";

import UserProfileTypeBar from "../components/UserProfileTypeBar";

const Admin = () => {
    const [brandVisible, setBrandVisible] = useState(false);
    const [typeVisible, setTypeVisible] = useState(false);
    const [deviceVisible, setDeviceVisible] = useState(false);
    const [updateProductInfoVisible, setUpdateProductInfo] = useState(false);
    const [discountVisible, setDiscountVisible] = useState(false);
    const [orderDetailsVisible, setOrderDetailsVisible] = useState(false);
    const [salesRatingVisible, setSalesRatingVisible] = useState(false);

    const controlButtonStyles = {
        padding: '12px 10px',
        fontWeight: '600',
        transition: 'all 0.3s ease',
        borderRadius: '8px',
        border: 'none',
    };

    return (
        <Container style={{ maxWidth: '1500px' }}>
            <Row className="g-4">
                <Col xs={12} sm={3} lg={3}>
                    <UserProfileTypeBar />
                </Col>

                <Col xs={12} md={9}>
                    <Card className="shadow-sm p-5 mb-4 mt-4" style={{ borderRadius: '12px' }}>
                        <h2 className="mb-5 text-center" style={{ color: "#333", fontWeight: "700" }}>
                            🛠️ Керування асортиментом
                        </h2>
                        <Row className="g-4">
                            <Col xs={12} md={6} lg={4}>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#e9ecef', color: '#495057' }}
                                    className="w-100"
                                    onClick={() => setTypeVisible(true)}
                                >
                                    ➕ Додати тип
                                </Button>
                            </Col>
                            <Col xs={12} md={6} lg={4}>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#e9ecef', color: '#495057' }}
                                    className="w-100"
                                    onClick={() => setBrandVisible(true)}
                                >
                                    ➕ Додати бренд
                                </Button>
                            </Col>
                            <Col xs={12} md={6} lg={4}>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#212529', color: 'white' }}
                                    className="w-100"
                                    onClick={() => setDeviceVisible(true)}
                                >
                                    📦 Додати товар
                                </Button>
                            </Col>
                            <Col xs={12} md={6} lg={4}>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#212529', color: 'white' }}
                                    className="w-100"
                                    onClick={() => setUpdateProductInfo(true)}
                                >
                                    ✏️ Оновити інформацію про товар
                                </Button>
                            </Col>
                            <Col xs={12} md={6} lg={8}>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#28a745', color: 'white' }}
                                    className="w-100"
                                    onClick={() => setDiscountVisible(true)}
                                >
                                    🏷️ Створити знижку для товару
                                </Button>
                            </Col>
                        </Row>
                    </Card>

                    <Card className="shadow-sm p-5" style={{ borderRadius: '12px' }}>
                        <h3 className="mb-5 text-center" style={{ color: "#333", fontWeight: "700" }}>
                            📊 Аналітика та замовлення
                        </h3>
                        <Row className="g-4">
                            <Col xs={12} md={6}>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#007bff', color: 'white' }}
                                    className="w-100"
                                    onClick={() => setSalesRatingVisible(true)}
                                >
                                    📈 Статистика продажів
                                </Button>
                            </Col>
                            <Col xs={12} md={6}>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#007bff', color: 'white' }}
                                    className="w-100"
                                    onClick={() => setOrderDetailsVisible(true)}
                                >
                                    📋 Перегляд замовлень
                                </Button>
                            </Col>
                        </Row>
                    </Card>
                </Col>
            </Row>

            <CreateDevice show={deviceVisible} onHide={() => setDeviceVisible(false)} />
            <CreateType show={typeVisible} onHide={() => setTypeVisible(false)} />
            <CreateBrand show={brandVisible} onHide={() => setBrandVisible(false)} />
            <UpdateDevice show={updateProductInfoVisible} onHide={() => setUpdateProductInfo(false)} />
            <CreateDiscount show={discountVisible} onHide={() => setDiscountVisible(false)} />
            <SalesRatingModal show={salesRatingVisible} onHide={() => setSalesRatingVisible(false)} />
            <OrderDetailsModal show={orderDetailsVisible} onHide={() => setOrderDetailsVisible(false)} />
        </Container>

    );
};

export default Admin;