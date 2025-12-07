import { $authHost, $host } from './index';

export const addReview = async (orderItemId, userId, rate, text) => {
    try {
        const response = await $authHost.post('api/rating', { orderItemId, userId, rate, text });
        return response.data;
    } catch (error) {
        console.error('Не вдалося додати відгук', error);
        throw error;
    }
};

export const getRatingsByUserId = async (userId) => {
    try {
        const response = await $host.get(`api/rating/user/${userId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching ratings:', error);
        throw error;
    }
};


export const getReviewByOrderItemId = async (orderItemId) => {
    const response = await $host.get(`/api/rating/orderItemReview/${orderItemId}`);
    return response.data;
};

export const getReviewsByDeviceId = async (deviceId, page, limit) => {
    try {
        const response = await $host.get(`/api/rating/`, {
            params: {
                deviceId,
                page,
                limit,
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching reviews:', error);
        throw error;
    }
};


