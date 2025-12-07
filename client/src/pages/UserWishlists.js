import React, {useContext, useEffect, useState} from 'react';
import { observer } from 'mobx-react-lite';
import { Container, Row, Card, Button } from 'react-bootstrap';
import Col from 'react-bootstrap/Col';
import UserProfileTypeBar from '../components/UserProfileTypeBar';
import UserWishlistsList from '../components/UserWishlistsList';
import { Context } from '../index';
import {createWishlist, getAllWishlists, removeWishlist, updateWishlist} from '../http/wishlistAPI';
import CreateNewWishlistList from "../components/modals/CreateNewWishlistList";
import YesOrNo from "../components/modals/YesOrNo";
import RenameWishlist from "../components/modals/RenameWishlist";
import ProgressBarLoadingPageComponent from "../components/ProgressBarLoadingPageComponent";

const cardStyle = {
    borderRadius: '12px',
    marginBottom: '20px',
    padding: '30px'
};

const UserWishlists = observer(() => {
    const { user } = useContext(Context);
    const [newWishlistModalVisible, setNewWishlistModalVisible] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [selectedWishlist, setSelectedWishlist] = useState(null);

    const [renameWishlistModalVisible, setRenameWishlistModalVisible] = useState(false);
    const [wishlistToRename, setWishlistToRename] = useState(null);

    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        if (user.isAuth) {
            getAllWishlists(user.user.id)
                .then(data => user.setUserWishlists(data))
                .catch(error => console.error('Помилка отримання списків бажань:', error))
                .finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, [user.isAuth, user.user.id, user.setUserWishlists]);

    const handleSubmitCreateNewWishlist = async (newWishlistName) => {
        if (newWishlistName.trim() !== '') {
            try {
                await createWishlist(user?.user?.id, newWishlistName);

                getAllWishlists(user?.user?.id)
                    .then(data => user.setUserWishlists(data))
                    .catch(error => console.error('Помилка при оновленні списку бажань:', error));

                setNewWishlistModalVisible(false);
            } catch (error) {
                console.error('Помилка при створенні списку бажань:', error);
            }
        }
    };

    const handleDeleteWishlist = (wishlistId) => {
        setSelectedWishlist(wishlistId);
        setShowModal(true);
    };

    const handleRenameWishlist = (wishlistId, currentName) => {
        setWishlistToRename({ id: wishlistId, name: currentName });
        setRenameWishlistModalVisible(true);
    };

    const handleDeleteWishlistConfirmed = async () => {
        if (!selectedWishlist) return;
        try {
            await removeWishlist(selectedWishlist);
            const updatedWishlists = user.userWishlists.filter(wish => wish.id !== selectedWishlist);
            user.setUserWishlists(updatedWishlists ?? []);
        } catch (error) {
            console.error("Не вдалося видалити список:", error);
        }
        setShowModal(false);
    };

    const handleRenameWishlistConfirmed = async (newName) => {
        if (!wishlistToRename) return;
        try {
            await updateWishlist(wishlistToRename.id, newName);
            const updatedWishlists = user.userWishlists.map(wish =>
                wish.id === wishlistToRename.id ? { ...wish, name: newName } : wish
            );
            user.setUserWishlists(updatedWishlists ?? []);
            setRenameWishlistModalVisible(false);
        } catch (error) {
            console.error("Не вдалося оновити ім'я списку:", error);
        }
    };

    return (
        <Container style={{ maxWidth: '1500px' }}>
            {isLoading ? (
                <ProgressBarLoadingPageComponent isLoading={isLoading} />
            ) : (
                <>
                    <Row className="g-4">
                        <Col xs={12} sm={3} lg={3}>
                            <UserProfileTypeBar />
                        </Col>
                        <Col xs={12} sm={9} lg={9} className="d-flex flex-column">

                            <UserWishlistsList
                                wishlists={user.userWishlists}
                                setNewWishlistModalVisible={setNewWishlistModalVisible}
                                handleDeleteWishlist={handleDeleteWishlist}
                                handleRenameWishlist={handleRenameWishlist}
                            />
                        </Col>
                    </Row>
                </>
            )}

            <CreateNewWishlistList
                show={newWishlistModalVisible}
                onHide={() => setNewWishlistModalVisible(false)}
                handleSubmit={handleSubmitCreateNewWishlist}
            />

            <YesOrNo
                show={showModal}
                onHide={() => setShowModal(false)}
                onConfirm={handleDeleteWishlistConfirmed}
                message="Ви впевнені, що хочете видалити цей список бажань?"
            />
            <RenameWishlist
                show={renameWishlistModalVisible}
                onHide={() => setRenameWishlistModalVisible(false)}
                onConfirm={handleRenameWishlistConfirmed}
                currentName={wishlistToRename?.name || ''}
            />

        </Container>
    );
});

export default UserWishlists;