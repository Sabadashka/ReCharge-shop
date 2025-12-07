import React, {useContext, useEffect, useState} from 'react';
import {observer} from "mobx-react-lite";
import {useNavigate, useParams} from "react-router-dom";
import {fetchOneDevice} from "../http/deviceAPI";
import {getReviewsByDeviceId} from "../http/ratingAPI";
import {getUserInfo} from "../http/userAPI";
import {Context} from "../index";
import {Button, Card, Container, Dropdown, ProgressBar, Row} from "react-bootstrap";
import Col from "react-bootstrap/Col";
import {FaHeart, FaRegStar, FaShoppingCart, FaStar} from "react-icons/fa";
import CreateOrder from "../components/modals/CreateOrder";
import {addToBasket} from "../http/basketAPI";
import {HiCheck} from "react-icons/hi";
import {DEVICE_RATING_ROUTE, DEVICE_ROUTE, SHOP_ROUTE} from "../utils/consts";
import {
    addDeviceToWishlist,
    getAllWishlistItems,
    getAllWishlists,
    removeDeviceFromWishlists
} from "../http/wishlistAPI";
import AddToWishlist from "../components/modals/AddToWishlist";
import ProgressBarLoadingPageComponent from "../components/ProgressBarLoadingPageComponent";
import {toast, ToastContainer} from "react-toastify";
import PaginationComponent from "../components/PaginationComponent";

const DeviceRatingPage = observer(() => {
    const { user } = useContext(Context);
    const { id } = useParams();

    const [device, setDevice] = useState({ info: [], images: [] });

    const [reviews, setReviews] = useState([]);
    const [reviewsCount, setReviewsCount] = useState([]);
    const [usersInfo, setUsersInfo] = useState([]);

    const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
    const [selectedDevice, setSelectedDevice] = useState(null);

    const [ratingsCount, setRatingsCount] = useState([0, 0, 0, 0, 0]);

    const [isInWishlist, setIsInWishlist] = useState(false);
    const [wishlistItems, setWishlistItems] = useState([]);

    const [showAddWishlistModal, setShowAddWishlistModal] = useState(false);

    const [isLoading, setIsLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        setIsLoading(true);
        const fetchData = async () => {
            try {
                const deviceData = await fetchOneDevice(id);
                setDevice(deviceData);

                const reviewData = await getReviewsByDeviceId(id);
                setReviews(reviewData.ratings);
                setReviewsCount(reviewData.reviewsCount);

                const newRatingsCount = [0, 0, 0, 0, 0];
                reviewData.ratings.forEach(({ rate }) => {
                    if (rate >= 1 && rate <= 5) {
                        newRatingsCount[5 - rate] += 1;
                    }
                });
                setRatingsCount([...newRatingsCount]);

                const userIds = reviewData.ratings.map(review => review.userId);

                console.log("reviewData",reviewData);

                await getUsersInfo(userIds);
            } catch (error) {
                console.error('Помилка при завантаженні даних про товар і відгуки:', error);
                setIsLoading(false);
            } finally {
                setIsLoading(false);
            }
        };
        fetchWishlistItems();
        fetchData();
    }, [id, user.isAuth, user.user.id]);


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
                        const deviceIdString = String(id);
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

    const getUsersInfo = async (userIds) => {
        console.log(userIds);
        try {
            if (!userIds.length) return;
            const userIdsStr = userIds.join(",");
            const users = await getUserInfo(userIdsStr);
            setUsersInfo(users);

        } catch (error) {
            console.error("Не вдалося отримати дані користувачів:", error);
        }
    };

    const handleAddToBasketByDeviceId = async (deviceId) => {
        if (!user.isAuth) {
            alert("Будь ласка, увійдіть в систему для додавання товару до кошика.");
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
        e.stopPropagation();
        setSelectedDevice(device);
        setShowCreateOrderModal(true);
    };

    const handleCloseCreateOrderModal = () => setShowCreateOrderModal(false);

    const handleToDevice = () => {
        navigate(DEVICE_ROUTE + '/' + device.id );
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

    const handleCloseAddWishlistModal = () => setShowAddWishlistModal(false);

    const [starFilter, setStarFilter] = useState(null);
    const [sortByDate, setSortByDate] = useState(true);

    const handleStarFilterChange = (starCount) => {
        setStarFilter(starCount);
    };

    const handleSortChange = (isNewest) => {
        setSortByDate(isNewest);

        const sortedReviews = [...reviews];

        sortedReviews.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);

            return isNewest ? dateB - dateA : dateA - dateB;
        });

        setReviews(sortedReviews);
    };

    const filteredReviews = reviews.filter((review) => {
        return starFilter ? review.rate === starFilter : true;
    });

    const sortedFilteredReviews = filteredReviews.sort((a, b) => {
        return sortByDate === null
            ? 0
            : sortByDate
                ? new Date(b.createdAt) - new Date(a.createdAt)
                : new Date(a.createdAt) - new Date(b.createdAt);
    });

    return (
        <Container className="mt-4" style={{ maxWidth: '1500px' }}>
            {isLoading ? (
                <div className="loading-screen">
                    <ProgressBarLoadingPageComponent isLoading={isLoading} />
                </div>
            ) : (
                <>
                    <h2 className='fw-bold'>Відгуки покупців про {device.name}</h2>
                    <Row>
                        <Col md={8}>
                            <Card className="p-3 mt-2 mb-4 shadow-sm" style={{ maxWidth: "550px" }}>
                                <Row>
                                    <Col md={4} className="align-content-center">
                                        <h3 className="fw-bold mb-2">
                                            <span className='me-1' style={{fontSize: '3rem', fontWeight: 'bold' }}>{device.rating}</span>
                                            <span className='me-1' style={{fontWeight: 'bold' }}>/ 5</span>
                                        </h3>
                                        <div className="d-flex align-items-center mb-2">
                                            {[...Array(5)].map((_, index) => (
                                                <span key={index}>
                                                    {index < Math.round(device.rating - 0.1) ? (
                                                        <FaStar size={24} color='ffc107' />
                                                    ) : (
                                                        <FaRegStar size={24} color='ffc107' />
                                                    )}
                                                </span>
                                            ))}
                                        </div>

                                        <p className="text-muted mb-1">{reviewsCount} оцінок</p>
                                    </Col>

                                    <Col md={1} className="border-start" />

                                    <Col md={7} className="align-content-center">
                                        {ratingsCount.map((count, index) => (
                                            <div key={index} className="d-flex align-items-center">
                                                <span className='me-1' style={{fontWeight: 'bold' }}>{5 - index}</span>
                                                <span style={{ color: '#ffc107', fontWeight: 'bold' }}>★</span>
                                                <ProgressBar
                                                    now={(count / reviewsCount) * 100 || 0}
                                                    variant='warning'
                                                    className="flex-grow-1 ms-2 me-1"
                                                    style={{ height: "10px" }}
                                                />
                                                <span className="me-2">{count}</span>
                                            </div>
                                        ))}
                                    </Col>
                                </Row>
                            </Card>

                            <div className="d-flex mb-4 justify-content-between">
                                <div className="me-3">
                                    <Dropdown>
                                        <Dropdown.Toggle
                                            variant="outline-primary"
                                            className="shadow-sm border-2 px-3 py-2"
                                            style={{ fontSize: '1rem',
                                                    fontWeight: '500',
                                                    backgroundColor: '#f8f9fa',
                                                    borderColor: '#ccc',
                                                    color: '#333'}}
                                        >
                                            {starFilter ? `${starFilter} ★` : 'Фільтрація за оцінкою'}
                                        </Dropdown.Toggle>
                                        <Dropdown.Menu
                                            className="shadow-lg rounded-lg p-2"
                                            style={{ minWidth: '200px', backgroundColor: '#f8f9fa', borderColor: '#ccc', }}
                                        >
                                            <Dropdown.Item
                                                active={starFilter === null}
                                                onClick={() => handleStarFilterChange(null)}
                                                className="d-flex justify-content-between align-items-center"
                                                style={{ fontSize: '0.9rem', fontWeight: '400' }}
                                            >
                                                Показати усі відгуки
                                            </Dropdown.Item>
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Dropdown.Item
                                                    key={star}
                                                    active={star === starFilter}
                                                    onClick={() => handleStarFilterChange(star)}
                                                    className="d-flex justify-content-between align-items-center"
                                                    style={{ fontSize: '0.9rem', fontWeight: '400' }}
                                                >
                                                    {star} ★
                                                </Dropdown.Item>
                                            ))}
                                        </Dropdown.Menu>
                                    </Dropdown>
                                </div>

                                <div className="ms-auto">
                                    <Dropdown>
                                        <Dropdown.Toggle
                                            variant="outline-primary"
                                            className="shadow-sm border-2 px-3 py-2"
                                            style={{ fontSize: '1rem',
                                                fontWeight: '500',
                                                backgroundColor: '#f8f9fa',
                                                borderColor: '#ccc',
                                                color: '#333'}}
                                        >
                                            {sortByDate === null
                                                ? 'Сортувати за датою'
                                                : sortByDate
                                                    ? 'Від найновіших до найстаріших'
                                                    : 'Від найстаріших до найновіших'}
                                        </Dropdown.Toggle>
                                        <Dropdown.Menu
                                            className="shadow-lg rounded-lg p-2"
                                            style={{ minWidth: '200px', backgroundColor: '#f8f9fa', borderColor: '#ccc', }}
                                        >
                                            <Dropdown.Item
                                                onClick={() => handleSortChange(true)}
                                                style={{ fontSize: '0.9rem', fontWeight: '400' }}
                                            >
                                                Від найновіших до найстаріших
                                            </Dropdown.Item>
                                            <Dropdown.Item
                                                onClick={() => handleSortChange(false)}
                                                style={{ fontSize: '0.9rem', fontWeight: '400' }}
                                            >
                                                Від найстаріших до найновіших
                                            </Dropdown.Item>
                                        </Dropdown.Menu>
                                    </Dropdown>
                                </div>
                            </div>

                            {sortedFilteredReviews.length > 0 ? (
                                <div className="mb-4 d-flex flex-column gap-2">
                                    {sortedFilteredReviews.map((review, index) => {
                                        const user_info = usersInfo.find(u => u.id === review.userId);
                                        const reviewDate = new Date(review.createdAt);
                                        const formattedDate = reviewDate.toLocaleDateString('uk-UA');

                                        return (
                                            <Card
                                                key={index}
                                                className="p-3 shadow-sm"
                                                style={{
                                                    width: '100%',
                                                    maxWidth: 'auto',
                                                    minWidth: 'auto',
                                                    backgroundColor: 'transparent',
                                                    marginBottom: '10px',
                                                    position: 'relative',
                                                }}
                                            >
                                                <div className="position-absolute top-0 end-0 me-1 p-2" style={{ fontSize: '0.85rem', color: '#888' }}>
                                                    {formattedDate}
                                                </div>

                                                <div className="mb-1">
                                                    <strong style={{ fontSize: '1.1rem', color: '#333' }}>
                                                        {user_info ? (user_info.firstName ? `${user_info.firstName} ${user_info.lastName || ''}` : user_info.email) : "Анонімний користувач"}
                                                    </strong>
                                                </div>

                                                <div className="d-flex align-items-center mb-3">
                                                    <div className="d-flex">
                                                        {[...Array(5)].map((_, index) => (
                                                            <div key={index}>
                                                                {index < Number(review.rate) ? (
                                                                    <FaStar size={19} color="#ffc107" />
                                                                ) : (
                                                                    <FaRegStar size={19} color="#ffc107" />
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <p style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.4' }}>{review.text}</p>
                                            </Card>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p style={{ fontSize: '1rem', color: '#777' }}>Відгуки поки відсутні.</p>
                            )}
                        </Col>

                        <Col md={4} className="d-flex flex-column">
                            <Card className="p-3 mt-2 shadow-sm">
                                <div
                                    key={device.id}
                                    className="d-flex mb-1 align-items-center p-2 rounded"
                                    style={{ cursor: "pointer", backgroundColor: "transparent" }}
                                    onClick={handleToDevice}
                                >
                                    <img
                                        src={`${process.env.REACT_APP_API_URL}/${Array.isArray(device.images) ? device.images[0] : device.images}`}
                                        alt={device.name}
                                        className="me-3 rounded"
                                        style={{ width: "70px", height: "70px", objectFit: "contain" }}
                                    />
                                    <h5 className="fw-bold m-0" style={{ fontSize: '20px' }}>{device.name}</h5>
                                </div>


                                <div className = 'mt-1' style={{ display: 'flex', alignItems: 'center' }}>
                                    <h5 style={{ marginBottom: '0', marginRight: '8px' }}>
                                        {device.availability ? (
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
                                            <HiCheck
                                                size={20}
                                                style={{ color: '#28a745'}}
                                            />
                                            В наявності
                                        </span>
                                        ) : (
                                            <span style={{ color: '#dc3545', fontWeight: 'bold', fontSize: '16px' }}>
                                            Товар відсутній у наявності
                                        </span>
                                        )}
                                    </h5>
                                </div>

                                <div className="d-flex justify-content-between align-items-center mt-1 mb-2">
                                    <h3 className="alert-dark fw-bold m-0" style={{ fontSize: '2rem' }}>
                                        {device.price} ₴
                                    </h3>

                                    <Button
                                        variant="outline-secondary"
                                        className="d-flex align-items-center justify-content-center"
                                        style={{ padding: "6px 12px" }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowAddWishlistModal(true);
                                        }}
                                    >
                                        <FaHeart size={28} color={isInWishlist ? "red" : "#ccc"}  />
                                    </Button>
                                </div>


                                <div className="d-flex mb-2 flex-column text-center">
                                    <Button
                                        className="fw-bold"
                                        variant="success"
                                        style={{ fontSize: "16px", padding: "6px 12px" }}
                                        onClick={handleBuyClick}
                                    >
                                        Купити
                                    </Button>
                                </div>

                                <div className="d-flex flex-column text-center">
                                    <Button
                                        className="fw-bold"
                                        variant="outline-secondary"
                                        style={{ fontSize: "16px", padding: "6px 12px" }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleAddToBasketByDeviceId(device.id);
                                        }}
                                    >
                                        <FaShoppingCart size={20} style={{marginRight: '6px'}}/>
                                        Додати у кошик
                                    </Button>
                                </div>
                            </Card>
                        </Col>

                    </Row>
                </>

            )}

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
        </Container>
    );
});

export default DeviceRatingPage;