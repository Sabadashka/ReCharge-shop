import React, { useEffect, useState } from 'react';
import { fetchRecentlyViewedDevices } from "../http/deviceAPI";
import { Button, Row } from "react-bootstrap";
import { SlArrowLeft, SlArrowRight } from "react-icons/sl";
import DeviceItem from "./DeviceItem";
import {observer} from "mobx-react-lite";

const RecentlyViewedDevicesSliderComponent = observer(({ forceUpdate, itemsPerPage}) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [viewedDevices, setViewedDevices] = useState([]);


    useEffect(() => {
        const fetchDevices = async () => {
            try {
                const cookies = document.cookie.split("; ").find(row => row.startsWith("recentViewed="));
                const deviceIds = cookies ? JSON.parse(decodeURIComponent(cookies.split("=")[1])) : [];

                if (deviceIds.length > 0) {
                    const data = await fetchRecentlyViewedDevices(deviceIds);
                    setViewedDevices(data);
                }
            } catch (err) {
                console.error("Помилка при отриманні даних:", err);
            }
        };

        fetchDevices();
    }, [forceUpdate]);

    const handlePrev = () => {
        setCurrentIndex((prev) => Math.max(prev - itemsPerPage, 0));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => Math.min(prev + itemsPerPage, viewedDevices.length - itemsPerPage));
    };

    const visibleDevices = viewedDevices.slice(currentIndex, currentIndex + itemsPerPage);

    return (
        <div>
            <h4 className='mt-2' style={{ color: '#333', fontWeight: 'bold', fontSize: '1.5rem' }}>Ви нещодавно переглядали</h4>
            <div style={{ position: "relative", width: "100%", paddingTop: "0", paddingBottom: "10px" }}>
                <div>
                    <Button
                        variant="transparent"
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        style={{ border: 'none', position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", zIndex: 10 }}
                    >
                        <SlArrowLeft size={34} className="text-dark cursor-pointer" />
                    </Button>
                </div>

                <Row style={{ display: 'flex', justifyContent: 'center', userSelect: "none", gap: "10px", flexWrap: "nowrap", transform: "scale(0.9)" }}>
                    {visibleDevices.map((dev) => (
                        <DeviceItem key={dev.id} device={dev} />
                    ))}
                </Row>

                <div>
                    <Button
                        variant="transparent"
                        onClick={handleNext}
                        disabled={currentIndex + itemsPerPage >= viewedDevices.length}
                        style={{ border: 'none', position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", zIndex: 10 }}
                    >
                        <SlArrowRight size={34} className="text-dark cursor-pointer" />
                    </Button>
                </div>
            </div>
        </div>
    );
});

export default RecentlyViewedDevicesSliderComponent;
