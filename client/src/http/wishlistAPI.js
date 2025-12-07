import {$host, $authHost } from "./index";

export const createWishlist = async (userId, name) => {
    const { data } = await $authHost.post('api/wishlist', { userId, name });
    return data;
};

export const getAllWishlists = async (userId) => {
    const { data } = await $authHost.get(`api/wishlist/${userId}/my-wishlist`);
    return data;
};

export const getAllWishlistItems = async (wishlistId) => {
    const { data } = await $authHost.get(`api/wishlist/${wishlistId}/devices`);
    return data;
};

export const addDeviceToWishlist = async (wishlistId, deviceId) => {
    console.log("Sending request with:", { wishlistId, deviceId });
    const { data } = await $authHost.post('api/wishlist/add-device', { wishlistId: wishlistId, deviceId: deviceId });
    return data;
};

export const removeWishlist = async (wishlistId) => {
    try {
        const { data } = await $authHost.delete(`api/wishlist/remove-wishlist/${wishlistId}`);
        return data;
    } catch (error) {
        console.error("Error removing wishlist:", error);
        throw error;
    }
};

export const updateWishlist = async (wishlistId, name) => {
    try {
        const { data } = await $authHost.post('api/wishlist/update-wishlist', { wishlistId, name });
        return data;
    } catch (error) {
        console.error("Error updating wishlist:", error);
        throw error;
    }
};

export const removeDeviceFromWishlists = async (wishlistIds, deviceId) => {
    try {
        if (!Array.isArray(wishlistIds)) {
            wishlistIds = [wishlistIds];
        }

        const { data } = await $authHost.delete('api/wishlist/remove-device', {
            data: { wishlistIds: wishlistIds.join(','), deviceId }
        });

        return data;
    } catch (error) {
        console.error("Error removing device from wishlists:", error);
        throw error;
    }
};

export const getWishlistDevices = async (wishlistId) => {
    const { data } = await $authHost.get(`api/wishlist/${wishlistId}`);
    return data;
};

export const deleteFavorite = async (favoriteId) => {
    const { data } = await $authHost.delete(`api/favorite/${favoriteId}`);
    return data;
};
