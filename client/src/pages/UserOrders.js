import {Badge, Button, Card, Col, Container, ListGroup, Row} from "react-bootstrap";
import UserProfileTypeBar from "../components/UserProfileTypeBar";
import { observer } from "mobx-react-lite";
import { getUserOrders } from "../http/orderAPI";
import { FaAngleDown, FaAngleUp, FaBoxOpen } from "react-icons/fa";
import npLogo from "../assets/np-logomark.png";
import CreateReview from "../components/modals/CreateReview";
import React, { useContext, useEffect, useState } from "react";
import { Context } from "../index";
import { addReview, getRatingsByUserId } from "../http/ratingAPI";
import ShowReview from "../components/modals/ShowReview";
import {SHOP_ROUTE} from "../utils/consts";
import {useNavigate} from "react-router-dom";
import ProgressBarLoadingPageComponent from "../components/ProgressBarLoadingPageComponent";
import {LiqPayPayment} from "../utils/liqpayPayment";

const controlButtonStyles = {
    padding: '8px 15px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    borderRadius: '8px',
    border: 'none',
};

const cardStyle = {
    borderRadius: '12px',
    marginBottom: '20px'
};


const UserOrders = observer(() => {
    const { user } = useContext(Context);
    const [orderItems, setOrderItems] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [error, setError] = useState(null);
    const [expandedOrders, setExpandedOrders] = useState({});
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showUserReviewModal, setShowUserReviewModal] = useState(false);
    const [selectedOrderItemId, setSelectedOrderItemId] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const [isLoading, setIsLoading] = useState(true);

    const history = useNavigate();

    useEffect(() => {
        setIsLoading(true);
        const fetchOrderItems = async () => {
            if (user?.user?.id) {
                try {
                    const items = await getUserOrders(user.user.id);
                    const sortedItems = items.rows ? items.rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
                    setOrderItems(sortedItems);
                } catch (err) {
                    setError('Не вдалося завантажити замовлення');
                } finally {
                    setIsLoading(false);
                }
            }
        };

        const fetchRatings = async () => {
            if (user?.user?.id) {
                try {
                    const ratingsData = await getRatingsByUserId(user.user.id);
                    setRatings(ratingsData);
                } catch (err) {
                    console.error('Не вдалося завантажити рейтинги', err);
                }
            }
        };

        if (user?.user?.id) {
            fetchOrderItems();
            fetchRatings();
        } else {
            setIsLoading(false);
        }
    }, [user]);

    const toggleOrderDetails = (orderId) => {
        setExpandedOrders(prevState => ({
            ...prevState,
            [orderId]: !prevState[orderId]
        }));
    };

    const calculateDaysSinceOrder = (createdAt) => {
        const orderDate = new Date(createdAt);
        const currentDate = new Date();
        const diffTime = Math.abs(currentDate - orderDate);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const handleOpenReviewModal = (orderId, product) => {
        setSelectedOrderItemId(orderId);
        setSelectedProduct(product);
        setShowReviewModal(true);
        setShowUserReviewModal(false);
    };

    const handleOpenShowReviewModal = (orderItemId, product) => {
        setSelectedOrderItemId(orderItemId);
        setSelectedProduct(product);
        setShowUserReviewModal(true);
        setShowReviewModal(false);
    };


    const handleCloseReviewModal = () => {
        setShowReviewModal(false);
        setSelectedOrderItemId(null);
        setSelectedProduct(null);
    };

    const handleCloseShowReviewModal = () => {
        setShowUserReviewModal(false);
        setSelectedOrderItemId(null);
        setSelectedProduct(null);
    };

    const handleSubmitReview = async (orderItemId, rate, text) => {
        try {
            await addReview(orderItemId, user.user.id, rate, text);
            alert('Відгук надіслано!');
            const ratingsData = await getRatingsByUserId(user.user.id);
            setRatings(ratingsData);

        } catch (error) {
            console.error('Не вдалося надіслати відгук', error);
            alert('Помилка при надсиланні відгуку');
        }
    };

    const hasReview = (orderItemId) => {
        return ratings.some((rating) => rating.orderItemId === orderItemId);
    };


    const handlePayment = (orderId, orderSum) => {
        LiqPayPayment(orderId, orderSum)
    };

    const getStatusBadge = (status) => {
        let bg, text;
        if (status === 'done') {
            bg = '#28a745';
            text = 'Виконано';
        } else if (status === 'rejected') {
            bg = '#dc3545';
            text = 'Відхилено';
        } else if (status === 'awaiting_payment') {
            bg = '#ffc107';
            text = 'Очікує оплати';
        } else {
            bg = '#007bff';
            text = 'Обробляється';
        }
        return (
            <Badge
                style={{
                    backgroundColor: bg,
                    color: 'white',
                    fontSize: '14px',
                    padding: '6px 10px',
                    borderRadius: '6px'
                }}
            >
                {text}
            </Badge>
        );
    };

    return (
        <Container style={{ maxWidth: '1500px' }}>
            <Row className="g-4">
                <Col xs={12} sm={3} lg={3}>
                    <UserProfileTypeBar />
                </Col>

                <Col sm={9} className="d-flex flex-column">
                    <h2 className="mb-4 mt-4" style={{ color: "#333", fontWeight: "700" }}>
                        📦 Мої замовлення
                    </h2>
                    {isLoading ? (
                        <ProgressBarLoadingPageComponent isLoading={isLoading} />
                    ) : error ? (
                        <div className="alert alert-danger" role="alert">{error}</div>
                    ) : orderItems.length === 0 ? (
                        <Card className="shadow-sm p-5" style={{ borderRadius: '12px', textAlign: 'center' }}>
                            <h4 style={{ color: "#555", marginBottom: "20px" }}>
                                У Вас наразі ще немає замовлень.
                            </h4>
                            <p style={{ color: "#888", marginBottom: "30px" }}>
                                Перегляньте наш асортимент, щоб зробити першу покупку.
                            </p>
                            <Button
                                onClick={() => history(SHOP_ROUTE)}
                                style={{
                                    ...controlButtonStyles,
                                    backgroundColor: '#007bff',
                                    color: 'white',
                                    maxWidth: '300px',
                                    margin: '0 auto'
                                }}
                            >
                                🛍️ Перейти до магазину
                            </Button>
                        </Card>
                    ) : (
                        <>
                            {orderItems.map((order) => {
                                const description = order.order_items.length > 0 ? order.order_items[0].description : null;
                                const daysSinceOrder = calculateDaysSinceOrder(order.createdAt);
                                const totalOrderSum = order.order_items.reduce((sum, item) => sum + item.device.price, 0);

                                return (
                                    <Card key={order.id} className="shadow-sm mb-4" style={cardStyle}>
                                        <Card.Header
                                            className="d-flex justify-content-between align-items-center"
                                            style={{
                                                background: '#212529', // Темний фон
                                                color: 'white',
                                                borderTopLeftRadius: '12px',
                                                borderTopRightRadius: '12px',
                                                padding: '15px 20px'
                                            }}
                                        >
                                            <h5 className="mb-0" style={{ fontWeight: 600 }}>Замовлення №{order.id}</h5>
                                            <div className="d-flex align-items-center">

                                                {order.status === 'awaiting_payment' && description?.paymentMethod === 'card' ? (
                                                    <Button
                                                        style={{ ...controlButtonStyles, backgroundColor: '#ffc107', color: '#212529', marginRight: '15px' }}
                                                        size="sm"
                                                        onClick={() => handlePayment(order.id, totalOrderSum)}
                                                    >
                                                        💳 Оплатити ({totalOrderSum} ₴)
                                                    </Button>

                                                ) : (
                                                    <span className="me-3">{getStatusBadge(order.status)}</span>
                                                )}

                                                <Button
                                                    variant="link"
                                                    onClick={() => toggleOrderDetails(order.id)}
                                                    className="p-1 text-white"
                                                >
                                                    {expandedOrders[order.id] ? (
                                                        <FaAngleUp size={24} />
                                                    ) : (
                                                        <FaAngleDown size={24} />
                                                    )}
                                                </Button>
                                            </div>
                                        </Card.Header>


                                        <Card.Body className="p-0">
                                            <ListGroup variant="flush">
                                                {order.order_items.map((item) => (
                                                    <ListGroup.Item
                                                        key={item.id}
                                                        className="d-flex justify-content-between align-items-center"
                                                        style={{ padding: '20px' }}
                                                    >
                                                        <div className="d-flex align-items-center">
                                                            {item.device.images && (
                                                                <img
                                                                    src={`${process.env.REACT_APP_API_URL}/${Array.isArray(item.device.images) ? item.device.images[0] : item.device.images}`}
                                                                    alt={item.device.name}
                                                                    style={{
                                                                        width: "60px",
                                                                        height: "60px",
                                                                        marginRight: "20px",
                                                                        objectFit: "contain",
                                                                        borderRadius: "5px",
                                                                        border: '1px solid #eee'
                                                                    }}
                                                                />
                                                            )}
                                                            <h5 className="mb-0" style={{ fontWeight: 500 }}>{item.device.name}</h5>
                                                        </div>
                                                        <div className="d-flex align-items-center">
                                                            <div className="me-4">
                                                                {order.status === 'done' && daysSinceOrder <= 7 && !hasReview(item.id) ? (
                                                                    <Button
                                                                        style={{ ...controlButtonStyles, backgroundColor: '#28a745', color: 'white' }}
                                                                        onClick={() => handleOpenReviewModal(item.id, item.device)}
                                                                    >
                                                                        ⭐ Залишити відгук
                                                                    </Button>
                                                                ) : hasReview(item.id) ? (
                                                                    <Button
                                                                        style={{ ...controlButtonStyles, backgroundColor: '#007bff', color: 'white' }}
                                                                        onClick={() => handleOpenShowReviewModal(item.id, item.device)}
                                                                    >
                                                                        👁️ Переглянути відгук
                                                                    </Button>
                                                                ) : (
                                                                    <p className="me-3 mb-0 text-muted" style={{ fontSize: '14px' }}>
                                                                        {order.status !== 'done' ? 'Доступно після виконання' : 'Термін відгуку вичерпано'}
                                                                    </p>
                                                                )}
                                                            </div>
                                                            <h5 className="mb-0" style={{ fontWeight: 700 }}>{item.device.price} ₴</h5>
                                                        </div>
                                                    </ListGroup.Item>
                                                ))}
                                            </ListGroup>

                                            <div style={{ padding: '15px 20px', backgroundColor: '#f8f9fa', borderTop: '1px solid #eee' }}>
                                                <h5 className="mb-0" style={{ fontWeight: 700 }}>
                                                    Загальна сума: {totalOrderSum} ₴
                                                </h5>
                                            </div>

                                            {expandedOrders[order.id] && description && (
                                                <div className="mt-0 p-4" style={{ borderTop: '1px solid #ddd', backgroundColor: '#fff' }}>
                                                    <h5 className="mb-3" style={{ fontWeight: 600 }}>Деталі доставки та оплати</h5>
                                                    <p className="mb-1">
                                                        <strong>Адреса доставки: </strong>
                                                        {description.region}, {description.city}, {description.warehouse}
                                                    </p>
                                                    <p className="mb-1">
                                                        <strong>Отримувач:</strong> {description.lastName} {description.firstName} {description.middleName}, {description.phone}
                                                    </p>
                                                    <p className="mb-1">
                                                        <strong>Оплата:</strong> {description.paymentMethod === "cash" ? "При отриманні (Накладений платіж)" : "Оплата на сайті"}
                                                    </p>
                                                    <p className="mb-1">
                                                        <strong>Служба доставки:</strong>
                                                        {description.postName === 'NovaPost' ? (
                                                            <span className="ms-2 d-inline-flex align-items-center">
                                                                Нова Пошта
                                                                <img src={npLogo} alt="Нова Пошта" style={{ width: '20px', height: 'auto', marginLeft: '5px' }} />
                                                            </span>
                                                        ) : "Невідомо"}
                                                    </p>
                                                    <p className="mb-1">
                                                        <strong>Дата створення:</strong> {new Date(order.createdAt).toLocaleString()}
                                                    </p>
                                                </div>
                                            )}
                                        </Card.Body>
                                    </Card>
                                );
                            })}
                        </>
                    )}
                </Col>
            </Row>

            <CreateReview
                show={showReviewModal}
                handleClose={handleCloseReviewModal}
                handleSubmit={handleSubmitReview}
                itemId={selectedOrderItemId}
                deviceId={selectedProduct}
            />
            <ShowReview
                show={showUserReviewModal}
                handleClose={handleCloseShowReviewModal}
                itemId={selectedOrderItemId}
                deviceId={selectedProduct}
            />
        </Container>
    );
});

export default UserOrders;