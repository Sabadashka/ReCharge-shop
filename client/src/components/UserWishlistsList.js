import React, { useState, useEffect, useContext } from 'react';
import { observer } from 'mobx-react-lite';
import { Card, Button, Row, Dropdown } from 'react-bootstrap';
import { Context } from "../index";
import {createWishlist, getAllWishlistItems, removeWishlist} from '../http/wishlistAPI';
import { CiSquarePlus } from "react-icons/ci";
import { IoMdMore } from "react-icons/io";
import CreateNewWishlistList from "./modals/CreateNewWishlistList";
import { useNavigate } from 'react-router-dom';
import { USER_WISHLIST_ROUTE } from "../utils/consts";
import ProgressBarLoadingPageComponent from "./ProgressBarLoadingPageComponent";
import YesOrNo from "./modals/YesOrNo";

const cardStyle = {
    borderRadius: '12px',
    marginBottom: '20px',
    padding: '30px'
};

const UserWishlistsList = observer(({ wishlists, setNewWishlistModalVisible, handleDeleteWishlist, handleRenameWishlist }) => {
    const { user } = useContext(Context);
    const [wishlistItems, setWishlistItems] = useState([]);
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);

    const fetchWishlistItems = async (wishlistId) => {
        setIsLoading(true);
        try {
            const wishlistData = await getAllWishlistItems(wishlistId);
            console.log('Wishlist data:', wishlistData);

            const rows = wishlistData?.[0]?.devices || [];

            console.log('rows:', rows);

            setWishlistItems((prevItems) => ({
                ...prevItems,
                [wishlistId]: rows
            }));
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching items for wishlistId:', wishlistId, error);
            setWishlistItems(prevItems => ({ ...prevItems, [wishlistId]: [] }));
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user?.user?.id && Array.isArray(wishlists)) {
            wishlists.forEach(wish => {
                if (!wishlistItems[wish.id]) {
                    fetchWishlistItems(wish.id);
                }
            });
        }
        setIsLoading(false);
    }, [wishlists, user, wishlistItems]);


    return isLoading ? (
        <ProgressBarLoadingPageComponent isLoading={isLoading} />
    ) : (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4 mt-4">
                <h2 style={{ color: "#333", fontWeight: "700" }}>
                    ❤️ Мої списки бажань
                </h2>
                <Button
                    onClick={() => setNewWishlistModalVisible(true)}
                    style={{
                        padding: '12px 20px',
                        fontWeight: '600',
                        borderRadius: '8px',
                        backgroundColor: '#01ac06',
                        color: 'white',
                        border: 'none',
                        transition: 'all 0.3s ease'
                    }}
                >
                    ➕ Створити новий список
                </Button>
            </div>

            {wishlists && wishlists.length > 0 ? (
                wishlists.map(wish => (
                    <Card key={wish.id} className="shadow-sm mb-3">
                        <Card.Header className="d-flex justify-content-between align-items-center" style={{ background: '#333' }}>
                            <h5 className="mb-0" style={{ color: "white" }}>{wish.name}</h5>
                            <Dropdown>
                                <Dropdown.Toggle bsPrefix="p-0 border-0 bg-transparent">
                                    <IoMdMore size={24} />
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                    <Dropdown.Item onClick={() => handleRenameWishlist(wish.id)}>Редагувати</Dropdown.Item>
                                    <Dropdown.Item onClick={() => handleDeleteWishlist(wish.id)}>Видалити</Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>
                        </Card.Header>
                        <Card.Body onClick={() => navigate(USER_WISHLIST_ROUTE + '/' + wish.id)} style={{ cursor: 'pointer' }}>
                            <Row className="mb-3">
                                <h5>Кількість товарів: {wishlistItems[wish.id]?.length || 0}</h5>
                            </Row>
                            <div className="d-flex flex-wrap justify-content-start">
                                {wishlistItems[wish.id]?.length > 0 ? (
                                    wishlistItems[wish.id].map(item => (
                                        <div key={item.device.id} className="p-2">
                                            {item.device.images?.[0] && (
                                                <img
                                                    src={`${process.env.REACT_APP_API_URL}/${item.device.images[0]}`}
                                                    alt={item.device.name}
                                                    style={{
                                                        width: "80px", height: "80px", objectFit: "contain", borderRadius: "5px"
                                                    }}
                                                />
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p>Список пустий</p>
                                )}
                            </div>
                        </Card.Body>
                    </Card>
                ))
            ) : (
                <>
                    <h4 className="text-muted">У вас поки що немає жодного списку бажань.</h4>
                    <p className="text-muted">Створіть свій перший список, щоб зберігати товари, які вам сподобалися.</p>
                </>
            )}
        </div>
    );
});

export default UserWishlistsList;
