import React, {useContext, useEffect, useState} from "react";
import { Card, Col, Row, Button, Image, Badge } from "react-bootstrap";
import { FaStar, FaShoppingCart, FaHeart } from "react-icons/fa";
import { HiCheck } from "react-icons/hi";
import { SlArrowLeft, SlArrowRight } from "react-icons/sl";
import npLogo from "../../assets/np-logomark.png";
import AddToWishlist from "../modals/AddToWishlist";
import CreateOrder from "../modals/CreateOrder";
import {
    addDeviceToWishlist,
    getAllWishlistItems,
    getAllWishlists,
    removeDeviceFromWishlists
} from "../../http/wishlistAPI";
import {fetchOneDevice} from "../../http/deviceAPI";
import {addToBasket} from "../../http/basketAPI";
import {Context} from "../../index";
import {getReviewsByDeviceId} from "../../http/ratingAPI";
import {observer} from "mobx-react-lite";
import {toast, ToastContainer} from "react-toastify";
import {FaScaleBalanced} from "react-icons/fa6";
import {addToCompareDevice} from "../../http/compareDeviceAPI";

const DevicePageItemComponent = observer(({deviceId}) => {
    const { user } = useContext(Context);
    const [deviceData, setDeviceData] = useState({ info: [], images: [] });
    const [showModal, setShowModal] = useState(false);
    const [showAddWishlistModal, setShowAddWishlistModal] = useState(false);

    const [activeImage, setActiveImage] = useState("");
    const [currentIndex, setCurrentIndex] = useState(0);

    const [isInWishlist, setIsInWishlist] = useState(false);
    const [wishlistItems, setWishlistItems] = useState([]);

    const [reviewsCount, setReviewsCount] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const deviceData = await fetchOneDevice(deviceId);
                const reviewData = await getReviewsByDeviceId(deviceId);

                setReviewsCount(reviewData.reviewsCount);
                setDeviceData(deviceData);
                if (deviceData.images && deviceData.images.length > 0) {
                    setActiveImage(`${process.env.REACT_APP_API_URL}/${deviceData.images[0]}`);
                }
            } catch (error) {
                console.error('Помилка при завантаженні даних про товар і відгуки:', error);
            }
        };

        fetchData();
        fetchWishlistItems();
    }, [deviceId, user.isAuth]);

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

                const itemInWishlist = allItems.some(wishlist => {
                    return wishlist.devices && wishlist.devices.some(deviceItem => {
                        const deviceIdString = String(deviceId);
                        const deviceItemIdString = String(deviceItem.device.id);
                        return deviceItemIdString === deviceIdString;
                    });
                });

                setIsInWishlist(itemInWishlist);
            } catch (error) {
                console.error("Помилка отримання улюблених товарів:", error);
            }
        }
    };

    const handleAddToBasket = async () => {
        if (!user.isAuth) {
            toast.error("Будь ласка, увійдіть в систему для додавання товару до кошика.");
            return;
        }

        try {
            await addToBasket(user.user.id, deviceData.id);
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
        e.stopPropagation();
        setShowModal(true);
    };

    const handleAddToWishlist = async (wishlistId, deviceId) => {
        try {
            await addDeviceToWishlist(wishlistId, deviceId);
            await fetchWishlistItems()
            setShowAddWishlistModal(false);
            toast.success("Товар додано до списку бажань")
        } catch (err) {
            console.error("Сталася помилка при додаванні товару до списку бажань", err);
        }
    };

    const handleRemoveFromWishlist = async (wishlistIds, deviceId) => {
        try {
            await removeDeviceFromWishlists(wishlistIds, deviceId);
            await fetchWishlistItems()
            toast.error("Товар видалено зі списку бажань")
        } catch (err) {
            console.error("Сталася помилка при видаленні товару зі списку бажаних", err);
        }
    };

    const handlePrevImage = () => {
        if (deviceData.images.length > 0) {
            setCurrentIndex((prevIndex) => (prevIndex === 0 ? deviceData.images.length - 1 : prevIndex - 1));
            setActiveImage(`${process.env.REACT_APP_API_URL}/${deviceData.images[currentIndex === 0 ? deviceData.images.length - 1 : currentIndex - 1]}`);
        }
    };

    const handleNextImage = () => {
        if (deviceData.images.length > 0) {
            setCurrentIndex((prevIndex) => (prevIndex === deviceData.images.length - 1 ? 0 : prevIndex + 1));
            setActiveImage(`${process.env.REACT_APP_API_URL}/${deviceData.images[currentIndex === deviceData.images.length - 1 ? 0 : currentIndex + 1]}`);
        }
    };

    const handleCloseAddWishlistModal = () => setShowAddWishlistModal(false);

    const handleAddToCompare = async (deviceId) => {
        try {
            await addToCompareDevice(user.user.id, deviceId);
            toast.success("Пристрій додано до до порівняння");
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Помилка при додаванні до порівняння');
        }
    };

    // Функція для форматування дати
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('uk-UA', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    return (
        <div>
            <Row>
                <Col md={6}>
                    <Card className="border-0 text-center position-relative" style={{ userSelect: "none" }}>
                        <SlArrowLeft
                            className="position-absolute top-50 start-0 translate-middle-y text-dark cursor-pointer"
                            size={34}
                            onClick={handlePrevImage}
                            onMouseDown={(e) => e.preventDefault()}
                            style={{ left: "10px", zIndex: 10, cursor: "pointer" }}
                        />

                        <Card.Img
                            height={650}
                            src={activeImage}
                            alt={deviceData.name}
                            style={{ objectFit: "contain" }}
                        />

                        <SlArrowRight
                            className="position-absolute top-50 end-0 translate-middle-y text-dark cursor-pointer"
                            size={34}
                            onClick={handleNextImage}
                            onMouseDown={(e) => e.preventDefault()}
                            style={{ right: "10px", zIndex: 10, cursor: "pointer" }}
                        />

                        <div className="d-flex align-items-start mt-1">
                            {deviceData.images.map((img, index) => (
                                <Image
                                    key={index}
                                    src={`${process.env.REACT_APP_API_URL}/${img}`}
                                    alt={`Фото ${index + 1}`}
                                    onClick={() => {
                                        setActiveImage(`${process.env.REACT_APP_API_URL}/${img}`);
                                        setCurrentIndex(index);
                                    }}
                                    className="rounded shadow-sm border m-1"
                                    style={{
                                        width: "80px",
                                        height: "80px",
                                        cursor: "pointer",
                                        objectFit: "contain",
                                        border: currentIndex === index ? "2px solid #007bff" : "2px solid transparent"
                                    }}
                                />
                            ))}
                        </div>
                    </Card>
                    <Row className="mt-3">
                        <Col>
                            <h4 className="mb-2" style={{ color: '#333', fontWeight: 'bold' }}>Характеристики {deviceData.name}</h4>
                            <table className={'mb-3'}>
                                <tbody>
                                {deviceData.info.map((desc, index) => (
                                    <tr key={index}>
                                        <td style={{ padding: '5px', fontWeight: '500', color: '#333' }}>{desc.title}</td>
                                        <td style={{ padding: '5px', color: '#777' }}>{desc.description}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </Col>
                    </Row>
                </Col>
                <Col md={6}>
                    <h2 className='fw-bold'>{deviceData.brand?.name} {deviceData.name}</h2>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <h5 style={{ marginBottom: '0', marginRight: '8px' }}>
                            {deviceData.availability ? (
                                <span
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: 'transparent',
                                        color: '#28a745',
                                        padding: '0 4px',
                                        fontWeight: 'bold',
                                        height: '24px',
                                        fontSize: '16px',
                                        backgroundColor: '#e6ffe6',
                                        borderRadius: '5px'
                                    }}
                                >
                                    <HiCheck size={20} style={{ color: '#28a745'}} />
                                    В наявності
                                </span>
                            ) : (
                                <span style={{ color: '#dc3545', fontWeight: 'bold', fontSize: '16px' }}>
                                    Товар відсутній у наявності
                                </span>
                            )}
                        </h5>
                    </div>

                    <div className="d-flex align-items-center mt-2">
                        <h5 className="mb-0 mr-2">{deviceData.rating}/5</h5>
                        <FaStar size={24} color="#ffd700" style={{ marginLeft:'3px'}} />
                        <h5 className="mb-0 ml-2" style={{ color: '#888', fontSize:"0.8rem", marginLeft:'7px' }}>(відгуків: {reviewsCount})</h5>
                    </div>

                    <Card className="mt-3 border-1 rounded shadow-sm p-3">
                        <div className="d-flex align-items-end justify-content-between mb-2">
                            <div>
                                <h3 className="alert-dark fw-bold" style={{fontSize:'3rem', margin: 0}}>
                                    {deviceData.finalPrice ? deviceData.finalPrice : deviceData.price} ₴
                                </h3>
                                {deviceData.finalPrice && deviceData.price !== deviceData.finalPrice && (
                                    <span style={{ color: '#999', textDecoration: 'line-through', fontSize: '1.2rem' }}>
                                        {deviceData.price} ₴
                                    </span>
                                )}
                            </div>
                            {deviceData.activeDiscount && (
                                <Badge bg="danger" style={{ fontSize: '1rem', padding: '8px 12px' }}>
                                    -{deviceData.activeDiscount.percentage}%
                                </Badge>
                            )}
                        </div>

                        {deviceData.activeDiscount && (
                            <div className="mt-2 p-2" style={{ backgroundColor: '#fff3cd', borderRadius: '5px', borderLeft: '4px solid #ffc107' }}>
                                <h6 className="mb-1" style={{ color: '#856404', fontWeight: 'bold' }}>
                                    🎉 {deviceData.activeDiscount.name}
                                </h6>
                                <small style={{ color: '#856404' }}>
                                    Дійсна до {formatDate(deviceData.activeDiscount.endDate || deviceData.activeDiscount.startDate)}
                                </small>
                            </div>
                        )}

                        <div className="d-flex gap-2 mt-3">
                            <Button
                                variant="success"
                                className="d-flex align-items-center"
                                style={{ fontSize: "20px", padding: "6px 12px" }}
                                onClick={handleBuyClick}
                            >
                                Купити
                            </Button>
                            <Button
                                variant="outline-secondary"
                                style={{ fontSize: "20px", padding: "6px 12px" }}
                                onClick={handleAddToBasket}
                            >
                                <FaShoppingCart size={28} style={{marginRight: '12px'}}/>
                                Додати у кошик
                            </Button>

                            <Button
                                variant="outline-secondary"
                                style={{padding: "6px 12px"}}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowAddWishlistModal(true);
                                }}
                            >
                                <FaHeart size={28} color={isInWishlist ? "red" : "#878787"}  />
                            </Button>

                            <Button
                                variant="outline-secondary"
                                style={{padding: "6px 12px"}}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToCompare(deviceData.id);
                                }}
                            >
                                <FaScaleBalanced size={28}/>
                            </Button>
                        </div>
                    </Card>

                    <Card className="mt-3 border-1 rounded shadow-sm p-3">
                        <h5 className="mb-2">Доставка:</h5>
                        <div className="d-flex align-items-center mb-1">
                            <img src={npLogo} alt="Нова Пошта" className="me-2" style={{ width: '30px', height: 'auto' }} />
                            <span>Нова Пошта</span>
                        </div>
                        <div className="d-flex align-items-start mb-1">
                            <i className="bi bi-truck me-2" style={{ fontSize: '1.2rem', color: 'black' }}></i>
                            <span>Кур'єром</span>
                        </div>
                        <div className="d-flex align-items-start mb-1">
                            <i className="bi bi-shop me-2 mb-3" style={{ fontSize: '1.2rem', color: 'black' }}></i>
                            <span>Самовивіз з відділення</span>
                        </div>

                        <hr />

                        <h5 className="mb-2">Оплата:</h5>
                        <div className="d-flex align-items-start mb-1">
                            <i className="bi bi-credit-card me-2" style={{ fontSize: '1.2rem', color: 'black' }}></i>
                            <span>Карткою</span>
                        </div>
                        <div className="d-flex align-items-start mb-1">
                            <i className="bi bi-cash-stack me-2" style={{ fontSize: '1.2rem', color: 'black' }}></i>
                            <span>Готівкою</span>
                        </div>
                        <div className="d-flex align-items-center mb-1">
                            <i className="bi bi-wallet2 me-2" style={{ fontSize: '1.2rem', color: 'black' }}></i>
                            <span>Google / Apple Pay</span>
                        </div>

                        <hr />

                        <h5 className="mb-1">Гарантія:</h5>
                        <div className="d-flex align-items-center">
                            <i className="bi bi-wallet2 me-2" style={{ fontSize: '1.2rem', color: 'black' }}></i>
                            <span>12 місяців з моменту покупки</span>
                        </div>
                    </Card>
                </Col>
            </Row>

            <ToastContainer
                position="bottom-left"
                autoClose={3000}
                closeButton={false}
                hideProgressBar={true}
            />

            {showAddWishlistModal && (
                <AddToWishlist
                    show={showAddWishlistModal}
                    onHide={handleCloseAddWishlistModal}
                    wishlists={user.userWishlists}
                    wishlistItems={wishlistItems}
                    device={deviceData}
                    onAddToWishlist={handleAddToWishlist}
                    onRemoveFromWishlist={handleRemoveFromWishlist}
                    isUserAuth={user.isAuth}
                />
            )}

            {showModal && (
                <CreateOrder
                    show={showModal}
                    onHide={() => setShowModal(false)}
                    devices={[{ device: deviceData }]}
                />
            )}
        </div>
    )
});

export default DevicePageItemComponent;