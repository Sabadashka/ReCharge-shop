import {$authHost} from "./index";

export const addToBasket = async (userId, deviceId) => {
    const {data} = await $authHost.post('api/basket', { userId: userId.toString(), deviceId: deviceId.toString() });
    return data;
}

export const getBasketItems = async (userId) => {
    const {data} = await $authHost.get('api/basket', { params: { userId } });
    return data;
}

export const removeFromBasket = async (userId, deviceId) => {
    const { data } = await $authHost.delete('api/basket', { data: { userId, deviceId } });
    return data;
};