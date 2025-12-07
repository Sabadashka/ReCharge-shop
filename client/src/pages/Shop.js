import React, {useContext, useEffect, useState} from 'react';
import {Container} from "react-bootstrap";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import DeviceTypeBar from "../components/DeviceTypeBar";
import DeviceList from "../components/DeviceList";
import {observer} from "mobx-react-lite";
import {Context} from "../index";
import {fetchBrand, fetchDevices, fetchSmartRecommendationsByViews, fetchTypes} from "../http/deviceAPI";
import DeviceSlider from "../components/DeviceSlider";
import ProgressBarLoadingPageComponent from "../components/ProgressBarLoadingPageComponent";
import banner1 from "../assets/banner_1.jpg";
import banner2 from "../assets/banner_2.jpg";
import banner3 from "../assets/banner_3.jpg";
import banner4 from "../assets/banner_4.jpg";
import banner5 from "../assets/banner_5.jpg";
import RecentlyViewedDevicesSliderComponent from "../components/RecentlyViewedDevicesSliderComponent";
import {useWindowDimensions} from "../hooks/useWindowDimensions";
import BannerCarousel from "../components/Banners/BannerCarousel";
import {ToastContainer} from "react-toastify";
import DeviceRecommendation from "../components/DeviceRecommendation";

const Shop = observer(() => {
    const {device} = useContext(Context)
    const [isLoading, setIsLoading] = useState(true);
    const [banners, setBanners] = useState([]);

    const { width } = useWindowDimensions();

    const getItemsPerPage = () => {
        if (width > 1300) {
            return 5;
        } else if (width > 1200) {
            return 4
        } else if (width > 1000) {
            return 3;
        } else if (width > 480) {
            return 2;
        } else {
            return 1;
        }
    };

    useEffect(() => {
        setIsLoading(true);
        const fetchProducts = async () => {
            try {
                setIsLoading(true);
                await Promise.all([
                    fetchTypes().then(data => device.setTypes(data)),
                    fetchBrand().then(data => device.setBrands(data)),
                ]);
                setBanners([banner5, banner4, banner1, banner2, banner3]);
            } catch (error) {
                console.error("Error fetching data:", error);
                console.log(error)
            } finally {
                setIsLoading(false);
            }
        };


        fetchProducts();
    }, [device]);
    

    return (
        <Container style={{ maxWidth: '1500px' }}>
            {isLoading ? (
                <div className="loading-screen">
                    <ProgressBarLoadingPageComponent isLoading={isLoading} />
                </div>
            ) : (
                <>
                    <Row>
                        <Col md={3} lg={2}>
                            <DeviceTypeBar />
                        </Col>
                        <Col md={9} lg={10}>
                            <BannerCarousel banners={banners} />
                            <hr/>

                            <DeviceRecommendation limit={6} />

                            {/*<hr/>*/}
                            <RecentlyViewedDevicesSliderComponent itemsPerPage={getItemsPerPage()}/>
                        </Col>
                    </Row>
                    {/*<ToastContainer*/}
                    {/*    position="bottom-left"*/}
                    {/*    autoClose={3000}*/}
                    {/*    closeButton={false}*/}
                    {/*    hideProgressBar={true}*/}
                    {/*/>*/}
                </>
            )}
        </Container>
    );
});

export default Shop;

// /*<DeviceRecommendation/>