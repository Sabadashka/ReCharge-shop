import React, { useContext, useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { Dropdown, Form, Row, Col } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import { Context } from "../../../index";
import { createDevice, fetchBrand, fetchTypes } from "../../../http/deviceAPI";
import { observer } from "mobx-react-lite";

const CreateDevice = observer(({ show, onHide }) => {
    const { device } = useContext(Context);
    const [name, setName] = useState('');
    const [price, setPrice] = useState(0);
    const [images, setImages] = useState([]);
    const [info, setInfo] = useState([]);
    const [additionalFields, setAdditionalFields] = useState([]);

    useEffect(() => {
        fetchTypes().then(data => device.setTypes(data));
        fetchBrand().then(data => device.setBrands(data));
    }, [device]);

    useEffect(() => {
        fetchTypes().then(data => {
            device.setTypes(data);
            if (data.length > 0 && device.selectedType) {
                const selectedType = data.find(type => type.id === device.selectedType.id);
                if (selectedType) {
                    setAdditionalFields(selectedType.titles.map(title => ({
                        title: title.name,
                        description: '',
                        typeTitleId: title.id,
                    })));
                }
            }
        });
    }, [device.selectedType]);

    const selectFiles = e => {
        setImages([...images, ...Array.from(e.target.files)]);
    };

    const removeImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const addDevice = () => {
        if (!device.selectedBrands.id || !device.selectedType.id) {
            alert('Будь ласка, виберіть бренд та тип для пристрою');
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("price", `${price}`);
        formData.append("brandId", device.selectedBrands.id);
        formData.append("typeId", device.selectedType.id);

        const infoArray = additionalFields
            .filter(field => field.description)
            .map(field => ({
                title: field.title,
                description: field.description,
                typeTitleId: field.typeTitleId,
            }));

        if (infoArray.length > 0) {
            formData.append("info", JSON.stringify(infoArray));
        }

        images.forEach(image => {
            formData.append("images", image);
        });

        createDevice(formData)
            .then(data => {
                onHide();
                setImages([]);
            })
            .catch(err => {
                console.error("Error creating device:", err);
            });
    };

    return (
        <Modal show={show} onHide={onHide} size="lg" centered>
            <Modal.Header closeButton>
                <Modal.Title id="contained-modal-title-vcenter">
                    Додати новий товар
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Dropdown className="mt-2">
                        <Dropdown.Toggle>{device.selectedType.name || "Виберіть тип"}</Dropdown.Toggle>
                        <Dropdown.Menu>
                            {device.types.map(type =>
                                <Dropdown.Item
                                    onClick={() => device.setSelectedType(type)}
                                    key={type.id}
                                >
                                    {type.name}
                                </Dropdown.Item>
                            )}
                        </Dropdown.Menu>
                    </Dropdown>
                    <Dropdown className="mt-2">
                        <Dropdown.Toggle>{device.selectedBrands.name || "Виберіть бренд"}</Dropdown.Toggle>
                        <Dropdown.Menu>
                            {device.brands.map(brand =>
                                <Dropdown.Item
                                    onClick={() => device.setSelectedBrands(brand)}
                                    key={brand.id}
                                >
                                    {brand.name}
                                </Dropdown.Item>
                            )}
                        </Dropdown.Menu>
                    </Dropdown>
                    <Form.Control
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="mt-3"
                        placeholder={"Введіть назву"}
                        type="text"
                    />
                    <Form.Control
                        value={price}
                        onChange={e => setPrice(Number(e.target.value))}
                        className="mt-3"
                        placeholder={"Введіть ціну"}
                        type="number"
                    />
                    <Form.Control
                        className="mt-3"
                        type="file"
                        multiple
                        onChange={selectFiles}
                    />
                    <div className="mt-2">
                        {images.map((image, index) => (
                            <Row key={index} className="align-items-center mt-2">
                                <Col md={8}>{image.name}</Col>
                                <Col md={4}>
                                    <Button variant="outline-danger" size="sm" onClick={() => removeImage(index)}>
                                        Видалити
                                    </Button>
                                </Col>
                            </Row>
                        ))}
                    </div>
                    <hr />

                    {additionalFields.map((field, index) => (
                        <Row key={index} className="mt-2 align-items-center">
                            <Col md={4}>
                                <Form.Label>{field.title}:</Form.Label> {/* Текст характеристики */}
                            </Col>
                            <Col md={8}>
                                <Form.Control
                                    value={field.description}
                                    onChange={(e) => {
                                        const newFields = [...additionalFields];
                                        newFields[index].description = e.target.value; // Оновлюємо значення характеристики
                                        setAdditionalFields(newFields);
                                    }}
                                    placeholder={`Заповніть поле`}
                                />
                            </Col>
                        </Row>
                    ))}
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant={"outline-dark"} onClick={onHide}>Закрити</Button>
                <Button variant={"outline-success"} onClick={addDevice}>Додати</Button>
            </Modal.Footer>
        </Modal>
    );
});

export default CreateDevice;
