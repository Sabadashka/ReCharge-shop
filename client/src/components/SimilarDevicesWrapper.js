import React, { useEffect, useState, useContext } from "react";
import DeviceList from "./DeviceList";
import { Context } from "../index";
import { fetchSimilarDevices } from "../http/deviceAPI";

const SimilarDevicesWrapper = ({ deviceId, limit = 10 }) => {
    const { device } = useContext(Context);
    const [backupDevices, setBackupDevices] = useState([]);

    useEffect(() => {
        const loadSimilar = async () => {
            try {
                const data = await fetchSimilarDevices(deviceId, limit);
                setBackupDevices(data);
                device.setDevices(data);
            } catch (error) {
                console.error("Помилка при отриманні схожих товарів:", error);
            }
        };

        if (deviceId) loadSimilar();

        return () => {
            device.setDevices(backupDevices);
        };
    }, [deviceId]);

    return <DeviceList />;
};

export default SimilarDevicesWrapper;
