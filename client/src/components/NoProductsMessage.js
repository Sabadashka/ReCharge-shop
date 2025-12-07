import React from 'react';
import {Container} from "react-bootstrap";
import DeviceList from "./DeviceList";

const NoProductsMessage = () => (
    <Container style={{ maxWidth: '1500px' }}>
        <div className="d-flex flex-column mt-4">
            <h1 style={{ fontSize: '2rem' }}>На жаль, товарів з такими параметрами не знайдено</h1>
            <p style={{ fontSize: '1rem' }}>Спробуйте змінити фільтри або спростити пошук.</p>
        </div>
        <DeviceList />
    </Container>
);

export default NoProductsMessage;
