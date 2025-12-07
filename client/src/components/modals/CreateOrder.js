import React, { useContext, useEffect, useState } from 'react';
import { Modal, Button, Form, Spinner } from 'react-bootstrap';
import { observer } from 'mobx-react-lite';
import { Context } from "../../index";
import { fetchCitiesByNovaPost, fetchWarehousesByNovaPost } from "../../http/deliveryAPI";
import { regions } from "../../data/regions";
import Select from 'react-select';
import npLogo from '../../assets/np-logomark.png';
import { createOrder } from "../../http/orderAPI";
import { useFormik } from "formik";
import { validationOrderSchema } from "../../utils/validationSchema";
import OrderConfirmationModal from "./OrderConfirmationModal";
import {SHOP_ROUTE, USER_ORDERS_ROUTE} from "../../utils/consts";
import {useNavigate} from "react-router-dom";

const CreateOrder = observer(({ show, onHide, devices }) => {
    const { user } = useContext(Context);

    const [cities, setCities] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showOrderConfirmationModal, setShowOrderConfirmationModal] = useState(false);

    const navigate = useNavigate();

    const calculateTotalPrice = () => {
        return devices.reduce((total, device) => {
            const price = device.device.finalPrice || device.device.price;
            return total + price;
        }, 0);
    };

    const handleRegionChange = async (e) => {
        const region = e.target.value;
        formik.setFieldValue('region', region);
        formik.setFieldValue('city', '');
        formik.setFieldValue('warehouse', '');
        setCities([]);
        setWarehouses([]);

        if (region) {
            setLoading(true);
            try {
                const citiesData = await fetchCitiesByNovaPost(region);
                setCities(citiesData);
                setLoading(false);
            } catch {
                setLoading(false);
            }
        }
    };

    const handleCityChange = async (selectedOption) => {
        const city = selectedOption ? selectedOption.value : '';
        formik.setFieldValue('city', city);
        formik.setFieldValue('warehouse', '');
        setWarehouses([]);

        if (city) {
            setLoading(true);
            try {
                const warehousesData = await fetchWarehousesByNovaPost(city);
                setWarehouses(warehousesData);
                setLoading(false);
            } catch {
                setLoading(false);
            }
        }
    };

    const formik = useFormik({
        initialValues: {
            firstName: user.user.firstName || '',
            middleName: user.user.middleName || '',
            lastName: user.user.lastName || '',
            phone: user.user.phoneNumber || '',
            paymentMethod: 'cash',
            region: '',
            city: '',
            warehouse: ''
        },
        validationSchema: validationOrderSchema,
        onSubmit: async (values) => {
            try {
                const orderData = {
                    status: values.paymentMethod === 'card' ? 'awaiting_payment' : 'pending'
                };
                const orderDescription = { ...values, postName: 'NovaPost'};

                const orderItems = devices.map((device) => ({
                    deviceId: device.device.id,
                    description: orderDescription
                }));

                await createOrder(user.user.id, orderData, orderItems);
                setShowOrderConfirmationModal(true)
            } catch (error) {
                console.error('Помилка створення замовлення', error);
            }
        }
    });

    const handleShowOrderConfirmationModal = () => {
        setShowOrderConfirmationModal(false);
        onHide();
        navigate(USER_ORDERS_ROUTE)
    };

    const totalPrice = calculateTotalPrice();

    return (
        <>
            <Modal show={show} onHide={onHide} centered size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Оформлення замовлення</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {/* Виведення інформації про товари */}
                    {devices.map((device) => {
                        const hasDiscount = device.device.finalPrice && device.device.price !== device.device.finalPrice;
                        const price = device.device.finalPrice || device.device.price;

                        return (
                            <div key={device.device.id} className="d-flex mb-3 align-items-center justify-content-between">
                                <div className="d-flex align-items-center">
                                    <img
                                        src={`${process.env.REACT_APP_API_URL}/${Array.isArray(device.device.images) ? device.device.images[0] : device.device.images}`}
                                        alt={device.device.name}
                                        className="me-3 rounded"
                                        style={{ width: "70px", height: "70px", objectFit: "contain" }}
                                    />
                                    <div>
                                        <h5 className="fw-bold" style={{ fontSize: '20px', marginBottom: '5px' }}>
                                            {device.device.name}
                                        </h5>
                                        <div>
                                            {hasDiscount ? (
                                                <>
                                                    <span style={{ color: '#dc3545', fontSize: '1.1rem', fontWeight: 'bold' }}>
                                                        {price} ₴
                                                    </span>
                                                    <span style={{ color: '#999', textDecoration: 'line-through', marginLeft: '8px', fontSize: '0.95rem' }}>
                                                        {device.device.price} ₴
                                                    </span>
                                                </>
                                            ) : (
                                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                                                    {price} ₴
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {device.device.activeDiscount && (
                                    <div
                                        style={{
                                            backgroundColor: '#dc3545',
                                            color: 'white',
                                            borderRadius: '50%',
                                            width: '50px',
                                            height: '50px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 'bold',
                                            fontSize: '1.1rem'
                                        }}
                                    >
                                        -{device.device.activeDiscount.percentage}%
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    <div
                        style={{
                            backgroundColor: '#f8f9fa',
                            padding: '15px',
                            borderRadius: '8px',
                            marginBottom: '20px'
                        }}
                    >
                        <div className="d-flex justify-content-between align-items-center">
                            <h5 style={{ marginBottom: 0, fontWeight: 'bold' }}>Разом до сплати:</h5>
                            <h4 style={{ marginBottom: 0, color: '#28a745', fontWeight: 'bold' }}>
                                {totalPrice} ₴
                            </h4>
                        </div>
                    </div>

                    <hr />

                    <Form onSubmit={formik.handleSubmit}>
                        <div className="row">
                            <div className="col-md-5">
                                <h6>Особисті дані</h6>
                                <Form.Group className="mb-3">
                                    <Form.Label>Ім'я</Form.Label>
                                    <Form.Control
                                        type="text"
                                        {...formik.getFieldProps('firstName')}
                                        isInvalid={formik.touched.firstName && !!formik.errors.firstName}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formik.errors.firstName}
                                    </Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>По-батькові</Form.Label>
                                    <Form.Control
                                        type="text"
                                        {...formik.getFieldProps('middleName')}
                                        isInvalid={formik.touched.middleName && !!formik.errors.middleName}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formik.errors.middleName}
                                    </Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Прізвище</Form.Label>
                                    <Form.Control
                                        type="text"
                                        {...formik.getFieldProps('lastName')}
                                        isInvalid={formik.touched.lastName && !!formik.errors.lastName}
                                    />

                                    <Form.Control.Feedback type="invalid">
                                        {formik.errors.lastName}
                                    </Form.Control.Feedback>

                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Номер телефону</Form.Label>
                                    <Form.Control
                                        type="tel"
                                        {...formik.getFieldProps('phone')}
                                        isInvalid={formik.touched.phone && !!formik.errors.phone}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {formik.errors.phone}
                                    </Form.Control.Feedback>
                                </Form.Group>

                            </div>
                            <div className="col-md-2 mb-3 d-flex align-items-center justify-content-center">
                                <div style={{ height: '100%', borderLeft: '2px solid #ccc' }}></div>
                            </div>
                            <div className="col-md-5">
                                <h6>Оплата та доставка</h6>
                                <Form.Group className="mb-2 d-flex align-items-center">
                                    <img src={npLogo} alt="Нова Пошта" className="me-2" style={{ width: '30px', height: 'auto' }} />
                                    <span>Нова пошта</span>
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Оплата</Form.Label>
                                    <Form.Select name="paymentMethod" value={formik.values.paymentMethod} onChange={formik.handleChange}>
                                        <option value="cash">При отриманні</option>
                                        <option value="card">Оплата на сайті</option>
                                    </Form.Select>
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Область</Form.Label>
                                    <Form.Select {...formik.getFieldProps('region')} onChange={handleRegionChange}>
                                        <option value="">Виберіть область</option>
                                        {regions.map((region, index) => (
                                            <option key={index} value={region}>{region}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Місто</Form.Label>
                                    <Select
                                        name="city"
                                        value={formik.values.city ? { label: formik.values.city, value: formik.values.city } : null}
                                        onChange={handleCityChange}
                                        options={cities.map(city => ({ label: city.Description, value: city.Description }))}
                                        isDisabled={cities.length === 0}
                                        placeholder="Виберіть населений пункт"
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Відділення</Form.Label>
                                    <Select
                                        name="warehouse"
                                        value={formik.values.warehouse ? { label: formik.values.warehouse, value: formik.values.warehouse } : null}
                                        onChange={(selectedOption) => formik.setFieldValue("warehouse", selectedOption.value)}
                                        options={warehouses.map(wh => ({ label: wh.Description, value: wh.Description }))}
                                        isDisabled={warehouses.length === 0}
                                        placeholder="Виберіть відділення"
                                    />
                                </Form.Group>
                            </div>
                        </div>
                        <Modal.Footer>
                            <Button variant="success" type="submit" className="w-100">Підтвердити замовлення</Button>
                        </Modal.Footer>
                    </Form>
                </Modal.Body>
            </Modal>
            {showOrderConfirmationModal && (
                <OrderConfirmationModal
                    show={showOrderConfirmationModal}
                    onHide={handleShowOrderConfirmationModal}
                    paymentMethod={formik.values.paymentMethod}
                />
            )}
        </>
    );
});

export default CreateOrder;