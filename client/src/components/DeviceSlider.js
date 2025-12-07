import React, { useContext, useEffect, useState } from "react";
import { Row, Button } from "react-bootstrap";
import DeviceItem from "./DeviceItem";
import { SlArrowLeft, SlArrowRight } from "react-icons/sl";
import { fetchFilteredDevices } from "../http/deviceAPI";
import { Context } from "../index";
import { observer } from "mobx-react-lite";

const DeviceSlider = observer(() => {
    const { device } = useContext(Context);
    const [currentPage, setCurrentPage] = useState(1);
    const limit = 5;

    const fetchDevices = async () => {
        try {
            const data = await fetchFilteredDevices(limit, currentPage);
            device.setDevices(data);
        } catch (error) {
            console.error("Помилка при завантаженні товарів:", error);
        }
    };

    useEffect(() => {
        fetchDevices();
    }, [currentPage]);

    const nextPage = () => {
        setCurrentPage((prevPage) => prevPage + 1);
    };

    const prevPage = () => {
        setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
    };

    return (
        <div>
            <h4 className='mt-2' style={{ color: '#333', fontWeight: 'bold', fontSize: '1.5rem' }}>Також Вас можуть зацікавити</h4>
            <div style={{ position: "relative", width: "100%", padding: "10px" }}>
                <Button
                    variant="transparent"
                    onClick={prevPage}
                    disabled={currentPage === 1}
                    style={{ border: 'none', position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", zIndex: 10 }}
                >
                    <SlArrowLeft size={34} className="text-dark cursor-pointer" />
                </Button>

                <Row className="d-flex justify-content-center" style={{userSelect: "none", gap: "15px", flexWrap: "nowrap" }}>
                    {device.devices.map((dev) => (
                        <DeviceItem key={dev.id} device={dev} />
                    ))}
                </Row>

                <Button
                    variant="transparent"
                    onClick={nextPage}
                    disabled={device.devices.length < limit}
                    style={{ border: 'none', position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", zIndex: 10 }}
                >
                    <SlArrowRight size={34} className="text-dark cursor-pointer" />
                </Button>
            </div>
        </div>
    );
});

export default DeviceSlider;
