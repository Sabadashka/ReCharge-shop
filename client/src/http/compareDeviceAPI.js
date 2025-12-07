import {$authHost, $host} from "./index";

export const addToCompareDevice = async (userId, deviceId) => {
    try {
        const { data } = await $authHost.post('/api/compare/create-compare', {
            userId,
            deviceId
        });

        return data;
    } catch (err) {
        console.error(err);

        throw err;
    }
};

export const deleteCompareDevice = async (userId, deviceId) => {
    try {
        const { data } = await $authHost.delete("/api/compare/delete-compare", {
            data: { userId, deviceId }
        });
        return data;
    } catch (err) {
        console.error("Помилка при видаленні товару з порівняння:", err);
        throw err;
    }
};

export const fetchCompareDevices = async (userId) => {
    try {
        const { data } = await $authHost.get(`/api/compare/get-compare`, {
            params: { userId },
        });
        return data;
    } catch (err) {
        console.error("Помилка при завантаженні порівняння:", err);
        throw err;
    }
};