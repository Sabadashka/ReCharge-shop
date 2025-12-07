import { $host } from "./index";

export const fetchCitiesByNovaPost = async (region) => {
    try {
        const response = await $host.get(`/api/nova-post/cities?region=${encodeURIComponent(region)}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching cities:", error);
        throw error;
    }
};

export const fetchWarehousesByNovaPost = async (city) => {
    try {
        const response = await $host.get(`/api/nova-post/warehouses?city=${encodeURIComponent(city)}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching warehouses:", error);
        throw error;
    }
};
