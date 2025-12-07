import React, {useContext, useEffect} from 'react';
import {Container} from "react-bootstrap";
import DeviceList from "../components/DeviceList";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import DeviceTypeBar from "../components/DeviceTypeBar";
import BannerCarousel from "../components/Banners/BannerCarousel";
import {observer} from "mobx-react-lite";
import {Context} from "../index";
import {fetchDevices} from "../http/deviceAPI";

const NoPage = observer(() => {
    const { device } = useContext(Context);

    useEffect(() => {
        fetchDevices().then(data => device.setDevices(data.rows))
    }, [device]);

    return (
        <Container style={{ maxWidth: '1500px' }}>
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <h1 style={{color: 'red'}}>404</h1>
                <h2>Сторінку не знайдено</h2>
                <p>Вибачте, але сторінка, яку ви шукаєте, не існує.</p>
            </div>
            <DeviceList />
        </Container>
    );
});

export default NoPage;
