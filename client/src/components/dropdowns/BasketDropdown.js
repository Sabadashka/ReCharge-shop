import React, { useState, useEffect, useContext } from "react";
import { Context } from "../../index";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBasketShopping } from "@fortawesome/free-solid-svg-icons";
import { ListGroup, Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { getBasketItems, removeFromBasket } from "../../http/basketAPI";
import { BASKET_ROUTE } from "../../utils/consts";
import { AiOutlineClose } from "react-icons/ai";
import { observer } from "mobx-react-lite";

const BasketDropdown = observer(() => {
    const { user } = useContext(Context);
    const navigate = useNavigate();
    const [basketItems, setBasketItems] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [totalPrice, setTotalPrice] = useState(0);

    useEffect(() => {
        const fetchBasketItems = async () => {
            if (user && user.user && user.user.id) {
                try {
                    const items = await getBasketItems(user.user.id);
                    setBasketItems(items);

                    const price = items.reduce((sum, item) => sum + item.device.price * (item.quantity || 1), 0);
                    setTotalPrice(price);
                } catch (err) {
                    console.error("Помилка завантаження кошика", err);
                }
            }
        };

        fetchBasketItems();
    }, [user]);

    const handleMouseEnter = () => {
        setIsOpen(true);
    };

    // Функція для закриття меню
    const handleMouseLeave = () => {
        setTimeout(() => {
            if (!document.querySelector('.basket-dropdown:hover')) {
                setIsOpen(false);
            }
        }, 100);
    };

    const handleRemove = async (deviceId) => {
        try {
            await removeFromBasket(user.user.id, deviceId);
            setBasketItems(basketItems.filter((item) => item.device.id !== deviceId));

            console.log(user.user.id, deviceId);
        } catch (error) {
            console.log(user.user.id, deviceId);
            alert("Не вдалося видалити товар з кошика");
        }
    };

    return (
        <div
            className="position-relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={{ cursor: "pointer" }}
        >
            <div className="d-flex align-items-center">
                <FontAwesomeIcon
                    icon={faBasketShopping}
                    size="lg"
                    style={{ color: "white", marginRight: "10px" }}
                />
                <span
                    className="fw-bold"
                    style={{ color: "white" }}
                    onClick={() => navigate(BASKET_ROUTE)}
                >
          Кошик
        </span>
            </div>

            {isOpen && (
                <Card
                    className="position-absolute bg-light shadow-lg p-3 basket-dropdown"
                    style={{
                        top: "50px",
                        right: "0",
                        width: "500px",
                        zIndex: 1000,
                        borderRadius: "10px",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    }}
                >
                    {basketItems.length > 0 ? (
                        <ListGroup variant="flush">
                            {basketItems.map(item => (
                                <ListGroup.Item
                                    key={item.device.id}
                                    className="d-flex justify-content-between bg-light align-items-center"
                                    style={{ color: "black" }}
                                >
                                    <div className="d-flex align-items-center">
                                        <img
                                            src={`${process.env.REACT_APP_API_URL}/${item.device.image}`}
                                            alt={item.device.name}
                                            style={{ width: "50px", height: "50px", marginRight: "10px" }}
                                        />
                                        <span>{item.device.name}</span>
                                    </div>
                                    <span className="fw-bold" style={{ color: "black" }}>
                    {item.device.price * (item.quantity || 1)} ₴
                  </span>
                                    <button
                                        onClick={() => handleRemove(item.device.id)}
                                        style={{
                                            background: "transparent",
                                            border: "none",
                                            padding: "0",
                                            cursor: "pointer"
                                        }}
                                    >
                                        <AiOutlineClose size={20} color="red" />
                                    </button>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    ) : (
                        <p className="text-center" style={{ color: "black" }}>Кошик порожній</p>
                    )}

                    <Card.Footer className="d-flex justify-content-between align-items-center" style={{ marginTop: "10px" }}>
                        <h5 style={{ color: "black", fontSize: "1rem" }}>До сплати: {totalPrice} ₴</h5>
                        <Button
                            variant="success"
                            style={{ fontSize: "0.9rem" }}
                        >
                            Оформити замовлення
                        </Button>
                    </Card.Footer>
                </Card>
            )}
        </div>
    );
});

export default BasketDropdown;
