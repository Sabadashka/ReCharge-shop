import React, { useContext, useState, useEffect } from "react";
import { Card, Image, Button, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FaStar, FaHeart, FaShoppingCart } from "react-icons/fa";
import { addToBasket } from "../http/basketAPI";
import { Context } from "../index";
import AddToWishlist from "./modals/AddToWishlist";
import {
    addDeviceToWishlist,
    getAllWishlistItems,
    getAllWishlists,
    removeDeviceFromWishlists
} from "../http/wishlistAPI";
import CreateOrder from "./modals/CreateOrder";
import {toast, ToastContainer} from "react-toastify";
import {FaScaleBalanced} from "react-icons/fa6";
import {$host} from "../http";
import {addToCompareDevice} from "../http/compareDeviceAPI";

const DeviceItem = ({ device }) => {
    const history = useNavigate();
    const { user } = useContext(Context);
    const [showAddWishlistModal, setShowAddWishlistModal] = useState(false);
    const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [wishlistItems, setWishlistItems] = useState([]);

    const fetchWishlistItems = async () => {
        if (user.isAuth) {
            try {
                const wishlistsData = await getAllWishlists(user.user.id);
                user.setUserWishlists(wishlistsData);
                const wishlistIds = wishlistsData.map(wishlist => wishlist.id);
                let allItems = [];
                for (const wishlistId of wishlistIds) {
                    const items = await getAllWishlistItems(wishlistId);
                    allItems = [...allItems, ...items];
                }
                setWishlistItems(allItems);

                const itemInWishlist = allItems.some(wishlist =>
                    wishlist.devices && wishlist.devices.some(deviceItem => deviceItem.device.id === device.id)
                );

                setIsInWishlist(itemInWishlist);
            } catch (error) {
                console.error("Помилка отримання улюблених товарів:", error);
            }
        }
    };

    useEffect(() => {
        fetchWishlistItems();
    }, [user.isAuth, user.user.id]);

    const handleAddToBasketByDeviceId = async (deviceId) => {
        if (!user.isAuth) {
            toast.error("Будь ласка, увійдіть в систему для додавання товару до кошика.");
            return;
        }

        const userId = user.user.id;
        try {
            const response = await addToBasket(userId, deviceId);
            toast.success("Пристрій додано до кошика");
        } catch (error) {
            toast.error("Пристрій вже є в кошику");
        }
    };

    const handleBuyClick = (e) => {
        if (!user.isAuth) {
            toast.error("Будь ласка, увійдіть в систему для покупки товару.");
            return;
        }
        setSelectedDevice(device);
        setShowCreateOrderModal(true);
    };

    const handleCloseAddWishlistModal = () => setShowAddWishlistModal(false);
    const handleCloseCreateOrderModal = () => setShowCreateOrderModal(false);

    const handleAddToWishlist = async (wishlistId, deviceId) => {
        try {
            await addDeviceToWishlist(wishlistId, deviceId);
            await fetchWishlistItems()
            setShowAddWishlistModal(false);
            toast.success("Товар додано до списку бажань")
        } catch (err) {
            console.error("Сталася помилка при додаванні товару до списку улюблених", err);
        }
    };

    const handleRemoveFromWishlist = async (wishlistIds, deviceId) => {
        try {
            await removeDeviceFromWishlists(wishlistIds, deviceId);
            await fetchWishlistItems()
        } catch (err) {
            console.error("Сталася помилка при видаленні товару зі списку бажаних", err);
        }
    };

    const handleAddToCompare = async (deviceId) => {
        try {
            await addToCompareDevice(user.user.id, deviceId);
            toast.success("Пристрій додано до до порівняння");
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Помилка при додаванні до порівняння');
        }
    };

    const displayPrice = device.finalPrice || device.price;
    const hasDiscount = device.finalPrice && device.price !== device.finalPrice;

    return (
        <>
            <Card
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
                    padding: "0px",
                    backgroundColor: hasDiscount ? '#fffbf0' : 'transparent'
                }}
                onClick={(e) => {
                    if (!showAddWishlistModal && !showCreateOrderModal) {
                        history("/device/" + device.id);
                    }
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
            >
                {device.activeDiscount && (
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
                        -{device.activeDiscount.percentage}%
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
                        setShowAddWishlistModal(true);
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.3)"}
                    onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                >
                    <FaHeart size={25} color={isInWishlist ? "red" : "#ccc"} />
                </Button>

                <div style={{ display: "flex", justifyContent: "center", padding: "5px" }}>
                    <Image
                        width={200}
                        height={180}
                        src={`${process.env.REACT_APP_API_URL}/${Array.isArray(device.images) ? device.images[0] : device.images}`}
                        alt={device.name}
                        style={{ objectFit: "contain" }}
                    />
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
                    {device.name}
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
                                {device.price} ₴
                            </small>
                        )}
                    </div>
                    <div className="d-flex align-items-center">
                        <FaStar size={14} color="#FFD700" />
                        <span style={{ fontSize: "15px", marginLeft: "3px", color: "#777" }}>{device.rating}</span>
                    </div>
                </div>

                <div className="d-flex px-2 pb-2">
                    <Button
                        variant="success"
                        className="d-flex align-items-center"
                        style={{ fontSize: "14px", padding: "6px 12px" }}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleBuyClick()
                        }}
                    >
                        Купити
                    </Button>

                    <div className="d-flex ms-auto gap-2">
                        <Button
                            variant="outline-secondary"
                            style={{ fontSize: "14px", padding: "6px 12px" }}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleAddToCompare(device.id);
                            }}
                        >
                            <FaScaleBalanced size={16} />
                        </Button>

                        <Button
                            variant="outline-secondary"
                            style={{ fontSize: "14px", padding: "6px 12px" }}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleAddToBasketByDeviceId(device.id);
                            }}
                        >
                            <FaShoppingCart size={16} />
                        </Button>
                    </div>
                </div>

            </Card>

            {showAddWishlistModal && (
                <AddToWishlist
                    show={showAddWishlistModal}
                    onHide={handleCloseAddWishlistModal}
                    wishlists={user.userWishlists}
                    wishlistItems={wishlistItems}
                    device={device}
                    onAddToWishlist={handleAddToWishlist}
                    onRemoveFromWishlist={handleRemoveFromWishlist}
                    isUserAuth={user.isAuth}
                />
            )}

            {showCreateOrderModal && (
                <CreateOrder
                    show={showCreateOrderModal}
                    onHide={handleCloseCreateOrderModal}
                    devices={[{ device: selectedDevice }]}
                />
            )}
        </>
    );
};

export default DeviceItem;