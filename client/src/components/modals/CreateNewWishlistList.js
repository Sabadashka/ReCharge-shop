import React, {useState} from 'react';
import Modal from "react-bootstrap/Modal";
import { Form } from "react-bootstrap";
import Button from "react-bootstrap/Button";

const CreateNewWishlistList = ({ show, onHide, handleSubmit }) => {
    const [newWishlistName, setNewWishlistName] = useState([]);

    const onSubmit = () => {
        handleSubmit(newWishlistName);
        onHide();
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title id="contained-modal-title-vcenter">
                    Створити новий список бажань
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Control
                        value={newWishlistName}
                        onChange={e => setNewWishlistName(e.target.value)}
                        placeholder={"Введіть назву списку бажань"}
                    />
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
                        onClick={onSubmit}
                        style={{ flex: 1, marginLeft: "5px" }}
                    >
                        Створити
                    </Button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default CreateNewWishlistList;
