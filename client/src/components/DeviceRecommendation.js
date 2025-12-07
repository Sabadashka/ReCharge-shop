import React, { useEffect, useState, useContext } from "react";
import { Context } from "../index";
import { fetchSmartRecommendationsByViews } from "../http/deviceAPI";
import DeviceList from "./DeviceList";

const DeviceRecommendation = ({ limit = 6 }) => {
    const { user, device } = useContext(Context); // додаємо device для MobX
    const [backupDevices, setBackupDevices] = useState([]);

    useEffect(() => {
        const loadRecommendations = async () => {
            try {
                if (user?.user.id) {
                    const data = await fetchSmartRecommendationsByViews(user.user.id);
                    setBackupDevices(device.devices.slice());
                    device.setDevices(data);
                }
            } catch (error) {
                console.error("Помилка при отриманні рекомендацій:", error);
            }
        };

        loadRecommendations();
        return () => {
            device.setDevices(backupDevices);
        };
    }, [user, limit]);

    return device.devices.length ? (
        <div className="mt-4">
            <h4 style={{ color: '#333', fontWeight: 'bold', fontSize: '1.5rem' }}>
                Товари, які можуть Вас зацікавити
            </h4>
            <DeviceList />
        </div>
    ) : null;
};

export default DeviceRecommendation;
