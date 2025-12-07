import React, { useContext, useEffect, useState } from 'react';
import { getAllWishlistItems, removeDeviceFromWishlists } from "../http/wishlistAPI";
import { Card, Row, Button, Image, Badge } from 'react-bootstrap';
import { FaHeart, FaShoppingCart, FaStar } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import ProgressBarLoadingPageComponent from "./ProgressBarLoadingPageComponent";
import { Context } from "../index";
import CreateOrder from "./modals/CreateOrder";
import {SHOP_ROUTE} from "../utils/consts";

const buyAllButtonStyle = {
    padding: '12px 20px',
    fontWeight: '700',
    borderRadius: '8px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    transition: 'all 0.3s ease',
    fontSize: '18px'
};

const UserWishlistItems = ({ wishlistId }) => {
    const { user } = useContext(Context);
    const [wishlistItems, setWishlistItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [wishlistName, setWishlistName] = useState('');
    const [showModal, setShowModal] = useState(false);

    const history = useNavigate();

    const fetchWishlistItems = async () => {
        setIsLoading(true);
        try {
            const wishlistData = await getAllWishlistItems(wishlistId);
            let rows = wishlistData?.[0]?.devices || [];
            const name = wishlistData?.[0]?.name || 'Обраний список';

            rows = rows.map(item => {
                let finalPrice = item.device.price;
                let activeDiscount = null;

                if (item.device.discount) {
                    const discount = item.device.discount;
                    const now = new Date();
                    const startDate = new Date(discount.startDate);
                    const endDate = discount.endDate ? new Date(discount.endDate) : null;

                    if (now >= startDate && (!endDate || now <= endDate)) {
                        activeDiscount = discount;
                        if (discount.percentage > 0) {
                            finalPrice = Math.round(item.device.price * (1 - discount.percentage / 100));
                        }
                    }
                }

                return {
                    ...item,
                    device: {
                        ...item.device,
                        finalPrice,
                        activeDiscount
                    }
                };
            });

            setWishlistName(name);
            setWishlistItems(rows);
        } catch (error) {
            console.error('Помилка при завантаженні списку бажань:', error);
            setWishlistItems([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (wishlistId) {
            fetchWishlistItems();
        }
    }, [wishlistId]);

    const handleRemoveFromWishlist = async (wishlist, deviceId) => {
        try {
            await removeDeviceFromWishlists(wishlist, deviceId);
            setWishlistItems((prevItems) => prevItems.filter(item => item.device.id !== deviceId));
        } catch (error) {
            alert('Помилка при видаленні товару з вішліста.');
        }
    };

    const handleAddToBasketByDeviceId = (e, deviceId) => {
        e.stopPropagation();
        console.log(`Додаємо товар в кошик: ${deviceId}`);
    };

    const handleBuyAllClick = (e) => {
        if (!user.isAuth) {
            alert("Будь ласка, увійдіть в систему для додавання товару до кошика.");
            return;
        }
        e.stopPropagation();
        setShowModal(true);
    };

    const handleBuyClick = (e, deviceId) => {
        e.stopPropagation();
        console.log(`Купити товар: ${deviceId}`);
    };

    const handleCloseModal = () => setShowModal(false);

    return isLoading ? (
        <ProgressBarLoadingPageComponent isLoading={isLoading} />
    ) : (
        <Card className="shadow-sm p-4 mt-4 mb-4" style={{ borderRadius: '12px', minHeight: '500px' }}>
            <h2 className="mb-4" style={{ color: "#333", fontWeight: "700" }}>
                Товари у списку бажань "{wishlistName}"
            </h2>

            {wishlistItems.length > 0 ? (
                <>
                    <hr />

                    <Row>
                        {wishlistItems.length > 0 ? (
                            wishlistItems.map(item => {
                                const hasDiscount = item.device.finalPrice && item.device.price !== item.device.finalPrice;
                                const displayPrice = item.device.finalPrice || item.device.price;

                                return (
                                    <Card
                                        key={item.device.id}
                                        className="p-1 shadow-sm position-relative"
                                        style={{
                                            width: "230px",
                                            minHeight: "320px",
                                            marginTop: "5px",
                                            cursor: "pointer",
                                            borderRadius: "15px",
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "space-between",
                                            textAlign: "left",
                                            transition: "transform 0.2s ease-in-out",
                                            border: "2px solid #ddd",
                                            marginLeft: "15px",
                                            marginBottom: "15px",
                                            backgroundColor: hasDiscount ? '#fffbf0' : 'transparent'
                                        }}
                                        onClick={() => history(`/device/${item.device.id}`)}
                                        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
                                        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
                                    >
                                        {item.device.activeDiscount && (
                                            <Badge
                                                bg="danger"
                                                style={{
                                                    position: 'absolute',
                                                    top: '10px',
                                                    left: '10px',
                                                    fontSize: '0.85rem',
                                                    padding: '6px 10px',
                                                    zIndex: 10
                                                }}
                                            >
                                                -{item.device.activeDiscount.percentage}%
                                            </Badge>
                                        )}

                                        <Button
                                            variant="light"
                                            className="position-absolute"
                                            style={{
                                                top: "10px",
                                                right: "10px",
                                                borderRadius: "50%",
                                                padding: "5px",
                                                border: "none",
                                                backgroundColor: "transparent",
                                                transition: "transform 0.2s ease-in-out",
                                                zIndex: 10
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemoveFromWishlist(wishlistId, item.device.id);
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.3)"}
                                            onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                                        >
                                            <FaHeart size={25} color="red" />
                                        </Button>

                                        <div style={{ display: "flex", justifyContent: "center", padding: "5px" }}>
                                            {item.device.images ? (
                                                <Image
                                                    width={200}
                                                    height={180}
                                                    src={`${process.env.REACT_APP_API_URL}/${Array.isArray(item.device.images) ? item.device.images[0] : item.device.images}`}
                                                    alt={item.device.name}
                                                    style={{ objectFit: "contain" }}
                                                />
                                            ) : (
                                                <div style={{ width: 200, height: 180, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f8f8f8" }}>
                                                    <span>Немає фото</span>
                                                </div>
                                            )}
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "14px",
                                                fontWeight: "500",
                                                padding: "0px 8px",
                                                display: "-webkit-box",
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: "vertical",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {item.device.name || "Без назви"}
                                        </div>

                                        <div className="d-flex justify-content-between align-items-center mt-1 px-2 pb-2">
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                <div style={{
                                                    fontSize: "18px",
                                                    fontWeight: "bold",
                                                    color: hasDiscount ? "#dc3545" : "#333"
                                                }}>
                                                    {displayPrice} ₴
                                                </div>
                                                {hasDiscount && (
                                                    <small style={{
                                                        color: '#999',
                                                        textDecoration: 'line-through',
                                                        fontSize: '12px'
                                                    }}>
                                                        {item.device.price} ₴
                                                    </small>
                                                )}
                                            </div>
                                            <div className="d-flex align-items-center">
                                                <FaStar size={14} color="#FFD700" />
                                                <span style={{ fontSize: "15px", marginLeft: "3px", color: "#777" }}>
                                                    {item.device.rating}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="d-flex justify-content-between px-2 pb-2">
                                            <Button
                                                variant="success"
                                                className="d-flex align-items-center"
                                                style={{ fontSize: "14px", padding: "6px 12px" }}
                                                onClick={(e) => handleBuyClick(e, item.device.id)}
                                            >
                                                Купити
                                            </Button>
                                            <Button
                                                variant="outline-secondary"
                                                style={{ fontSize: "14px", padding: "6px 12px" }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleAddToBasketByDeviceId(e, item.device.id);
                                                }}
                                            >
                                                <FaShoppingCart size={16} />
                                            </Button>
                                        </div>
                                    </Card>
                                );
                            })
                        ) : (
                            <div>Немає товарів у списку бажань.</div>
                        )}

                        <div className="d-flex justify-content-end pb-3 w-100">
                            <Button
                                style={buyAllButtonStyle}
                                onClick={handleBuyAllClick}
                            >
                                Купити всі товари ({wishlistItems.length})
                            </Button>
                        </div>
                    </Row>
                </>
            ) : (
                <Card className="shadow-none p-5 text-center" style={{ border: 'none' }}>
                    <h3 className="mb-4" style={{ color: "#555" }}>Ваш список бажань "{wishlistName}" наразі порожній!</h3>
                    <p
                        style={{
                            fontSize: "18px",
                            color: "#777",
                            marginBottom: "30px",
                            lineHeight: "1.5",
                        }}
                    >
                        Додайте товари, які вам сподобалися, щоб зберегти їх для подальших покупок.
                    </p>
                    <Button
                        onClick={() => history(SHOP_ROUTE)}
                        style={{
                            ...buyAllButtonStyle,
                            backgroundColor: '#007bff',
                            maxWidth: '300px',
                            margin: '0 auto'
                        }}
                    >
                        🛍️ Перейти до магазину
                    </Button>
                </Card>
            )}

            {showModal && (
                <CreateOrder
                    show={showModal}
                    onHide={handleCloseModal}
                    devices={wishlistItems}
                />
            )}
        </Card>
    );
};

export default UserWishlistItems;