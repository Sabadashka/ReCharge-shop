import React, { useState } from 'react';
import { Modal, Form, Row, Col, Alert } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import {createDiscount} from "../../../http/deviceAPI";

const CreateDiscount = ({ show, onHide }) => {
    const [deviceId, setDeviceId] = useState('');
    const [name, setName] = useState('');
    const [percentage, setPercentage] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const resetForm = () => {
        setDeviceId('');
        setName('');
        setPercentage('');
        setStartDate('');
        setEndDate('');
        setError('');
        setSuccess('');
    };

    const handleClose = () => {
        resetForm();
        onHide();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Валідація: потрібен лише deviceId та percentage
        if (!deviceId || !percentage) {
            setError('Будь ласка, введіть ID товару та відсоток знижки.');
            setLoading(false);
            return;
        }

        const parsedPercentage = parseInt(percentage);
        if (parsedPercentage < 1 || parsedPercentage > 100) {
            setError('Відсоток знижки має бути в діапазоні від 1 до 100.');
            setLoading(false);
            return;
        }

        const discountData = {
            deviceId: parseInt(deviceId),
            name: name || null,
            percentage: parsedPercentage,
            startDate: startDate ? new Date(startDate).toISOString() : new Date().toISOString(),
            endDate: endDate ? new Date(endDate).toISOString() : null,
        };

        try {
            const response = await createDiscount(discountData);

            setSuccess(`Знижку (${response.discount.percentage}%) успішно створено/оновлено для товару: ${response.device}`);
            setDeviceId('');
            setName('');
            setPercentage('');
            setStartDate('');
            setEndDate('');

        } catch (err) {
            console.error("API Error creating discount:", err.response || err);
            const message = err.response?.data?.message || 'Не вдалося створити знижку. Перевірте ID товару та права доступу.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            size="lg"
            centered
            dialogClassName="rounded-3"
            contentClassName="border-0"
        >
            <Modal.Header closeButton>
                <Modal.Title id="contained-modal-title-vcenter">
                    Додавання знижки на товар
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4 bg-light">
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-4">
                        <Form.Label className="fw-bold text-dark">
                            ID Товару <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                            type="number"
                            value={deviceId}
                            onChange={(e) => setDeviceId(e.target.value)}
                            placeholder="Введіть ID товару"
                            required
                            min="1"
                            style={{ borderRadius: '10px', padding: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                        />
                        <Form.Text className="text-muted">
                            Знижка буде прив'язана до цього ID.
                        </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label className="fw-bold text-dark">Назва / Опис (опційно)</Form.Label>
                        <Form.Control
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Наприклад: 'Святкова акція'"
                            style={{ borderRadius: '10px', padding: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                        />
                    </Form.Group>

                    <Row className="mb-3">
                        <Col md={12}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark">Відсоток Знижки (%) <span className="text-danger">*</span></Form.Label>
                                <Form.Control
                                    type="number"
                                    value={percentage}
                                    onChange={(e) => setPercentage(e.target.value)}
                                    placeholder="Введіть відсоток (1-100)"
                                    min="1"
                                    max="100"
                                    required
                                    style={{ borderRadius: '10px', padding: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                                />
                                <Form.Text className="text-danger fw-semibold mt-2">
                                    * Це обов'язкове поле.
                                </Form.Text>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row className="mb-4">
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark">Дата Початку <span className="text-danger">*</span></Form.Label>
                                <Form.Control
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    required
                                    style={{ borderRadius: '10px', padding: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-bold text-dark">Дата Закінчення (опційно)</Form.Label>
                                <Form.Control
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    style={{ borderRadius: '10px', padding: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    {error && <Alert variant="danger">{error}</Alert>}
                    {success && <Alert variant="success">{success}</Alert>}
                </Form>
            </Modal.Body>
            <Modal.Footer className="border-top-0">
                <Button variant="outline-secondary" onClick={handleClose} disabled={loading}>
                    Закрити
                </Button>
                <Button
                    variant="success"
                    onClick={handleSubmit}
                    disabled={loading || !deviceId || !percentage || percentage < 1}
                    className="fw-bold shadow-sm"
                >
                    {loading ? 'Створення...' : 'Створити Знижку'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default CreateDiscount;
