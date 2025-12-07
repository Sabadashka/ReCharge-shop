import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { FaStar, FaRegStar } from 'react-icons/fa';
import { getReviewByOrderItemId } from "../../http/ratingAPI";

const ShowReview = ({ show, handleClose, itemId, deviceId }) => {
    const [review, setReview] = useState(null);

    useEffect(() => {
        if (itemId && show) {
            const fetchReview = async () => {
                try {
                    const data = await getReviewByOrderItemId(itemId);
                    setReview(data);
                } catch (error) {
                    console.error("Error fetching review:", error);
                }
            };

            fetchReview();
        }
    }, [itemId, show]);


    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton>
                <Modal.Title>Ваш відгук</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {deviceId && (
                    <div className="d-flex mb-3">
                        {deviceId.images && (
                            <img
                                src={`${process.env.REACT_APP_API_URL}/${deviceId.images[0]}`}
                                alt={deviceId.name}
                                style={{
                                    width: "50px",
                                    height: "50px",
                                    marginRight: "15px",
                                    objectFit: "contain",
                                    borderRadius: "5px"
                                }}
                            />
                        )}
                        <div>
                            <h5 className="fw-bold" style={{ fontSize: '20px' }}>{deviceId.name}</h5>
                            <h5>{deviceId.price} ₴</h5>
                        </div>
                    </div>
                )}

                {review ? (
                    <div>
                        <h5>Ваша оцінка:</h5>
                        <div className="d-flex mb-3">
                            {[...Array(5)].map((_, index) => (
                                <div key={index} style={{ cursor: 'pointer' }}>
                                    {index < Number(review.rate) ? (
                                        <FaStar size={24} color="#ffd700" />
                                    ) : (
                                        <FaRegStar size={24} color="#ffd700" />
                                    )}
                                </div>
                            ))}
                        </div>

                        <Form.Group controlId="reviewText">
                            <Form.Label>Ваш відгук</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={4}
                                value={review.text}
                                readOnly
                            />
                        </Form.Group>
                    </div>
                ) : (
                    <p>Відгук не знайдено</p>
                )}
            </Modal.Body>

            <Modal.Footer style={{ display: "flex", justifyContent: "center", width: "100%" }}>
                <div style={{ display: "flex", width: "100%", justifyContent: "space-between" }}>
                    <Button
                        variant="secondary"
                        onClick={handleClose}
                        style={{ flex: 1, marginRight: "5px" }}
                    >
                        Закрити
                    </Button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default ShowReview;
