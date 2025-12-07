import React, { useContext, useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, ListGroup, Badge } from 'react-bootstrap';
import UserProfileTypeBar from "../components/UserProfileTypeBar";
import { Context } from "../index";
import {getBasketItems, removeFromBasket} from "../http/basketAPI";
import { observer } from "mobx-react-lite";
import {AiOutlineClose} from "react-icons/ai";
import CreateOrder from "../components/modals/CreateOrder";
import {SHOP_ROUTE} from "../utils/consts";
import {useNavigate} from "react-router-dom";
import ProgressBarLoadingPageComponent from "../components/ProgressBarLoadingPageComponent";

const controlButtonStyles = {
    padding: '12px 25px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    borderRadius: '8px',
    border: 'none',
};

const cardFooterStyle = {
    backgroundColor: '#f8f9fa',
    borderTop: '1px solid #dee2e6',
    borderRadius: '0 0 12px 12px',
    padding: '20px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
};

const Basket = observer(() => {
    const { user } = useContext(Context);
    const [basketItems, setBasketItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const history = useNavigate();

    useEffect(() => {
        setIsLoading(true);
        const fetchBasketItems = async () => {
            if (user && user.user && user.user.id) {
                try {
                    const items = await getBasketItems(user.user.id);
                    setBasketItems(items);
                } catch (err) {
                    setError('Не вдалося завантажити елементи кошика');
                } finally {
                    setIsLoading(false);
                }
            }
        };

        if (user && user.user && user.user.id) {
            fetchBasketItems();
        } else {
            setIsLoading(false);
        }
    }, [user]);

    const calculateTotalPrice = () => {
        return basketItems.reduce((acc, item) => {
            const price = item.device.finalPrice || item.device.price;
            return acc + (price * (item.quantity || 1));
        }, 0);
    };

    const calculateSavings = () => {
        return basketItems.reduce((acc, item) => {
            if (item.device.finalPrice && item.device.price !== item.device.finalPrice) {
                const savings = (item.device.price - item.device.finalPrice) * (item.quantity || 1);
                return acc + savings;
            }
            return acc;
        }, 0);
    };

    const totalPrice = calculateTotalPrice();
    const savings = calculateSavings();
    const originalPrice = basketItems.reduce((acc, item) => {
        return acc + (item.device.price * (item.quantity || 1));
    }, 0);

    const handleRemove = async (deviceId) => {
        try {
            await removeFromBasket(user.user.id, deviceId);
            setBasketItems(basketItems.filter((item) => item.device.id !== deviceId));
        } catch (error) {
            alert("Не вдалося видалити товар з кошика");
        }
    };

    const handleBuyClick = (e) => {
        if (!user.isAuth) {
            alert("Будь ласка, увійдіть в систему для додавання товару до кошика.");
            return;
        }
        e.stopPropagation();
        setShowModal(true);
    };

    const handleCloseModal = () => setShowModal(false);

    return (
        <Container style={{ maxWidth: '1500px' }}>
            <Row className="g-4">
                <Col xs={12} sm={3} lg={3}>
                    <UserProfileTypeBar />
                </Col>
                <Col xs={12} sm={9} lg={9} className="d-flex flex-column">
                    <h2 className="mb-4 mt-4" style={{ color: "#333", fontWeight: "700" }}>
                        🛒 Ваш кошик
                    </h2>
                    {isLoading ? (
                        <ProgressBarLoadingPageComponent isLoading={isLoading} />
                    ) : error ? (
                        <div className="alert alert-danger" role="alert">{error}</div>
                    ) : basketItems.length === 0 ? (
                        <Card className="shadow-sm p-5" style={{ borderRadius: '12px', textAlign: 'center' }}>
                            <h4 style={{ color: "#555", marginBottom: "20px" }}>
                                Кошик наразі порожній.
                            </h4>
                            <p style={{ color: "#888", marginBottom: "30px" }}>
                                Додайте товари, щоб розпочати покупки.
                            </p>
                            <Button
                                onClick={() => history(SHOP_ROUTE)}
                                style={{
                                    ...controlButtonStyles,
                                    backgroundColor: '#fff',
                                    color: '#007bff',
                                    border: '2px solid #007bff',
                                    maxWidth: '300px',
                                    margin: '0 auto'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = "#eaf5ff";
                                    e.currentTarget.style.transform = "scale(1.05)";
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = "#fff";
                                    e.currentTarget.style.transform = "scale(1)";
                                }}
                            >
                                🛍️ Перейти до магазину
                            </Button>
                        </Card>
                    ) : (
                        <Card className="shadow-sm mb-3" style={{ borderRadius: '12px' }}>
                            <Card.Body className='p-0'>
                                <ListGroup variant="flush">
                                    {basketItems.map((item, index) => {
                                        const hasDiscount = item.device.finalPrice && item.device.price !== item.device.finalPrice;
                                        const displayPrice = item.device.finalPrice || item.device.price;

                                        return (
                                            <ListGroup.Item
                                                key={item.device.id}
                                                className="d-flex justify-content-between align-items-center"
                                                style={{
                                                    padding: '20px 40px',
                                                    borderTop: index === 0 ? 'none' : '1px solid #e9ecef',
                                                    borderRadius: index === 0 ? '12px 12px 0 0' : '0',
                                                    backgroundColor: hasDiscount ? '#fffbf0' : 'transparent'
                                                }}
                                            >
                                                <div className="d-flex align-items-center flex-grow-1">
                                                    <div style={{ position: 'relative' }}>
                                                        <img
                                                            src={`${process.env.REACT_APP_API_URL}/${Array.isArray(item.device.images) ? item.device.images[0] : item.device.images}`}
                                                            alt={item.device.name}
                                                            style={{
                                                                width: "70px",
                                                                height: "70px",
                                                                marginRight: "20px",
                                                                objectFit: "contain",
                                                                borderRadius: "8px",
                                                                border: "1px solid #eee"
                                                            }}
                                                        />
                                                        {item.device.activeDiscount && (
                                                            <Badge
                                                                bg="danger"
                                                                style={{
                                                                    position: 'absolute',
                                                                    top: '-5px',
                                                                    right: '15px',
                                                                    fontSize: '0.75rem',
                                                                    padding: '4px 8px'
                                                                }}
                                                            >
                                                                -{item.device.activeDiscount.percentage}%
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <h5 className="mb-2" style={{ fontWeight: '500', color: '#333' }}>
                                                            {item.device.name}
                                                        </h5>
                                                        {hasDiscount && (
                                                            <small style={{ color: '#28a745', fontWeight: 'bold' }}>
                                                                Вы економите: {(item.device.price - displayPrice) * (item.quantity || 1)} ₴
                                                            </small>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="d-flex align-items-center" style={{ minWidth: '250px', justifyContent: 'space-between' }}>
                                                    <div style={{ textAlign: 'right', marginRight: '20px' }}>
                                                        <h5 className="mb-1" style={{
                                                            fontWeight: '700',
                                                            color: hasDiscount ? '#dc3545' : '#212529',
                                                            fontSize: '1.2rem'
                                                        }}>
                                                            {displayPrice} ₴
                                                        </h5>
                                                        {hasDiscount && (
                                                            <small style={{
                                                                color: '#999',
                                                                textDecoration: 'line-through',
                                                                display: 'block'
                                                            }}>
                                                                {item.device.price} ₴
                                                            </small>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemove(item.device.id)}
                                                        style={{
                                                            background: "transparent",
                                                            border: "none",
                                                            padding: "5px",
                                                            cursor: "pointer",
                                                            transition: 'transform 0.2s'
                                                        }}
                                                        onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.2)"}
                                                        onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                                                    >
                                                        <AiOutlineClose size={22} color="#dc3545" />
                                                    </button>
                                                </div>
                                            </ListGroup.Item>
                                        );
                                    })}
                                </ListGroup>
                            </Card.Body>
                            <Card.Footer style={cardFooterStyle}>
                                <div>
                                    <h4 className="mb-2" style={{ fontWeight: '700', color: '#212529' }}>
                                        Разом: {totalPrice} ₴
                                    </h4>
                                    {savings > 0 && (
                                        <p style={{ color: '#28a745', fontWeight: 'bold', margin: 0 }}>
                                            💚 Ви економите: {savings} ₴
                                        </p>
                                    )}
                                    {originalPrice !== totalPrice && (
                                        <small style={{ color: '#999', textDecoration: 'line-through' }}>
                                            Без знижок: {originalPrice} ₴
                                        </small>
                                    )}
                                </div>
                                <Button
                                    style={{ ...controlButtonStyles, backgroundColor: '#28a745', color: 'white' }}
                                    onClick={handleBuyClick}
                                >
                                    Оформити замовлення
                                </Button>
                            </Card.Footer>
                        </Card>
                    )}
                </Col>
            </Row>

            {showModal && (
                <CreateOrder
                    show={showModal}
                    onHide={handleCloseModal}
                    devices={basketItems}
                />
            )}
        </Container>
    );
});

export default Basket;