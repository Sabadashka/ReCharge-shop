import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import { FaTimes } from "react-icons/fa";
import { observer } from "mobx-react-lite";

const AddToWishlist = observer(({ show, onHide, wishlists, wishlistItems, device, onAddToWishlist, onRemoveFromWishlist, isUserAuth }) => {
    const handleWishlistClick = (wishlistId) => {
        const isInCurrentWishlist = wishlistItems.some(wishlist =>
                wishlist.id === wishlistId && wishlist.devices.some(item =>
                    item.device.id === device.id
                )
        );

        if (isInCurrentWishlist) {
            onRemoveFromWishlist(wishlistId, device.id);
        } else {
            onAddToWishlist(wishlistId, device.id);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Додавання до списку бажань</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {isUserAuth ? (
                    <>
                        <h5>Оберіть потрібний список:</h5>
                        {wishlists && wishlists.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                                {wishlists.map((wishlist) => {
                                    const isInCurrentWishlist = wishlistItems.some(item =>
                                            item.id === wishlist.id && item.devices.some(dev =>
                                                dev.device.id === device.id
                                            )
                                    );

                                    return (
                                        <div key={wishlist.id}>
                                            <Button
                                                variant={isInCurrentWishlist ? "dark" : "outline-dark"}
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontWeight: "bold",
                                                    padding: "8px 12px",
                                                    fontSize: "14px",
                                                    flexShrink: 0,
                                                }}
                                                onClick={() => handleWishlistClick(wishlist.id)}
                                            >
                                                {wishlist.name}
                                                {isInCurrentWishlist && <FaTimes style={{ marginLeft: "5px" }} />}
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p>У вас немає списків улюблених.</p>
                        )}
                    </>
                ) : (
                    <p>Будь ласка, авторизуйтесь для доступу до списку бажань.</p>
                )}
            </Modal.Body>
            <Modal.Footer style={{ display: "flex", justifyContent: "center", width: "100%" }}>
                <Button variant="secondary" onClick={onHide} style={{ width: "100%" }}>
                    Закрити
                </Button>
            </Modal.Footer>
        </Modal>
    );
});

export default AddToWishlist;
