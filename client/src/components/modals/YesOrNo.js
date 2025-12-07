import React from "react";
import { Modal, Button } from "react-bootstrap";

const YesOrNo = ({ show, onHide, onConfirm }) => {
    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Підтвердження</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                Ви впевнені, що хочете видалити цей список бажань?
            </Modal.Body>
            <Modal.Footer style={{ display: "flex", justifyContent: "center", width: "100%" }}>
                <div style={{ display: "flex", width: "100%", justifyContent: "space-between" }}>
                    <Button
                        variant="secondary"
                        onClick={onHide}
                        style={{ flex: 1, marginRight: "5px" }}
                    >
                        Ні
                    </Button>
                    <Button
                        variant="success"
                        onClick={onConfirm}
                        style={{ flex: 1, marginLeft: "5px" }}
                    >
                        Так
                    </Button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default YesOrNo;
