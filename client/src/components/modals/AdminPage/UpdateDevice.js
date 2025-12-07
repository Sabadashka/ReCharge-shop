import React, { useState } from 'react';
import {Button, Col, Form, Image, Modal, Row, Spinner} from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import {updateDevice, fetchOneDevice, deleteDevice} from "../../../http/deviceAPI"; // Шлях до API-функції
import { observer } from "mobx-react-lite";
import {toast} from "react-toastify";

const UpdateDevice = observer(({ show, onHide }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [device, setDevice] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [brandId, setBrandId] = useState("");
    const [typeId, setTypeId] = useState("");
    const [deviceId, setDeviceId] = useState('');
    const [name, setName] = useState('');
    const [price, setPrice] = useState(0);
    const [images, setImages] = useState([]);
    const [additionalFields, setAdditionalFields] = useState([]);
    const [availability, setAvailability] = useState(null);


    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setDevice(null);
        try {
            const data = await fetchOneDevice(searchQuery);
            console.log(data);
            setDevice(data);
            setDeviceId(data.id);
            setName(data.name);
            setAvailability(data.availability);
            setPrice(data.price);
            setBrandId(data.brandId);
            setTypeId(data.typeId);
            setAdditionalFields(data.info || []);
            setImages(data.images || []);
        } catch (e) {
            setError("Товар не знайдено. Перевірте ID.");
        } finally {
            setLoading(false);
        }
    };


    const handleUpdateDevice = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("name", name);
        formData.append("price", price);
        formData.append("availability", availability);
        formData.append("brandId", brandId);
        formData.append("typeId", typeId);

        const infoArray = additionalFields.map(field => ({
            title: field.titleId,
            description: field.description,
            typeTitleId: field.typeTitleId,
        }));

        if (infoArray.length > 0) {
            formData.append("info", JSON.stringify(infoArray)); // Всі характеристики разом
        }

        images.forEach(image => {
            formData.append("images", image);
        });

        for (let [key, value] of formData.entries()) {
            console.log(`${key}:`, value);
        }

        updateDevice(deviceId, formData)
            .then(data => {
                toast.success("Пристрій оновлено успішно")
                resetForm()
                onHide();
            })
            .catch(err => {
                console.error("Помилка при оновленні пристрою:", err);
            });
    };

    const handleDeleteDevice = async (e) => {
        e.preventDefault();
        try {
            console.log(deviceId);
            await deleteDevice(deviceId)
            toast.success("Успішно видалено")
            resetForm()
            onHide();
        }catch(err) {
            console.log(err);
        }
    }

    const resetForm = () => {
        setSearchQuery("");
        setDevice(null);
        setDeviceId("");
        setName("");
        setPrice(0);
        setImages([]);
        setAdditionalFields([]);
        setBrandId("");
        setTypeId("");
        setAvailability(null);
        setError("");
    };

    return (
        <Modal show={show} onHide={onHide} centered size="lg">
            <Modal.Header className='p-3' closeButton>
                <Modal.Title style={{ fontSize: '30px' }}>
                    Оновити інформацію про товар
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4 d-flex flex-column gap-3">
                <Form className="d-flex gap-2" onSubmit={handleSearch}>
                    <Form.Control
                        type="search"
                        placeholder="Введіть ID товару"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button variant="outline-success" type="submit">
                        <FontAwesomeIcon icon={faSearch} />
                    </Button>
                </Form>

                {loading && <Spinner animation="border" />}
                {error && <div className="text-danger">{error}</div>}

                {device && (
                    <Form className="p-3 border rounded bg-light">
                        <Form.Group className="mb-3">
                            <Form.Label>Назва товару</Form.Label>
                            <Form.Control
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3 d-flex align-items-center gap-3">
                            <Form.Label className="m-0">Наявність:</Form.Label>
                            <Form.Check
                                type="switch"
                                id="availability-switch"
                                label={availability ? "Так" : "Ні"}
                                checked={availability}
                                onChange={() => setAvailability(!availability)}
                            />
                        </Form.Group>


                        <Form.Group className="mb-3">
                            <Form.Label>Ціна</Form.Label>
                            <Form.Control
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                            />
                        </Form.Group>

                        {additionalFields.map((item, index) => (
                            <div key={item.id || index} className="mb-2">
                                <Form.Label>{item.title}</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={item.description}
                                    onChange={(e) => {
                                        const updated = [...additionalFields];
                                        updated[index].description = e.target.value;
                                        setAdditionalFields(updated);
                                    }}
                                />
                            </div>
                        ))}

                        <Modal.Footer style={{marginTop: '20px', display: "flex", justifyContent: "center", width: "100%" }}>
                            <div style={{ display: "flex", width: "100%", justifyContent: "space-between" }}>
                                <Button
                                    variant="success"
                                    onClick={handleUpdateDevice}
                                    style={{ flex: 1, marginRight: "5px" }}
                                >
                                    Зберегти зміни
                                </Button>
                                <Button
                                    variant="secondary"
                                    onClick={handleDeleteDevice}
                                    style={{ flex: 1, marginLeft: "5px" }}
                                >
                                    Видалити товар
                                </Button>
                            </div>
                        </Modal.Footer>
                    </Form>
                )}
            </Modal.Body>
        </Modal>
    );
});

export default UpdateDevice;
