import React, {useEffect, useState} from "react";
import {Button, Card, Row} from "react-bootstrap";
import { FaStar, FaRegStar } from "react-icons/fa";
import Col from "react-bootstrap/Col";
import {getUserInfo} from "../http/userAPI";
import {getReviewsByDeviceId} from "../http/ratingAPI";
import {DEVICE_RATING_ROUTE, DEVICE_ROUTE} from "../utils/consts";
import {useNavigate} from "react-router-dom";

const ReviewsComponent = ({ deviceId }) => {
    const [reviews, setReviews] = useState([]); // Стан для зберігання відгуків
    const [reviewsCount, setReviewsCount] = useState([]); // Стан для зберігання відгуків
    const [usersInfo, setUsersInfo] = useState([]); // Стан для зберігання інформації про користувачів

    const navigate = useNavigate();

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(3);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const reviewData = await getReviewsByDeviceId(deviceId, page, limit);

                setReviews(reviewData.ratings);
                setReviewsCount(reviewData.reviewsCount);

                const userIds = reviewData.ratings.map(review => review.userId);
                await getUsersInfo(userIds);
            }catch (error) {
                console.error('Помилка при завантаженні даних про товар і відгуки:', error);
            }
        }
        fetchReviews();
    }, [deviceId, page, limit]);


    const getUsersInfo = async (userIds) => {
        try {
            if (!userIds.length) return;
            const userIdsStr = userIds.join(",");
            const users = await getUserInfo(userIdsStr);
            setUsersInfo(users);
        } catch (error) {
            console.error("Не вдалося отримати дані користувачів:", error);
        }
    };

    const handleShowRating = () => {
        navigate(DEVICE_ROUTE + '/' + deviceId + DEVICE_RATING_ROUTE);
    };

    const [sortByDate, setSortByDate] = useState(true);

    const sortedReviews = reviews.sort((a, b) => {
        if (sortByDate === null) return 0;
        return sortByDate
            ? new Date(b.createdAt) - new Date(a.createdAt)
            : new Date(a.createdAt) - new Date(b.createdAt);
    });

    return (
        <Row className="mt-2">
            <div className="d-flex flex-column mb-3">
                <h4 style={{ color: "#333", fontWeight: "bold", fontSize: "1.5rem", margin: 0 }}>
                    Відгуки
                </h4>
            </div>

            <Col md={6}>
                {sortedReviews.length > 0 ? (
                    <div className="mb-4 d-flex flex-column gap-2 align-items-center">
                        {sortedReviews.map((review, index) => {
                            const user_info = usersInfo.find(u => u.id === review.userId);
                            const reviewDate = new Date(review.createdAt); // Перетворення дати з createdAt
                            const formattedDate = reviewDate.toLocaleDateString('uk-UA'); // Форматована дата

                            return (
                                <Card
                                    key={index}
                                    className="p-3 shadow-sm"
                                    style={{
                                        width: '100%',
                                        maxWidth: 'auto',
                                        minWidth: 'auto',
                                        backgroundColor: 'transparent',
                                        marginBottom: '5px',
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

                        {reviews.length < reviewsCount && (
                            <div className="d-flex">
                                <Button
                                    style={{
                                        color: "#666",
                                        backgroundColor: "#f1f1f1",
                                        fontSize: "1rem",
                                        borderRadius: "5px",
                                        border: "1px solid #ccc",
                                        transition: "background 0.3s ease, color 0.3s ease"
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.backgroundColor = "#e0e0e0";
                                        e.target.style.color = "#444";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.backgroundColor = "#f1f1f1";
                                        e.target.style.color = "#666";
                                    }}
                                    onClick={handleShowRating}
                                >
                                    Переглянути всі відгуки
                                </Button>
                            </div>
                        )}
                    </div>
                ) : (
                    <p style={{ fontSize: '1rem', color: '#777' }}>Відгуки поки відсутні.</p>
                )}
            </Col>
        </Row>
    );
};

export default ReviewsComponent;
