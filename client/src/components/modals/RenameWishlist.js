import React, { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

const RenameWishlist = ({ show, onHide, onConfirm, currentName }) => {
    const [newName, setNewName] = useState(currentName);

    const handleChangeName = (event) => {
        setNewName(event.target.value);
    };

    const handleConfirm = () => {
        if (newName.trim() !== '') {
            onConfirm(newName);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Зміна назви списку бажань</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group>
                        <Form.Label>Вкажіть нову назву списку бажань:</Form.Label>
                        <Form.Control
                            type="text"
                            value={newName}
                            onChange={handleChangeName}
                            placeholder="Введіть нову назву списку бажань"
                        />
                    </Form.Group>
                </Form>
            </Modal.Body>

            <Modal.Footer style={{ display: "flex", justifyContent: "center", width: "100%" }}>
                <div style={{ display: "flex", width: "100%", justifyContent: "space-between" }}>
                    <Button
                        variant="secondary"
                        onClick={onHide}
                        style={{ flex: 1, marginRight: "5px" }}
                    >
                        Скасувати
                    </Button>
                    <Button
                        variant="success"
                        onClick={handleConfirm}
                        style={{ flex: 1, marginLeft: "5px" }}
                    >
                        Зберегти
                    </Button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default RenameWishlist;
