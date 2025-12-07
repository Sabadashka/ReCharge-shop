import { $host, $authHost } from './index';

export const createOrder = async (userId, orderData, orderItems) => {
    try {
        const response = await $authHost.post('api/order', {
            userId,
            orderData,
            orderItems
        });
        return response.data;
    } catch (error) {
        console.error("Error creating order:", error.response?.data || error.message);
        throw error;
    }
}

export const getUserOrders = async (userId, limit = 50, page = 1) => {
    try {
        const response = await $authHost.get('api/order', {
            params: { userId, limit, page }
        });
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching orders:", error.response?.data || error.message);
        throw error;
    }
}

export const getOrderById = async (orderId) => {
    try {
        const response = await $authHost.get(`api/order/${orderId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching order:", error.response?.data || error.message);
        throw error;
    }
}

export const updateOrder = async (orderId, status) => {
    try {
        const response = await $authHost.put(`api/order/updateOrder/${orderId}`, { status });
        return response.data;
    } catch (error) {
        console.error("Error updating order:", error.response?.data || error.message);
        throw error;
    }
};

export const getOrdersByStatus = async (status, page, limit) => {
    try {
        const response = await $authHost.get('/api/order/getByStatus/status', {
            params: { status, page, limit }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching orders by status:", error.response?.data || error.message);
        throw error;
    }
};

export const getNgrokUrl = async () => {
    try {
        const response = await $host.get('/api/ngrok-url');
        return response.data.url;
    } catch (error) {
        console.error("Error fetching ngrok URL:", error.response?.data || error.message);
        throw error;
    }
};

export const getSalesRating = async (topCount, fromDate, toDate) => {
    try {
        const response = await $authHost.get('api/order/ordersTop/getTopProducts', {
            params: { topCount, fromDate, toDate }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching sales rating:", error.response?.data || error.message);
        throw error;
    }
};
