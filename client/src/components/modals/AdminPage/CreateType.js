import React, { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Col, Form, Row } from 'react-bootstrap';
import { createType } from '../../../http/deviceAPI';

const CreateType = ({ show, onHide }) => {
    const [name, setName] = useState('');
    const [path, setPath] = useState('');
    const [info, setInfo] = useState([]);

    const addType = () => {
        const titles = info.map(i => ({
            title: i.title,
            isVisible: i.isVisible
        }));

        createType(name, path, titles).then(() => {
            setName('');
            setPath('');
            setInfo([]);
            onHide();
        });
    };

    const addTitle = () => {
        setInfo([...info, { title: '', isVisible: false, number: Date.now() }]);
    };

    const removeTitle = (number) => {
        setInfo(info.filter(i => i.number !== number));
    };

    const changeTitle = (key, value, number) => {
        setInfo(info.map(i => i.number === number ? { ...i, [key]: value } : i));
    };

    const toggleVisibility = (number) => {
        setInfo(info.map(i => i.number === number ? { ...i, isVisible: !i.isVisible } : i));
    };

    return (
        <Modal show={show} onHide={onHide} size="lg" centered>
            <Modal.Header closeButton>
                <Modal.Title id="contained-modal-title-vcenter">
                    Додати новий тип
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Control
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder={"Введіть назву типу"}
                    />
                    <Form.Control
                        className="mt-2"
                        value={path}
                        onChange={e => setPath(e.target.value)}
                        placeholder={"Введіть шлях (наприклад, /mouses)"}
                    />
                    <hr />
                    <Button variant="outline-dark" onClick={addTitle}>
                        Додати нову властивість
                    </Button>

                    {info.map(i => (
                        <Row className="mt-2" key={i.number}>
                            <Col md={4}>
                                <Form.Control
                                    value={i.title}
                                    onChange={(e) => changeTitle('title', e.target.value, i.number)}
                                    placeholder={"Введіть назву характеристики"}
                                />
                            </Col>
                            <Col md={4}>
                                <Form.Check
                                    type="checkbox"
                                    label="Відображати"
                                    checked={i.isVisible}
                                    onChange={() => toggleVisibility(i.number)}
                                />
                            </Col>
                            <Col md={4}>
                                <Button onClick={() => removeTitle(i.number)} variant="outline-danger">
                                    Видалити
                                </Button>
                            </Col>
                        </Row>
                    ))}
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant={"outline-dark"} onClick={onHide}>Закрити</Button>
                <Button variant={"outline-success"} onClick={addType}>Додати</Button>
            </Modal.Footer>
        </Modal>
    );
};

export default CreateType;
