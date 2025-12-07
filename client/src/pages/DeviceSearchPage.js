import React, {useContext, useEffect, useState} from 'react';
import {Container, Row} from "react-bootstrap";
import {useLocation} from 'react-router-dom';
import {observer} from "mobx-react-lite";
import {fetchDevicesByType, searchDevices} from "../http/deviceAPI";
import ProgressBarLoadingPageComponent from "../components/ProgressBarLoadingPageComponent";
import Col from "react-bootstrap/Col";
import NoProductsMessage from "../components/NoProductsMessage";
import DeviceList from "../components/DeviceList";
import PaginationComponent from "../components/PaginationComponent";
import {Context} from "../index";
import DeviceTypeBar from "../components/DeviceTypeBar";

const DeviceSearchPage = observer(() => {
    const { device } = useContext(Context);
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const type = queryParams.get('type');
    const query = queryParams.get('query');

    const { selectedCheckboxes, priceRange, sortOrder, selectedBrands } = device;
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = async (page = 1) => {
        setIsLoading(true);

        try {
            if (type || query) {
                const data = await fetchDevicesByType(
                    type,
                    selectedBrands,
                    selectedCheckboxes,
                    page,
                    priceRange,
                    sortOrder,
                    query
                );

                device.setDevices(data.rows || []);
                setTotalPages(Math.ceil((data.count || 0) / 15));
            } else {
                device.setDevices([]);
                setTotalPages(1);
            }

        } catch (error) {
            console.error('Error fetching devices:', error);
            device.setDevices([]);
            setTotalPages(1);
        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        fetchData(currentPage);
    }, [type, query, selectedBrands, selectedCheckboxes, currentPage, priceRange, sortOrder]);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        fetchData(pageNumber);
    };

    return (
        <Container style={{ maxWidth: '1500px' }}>
            <ProgressBarLoadingPageComponent isLoading={isLoading} />
            <Row>
                <Col md={3} lg={2}>
                    <DeviceTypeBar />
                </Col>
                <Col md={9} lg={10}>
                    {query && (
                        <div style={{ textAlign: 'start', margin: '10px 0', fontWeight: '700', fontSize: '28px' }}>
                            Результати пошуку «{query}»
                        </div>
                    )}
                    {device.devices.length === 0 ? (
                        <NoProductsMessage />
                    ) : (
                        <DeviceList />
                    )}
                    <PaginationComponent
                        currentPage={currentPage}
                        totalPages={totalPages}
                        handlePageChange={handlePageChange}
                    />
                </Col>
            </Row>
        </Container>
    );
});

export default DeviceSearchPage;