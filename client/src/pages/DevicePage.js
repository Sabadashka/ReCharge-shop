import React, {useContext, useEffect, useState} from "react";
import { Container } from "react-bootstrap";
import {useParams} from 'react-router-dom';

import { observer } from "mobx-react-lite";
import DeviceSlider from "../components/DeviceSlider";
import ReviewsComponent from "../components/ReviewsComponent";
import DevicePageItemComponent from "../components/DevicePage/DevicePageItemComponent";
import RecentlyViewedDevicesSliderComponent from "../components/RecentlyViewedDevicesSliderComponent";
import {useWindowDimensions} from "../hooks/useWindowDimensions";
import DeviceList from "../components/DeviceList";
import {addUserViewedDevice, fetchSimilarDevices, updateRecentlyViewedCookie} from "../http/deviceAPI";
import SimilarDevicesWrapper from "../components/SimilarDevicesWrapper";
import {Context} from "../index";

const DevicePage = observer(() => {
    const { user } = useContext(Context);
    const { id } = useParams();
    const [forceUpdate, setForceUpdate] = useState(false);
    const [similarDevices, setSimilarDevices] = useState([]);

    const { width } = useWindowDimensions();

    const getItemsPerPage = () => {
        if (width > 1300) {
            return 6;
        } else if (width > 1200) {
            return 5
        } else if (width > 1000) {
            return 4;
        } else if (width > 767) {
            return 3;
        } else if (width > 480) {
            return 2;
        } else {
            return 1;
        }
    };

    useEffect(() => {
        if (id) {
            handleViewedItems(id);
            loadSimilarDevices(id);
        }
    }, [id]);

    function handleViewedItems(id) {
        if (user.isAuth) {
            addUserViewedDevice(user.user.id, id);
        } else {
            updateRecentlyViewedCookie(id);
        }

        setForceUpdate(prev => !prev);
    }

    const loadSimilarDevices = async (deviceId) => {
        try {
            const data = await fetchSimilarDevices(deviceId, 10); // ліміт 10
            setSimilarDevices(data);
            console.log('similarDevices', data)
        } catch (error) {
            console.error("Помилка при отриманні схожих товарів:", error);
        }
    };


    return (
        <Container className="mt-4" style={{ maxWidth: '1500px' }}>
            <>
                <DevicePageItemComponent deviceId={id}/>

                <ReviewsComponent deviceId={id} />

                <hr/>

                <h4 className='mt-2' style={{ color: '#333', fontWeight: 'bold', fontSize: '1.5rem' }}>Товари, які можуть Вас зацікавити</h4>
                <SimilarDevicesWrapper deviceId={id} limit={6} />

                <hr/>

                <RecentlyViewedDevicesSliderComponent forceUpdate={forceUpdate} itemsPerPage={getItemsPerPage()} />
            </>
        </Container>
    );
});

export default DevicePage;