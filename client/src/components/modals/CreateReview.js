import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { FaStar, FaRegStar } from 'react-icons/fa';

const CreateReview = ({ show, handleClose, handleSubmit, itemId, deviceId }) => {
    const [review, setReview] = useState('');
    const [rating, setRating] = useState(0);

    const handleReviewChange = (e) => {
        setReview(e.target.value);
    };

    const handleRatingChange = (index) => {
        setRating(index + 1);
    };

    const onSubmit = () => {
        handleSubmit(itemId, rating, review);
        setReview('');
        setRating(0);
        handleClose();
    };

    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton>
                <Modal.Title>Напишіть відгук</Modal.Title>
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

                <div className="d-flex mb-3">
                    {[...Array(5)].map((_, index) => (
                        <div
                            key={index}
                            onClick={() => handleRatingChange(index)}
                            style={{ cursor: 'pointer' }}
                        >
                            {index < rating ? (
                                <FaStar size={24} color="#ffd700" />
                            ) : (
                                <FaRegStar size={24} color="#ffd700" />
                            )}
                        </div>
                    ))}
                </div>

                <Form>
                    <Form.Group controlId="reviewText">
                        <Form.Label>Ваш відгук</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            value={review}
                            onChange={handleReviewChange}
                            placeholder="Напишіть відгук..."
                        />
                    </Form.Group>
                </Form>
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
                    <Button
                        variant="success"
                        onClick={onSubmit}
                        style={{ flex: 1, marginLeft: "5px" }}
                    >
                        Надіслати відгук
                    </Button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default CreateReview;
