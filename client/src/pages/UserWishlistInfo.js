import React from 'react';
import {observer} from "mobx-react-lite";
import {Container, Row} from "react-bootstrap";
import Col from "react-bootstrap/Col";
import UserProfileTypeBar from "../components/UserProfileTypeBar";
import UserWishlistsList from "../components/UserWishlistsList";
import {useParams} from "react-router-dom";
import UserWishlistItems from "../components/UserWishlistItems";

const UserWishlistInfo = observer(() => {
    const { wishlistId } = useParams();

    console.log(wishlistId);
    return (
        <Container style={{ maxWidth: '1500px' }}>
            <Row>
                <Col xs={12} sm={3} lg={3}>
                    <UserProfileTypeBar />
                </Col>

                <Col xs={12} sm={9} lg={9}>
                    <UserWishlistItems wishlistId={wishlistId} />
                </Col>
            </Row>
        </Container>
    );
});

export default UserWishlistInfo;