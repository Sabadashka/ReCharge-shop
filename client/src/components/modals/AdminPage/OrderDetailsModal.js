import React, { useEffect, useState } from 'react';
import {Modal, Tabs, Tab, Button, Badge, Card, Spinner, ListGroup} from 'react-bootstrap';
import { getOrdersByStatus, updateOrder } from '../../../http/orderAPI';
import PaginationComponent from "../../PaginationComponent";
import './OrderDetailsModalStyles.css';
import { toast } from "react-toastify";
import npLogo from "../../../assets/np-logomark.png";

const OrderDetailsModal = ({ show, onHide }) => {
    const [activeTab, setActiveTab] = useState('pending');
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 4;

    console.log(orders);

    useEffect(() => {
        if (show) {
            fetchOrders(activeTab, currentPage);
        }
    }, [activeTab, currentPage, show]);

    const fetchOrders = async (status, page) => {
        try {
            setLoading(true);
            const data = await getOrdersByStatus(status, page, limit);
            setOrders(data.rows);

            const totalItems = data.count;
            const pages = Math.ceil(totalItems / limit);
            setTotalPages(pages);
        } catch (error) {
            console.error('Помилка при завантаженні ордерів:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered size="xl">
            <Modal.Header closeButton>
                <Modal.Title>Список замовлень</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Tabs
                    activeKey={activeTab}
                    onSelect={(k) => {
                        setActiveTab(k);
                        setCurrentPage(1);
                    }}
                    className="mb-3 fancy-tabs"
                >
                    <Tab eventKey="pending" title="В очікуванні">
                        <OrderList
                            orders={orders}
                            fetchOrders={fetchOrders}
                            activeTab={activeTab}
                            currentPage={currentPage}
                        />
                        <PaginationComponent
                            currentPage={currentPage}
                            totalPages={totalPages}
                            handlePageChange={handlePageChange}
                        />
                    </Tab>
                    <Tab eventKey="done" title="Виконані">
                        <OrderList
                            orders={orders}
                            fetchOrders={fetchOrders}
                            activeTab={activeTab}
                            currentPage={currentPage}
                        />
                        <PaginationComponent
                            currentPage={currentPage}
                            totalPages={totalPages}
                            handlePageChange={handlePageChange}
                        />
                    </Tab>
                    <Tab eventKey="rejected" title="Відхилені">
                        <OrderList
                            orders={orders}
                            fetchOrders={fetchOrders}
                            activeTab={activeTab}
                            currentPage={currentPage}
                        />
                        <PaginationComponent
                            currentPage={currentPage}
                            totalPages={totalPages}
                            handlePageChange={handlePageChange}
                        />
                    </Tab>
                </Tabs>
            </Modal.Body>
        </Modal>
    );
};

const OrderList = ({ orders, fetchOrders, activeTab, currentPage }) => {
    const [showModal, setShowModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const handleShowModal = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
    };


    const handleRejectOrder = async (orderId) => {
        try {
            await updateOrder(orderId, "rejected");
            toast.error("Замовлення відхилено");
            fetchOrders(activeTab, currentPage);
        } catch (error) {
            console.error("Помилка при відхиленні замовлення:", error);
        }
    };

    const handleMarkAsDone = async (orderId) => {
        try {
            await updateOrder(orderId, "done");
            toast.success("Замовлення виконано");
            fetchOrders(activeTab, currentPage);
        } catch (error) {
            console.error("Помилка при оновленні статусу замовлення:", error);
        }
    };

    if (orders.length === 0) {
        return <p className="text-muted">Замовлень поки немає.</p>;
    }

    return (
        <>
            {orders.map((order) => (
                <Card key={order.id} className="mb-2 shadow-sm">
                    <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <div>
                                <div style={{ fontSize: '1.3rem' }}>
                                    <strong>Замовлення #{order.id}</strong>
                                </div>
                                <div className="text-muted">
                                    {new Date(order.createdAt).toLocaleString()}
                                </div>
                            </div>
                            <div>
                                <Badge bg={
                                    order.status === 'done' ? 'success' :
                                        order.status === 'rejected' ? 'danger' : 'warning'
                                }>
                                    {order.status === 'done' ? 'Виконано' :
                                        order.status === 'rejected' ? 'Відхилено' : 'Очікує'}
                                </Badge>
                            </div>
                        </div>

                        <div className="d-flex justify-content-between align-items-center">
                            <Button
                                variant="info"
                                onClick={() => handleShowModal(order)}
                            >
                                Деталі замовлення
                            </Button>
                            {order.status === 'pending' && (
                                <div className="d-flex gap-2 ms-auto">
                                    <Button
                                        variant="success"
                                        onClick={() => handleMarkAsDone(order.id)}
                                    >
                                        Виконано
                                    </Button>
                                    <Button
                                        variant="danger"
                                        onClick={() => handleRejectOrder(order.id)}
                                    >
                                        Відхилити
                                    </Button>
                                </div>
                            )}
                        </div>
                    </Card.Body>
                </Card>
            ))}

            {selectedOrder && (
                <Modal show={showModal} onHide={handleCloseModal} centered size='lg'>
                    <Modal.Header closeButton>
                        <Modal.Title>Деталі замовлення #{selectedOrder.id}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div style={{ fontSize: '1.2rem' }}>
                            <strong>Дата замовлення: </strong> {new Date(selectedOrder.createdAt).toLocaleString()}
                        </div>
                        <div style={{ fontSize: '1.2rem' }}>
                            <strong>Статус: </strong>
                            {selectedOrder.status === 'done'
                                ? 'Виконано'
                                : selectedOrder.status === 'rejected'
                                    ? 'Відхилено'
                                    : 'Очікує'}
                        </div>

                        <hr />

                        {selectedOrder.order_items?.map((item, index) => (
                            <div key={index}>
                                <h6>
                                    <strong>Адреса доставки: </strong>
                                    {item.description?.region}, {item.description?.city}, {item.description?.warehouse} (
                                    {item.description?.postName === 'NovaPost' && (
                                        <img
                                            src={npLogo}
                                            alt="Нова Пошта"
                                            style={{ width: '25px', height: 'auto' }}
                                        />
                                    )}
                                    {item.description?.postName === 'NovaPost' ? "Нова Пошта" : "Невідомо"} )
                                </h6>
                                <h6><strong>Отримувач:</strong> {item.description?.lastName} {item.description?.firstName} {item.description?.middleName}, {item.description?.phone}</h6>
                                <h6><strong>Оплата:</strong> {item.description?.paymentMethod === "cash" ? "При отриманні" : "Оплата на сайті"}</h6>
                            </div>
                        ))}

                        <hr />

                        <div className="mt-3">
                            <div style={{ fontSize: '1.2rem' }}>
                                <strong>Товари в замовленні:</strong>
                            </div>
                            {selectedOrder.order_items?.map((item, index) => (
                                <ListGroup.Item key={item.device.id} className="d-flex justify-content-between align-items-center mt-2">

                                    <div className="d-flex align-items-center">
                                        <img
                                            src={`${process.env.REACT_APP_API_URL}/${Array.isArray(item.device.images) ? item.device.images[0] : item.device.images}`}
                                            alt={item.device.name}
                                            style={{
                                                width: "50px",
                                                height: "50px",
                                                marginRight: "15px",
                                                objectFit: "contain",
                                                borderRadius: "5px"
                                            }}
                                        />
                                        <h5 className="mb-0">
                                            {item.device.name} <span style={{ color: "#6c757d", fontSize: "0.9em" }}>(ID: {item.device.id})</span>
                                        </h5>
                                    </div>

                                    {/* Права частина: ціна + хрестик */}
                                    <div className="d-flex align-items-center">
                                        <h5 className="me-3 mb-0">{item.device.price} ₴</h5> {/* Додано mb-0 */}
                                    </div>
                                </ListGroup.Item>
                            ))}
                        </div>

                        <hr />
                        <div className="mt-1" style={{ fontSize: '1.2rem' }}>
                            <strong>Сума:</strong> {selectedOrder.order_items?.reduce((total, item) => total + item.device.price, 0)} ₴
                        </div>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Закрити
                        </Button>
                    </Modal.Footer>
                </Modal>
            )}
        </>
    );
};


export default OrderDetailsModal;
