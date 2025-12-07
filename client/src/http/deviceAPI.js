import {$authHost, $host} from "./index";

export const createType = async (name, path, titles) => {
    const { data } = await $authHost.post('api/type', { name, path, titles });
    return data;
};

export const fetchTypes = async () => {
    const {data} = await $host.get('api/type')
    return data
}

export const createBrand = async (type) => {
    const {data} = await $authHost.post('api/brand', type)
    return data
}

export const fetchBrand = async () => {
    const {data} = await $host.get('api/brand')
    return data
}

export const createDevice = async (type) => {
    const {data} = await $authHost.post('api/device', type)
    return data
}

export const deleteDevice = async (deviceId) => {
    const {data} = await $authHost.delete(`api/device/deleteDevice/${deviceId}`)
    return data
}

export const updateDevice = async (deviceId, formData) => {
    console.log(deviceId);
    console.log(formData);
    const { data } = await $authHost.put(`api/device/updateDevice/${deviceId}`, formData)
    return data;
};

export const fetchDevices = async () => {
    const {data} = await $host.get('api/device')
    return data
}

export const fetchOneDevice = async (id) => {
    const {data} = await $host.get('api/device/' + id)
    return data
}

export const fetchBrandsByType = async (type) => {
    const { data } = await $host.get(`api/type/brandsbytype?type=${type}`);
    return data;
};

export const searchDevices = async (query) => {
    try {
        const { data } = await $host.get(`api/search?query=${query}`);
        return data;
    } catch (error) {
        if (error.response && error.response.status === 404) {
            console.log('No devices found');
            return [];
        } else {
            console.error('Error fetching devices:', error);
            throw error;
        }
    }
};

export const quickSearchDevices = async (query) => {
    if (!query || query.trim().length < 2) return [];

    try {
        const { data } = await $host.get('api/device/quick-search', {
            params: { query },
        });
        return data;
    } catch (error) {
        console.error('Помилка при швидкому пошуку:', error);
        return [];
    }
};

export const fetchSimilarDevices = async (deviceId, limit = 5) => {
    try {
        const { data } = await $host.get(`api/device/similar/devices`, {
            params: { deviceId, limit }
        });
        return data;
    } catch (error) {
        console.error('Помилка при отриманні схожих товарів:', error);
        return [];
    }
};

export const addUserViewedDevice = async (userId, deviceId, maxItems=20) => {
    if (!userId || !deviceId) return [];
    const cookies = document.cookie.split("; ").find(row => row.startsWith("recentViewed="));
    let viewedItems = cookies ? JSON.parse(decodeURIComponent(cookies.split("=")[1])) : [];

    viewedItems = viewedItems.filter(item => item !== deviceId);
    viewedItems.unshift(deviceId);

    if (viewedItems.length > maxItems) {
        viewedItems = viewedItems.slice(0, maxItems);
    }

    document.cookie = `recentViewed=${encodeURIComponent(JSON.stringify(viewedItems))};path=/;max-age=${60 * 60 * 24 * 7}`;
    console.log("Recently Viewed Items:", viewedItems);

    try {
        const { data } = await $authHost.post("/api/device/user_recommendation_add", { userId, deviceId });
        return data;
    } catch (e) {
        console.error("Помилка при додаванні перегляду:", e);
        return [];
    }

};

export const getDevicesByViewedIds = async (deviceIds, limit = 10) => {
    try {
        const { data } = await $host.get("/api/device/user_recommendation_by-ids", {
            data: { deviceIds, limit }
        });
        return data;
    } catch (e) {
        console.error("Помилка при отриманні девайсів за ID:", e);
        return [];
    }
};

export const updateRecentlyViewedCookie = (id, maxItems = 20) => {
    const cookies = document.cookie.split("; ").find(row => row.startsWith("recentViewed="));
    let viewedItems = cookies ? JSON.parse(decodeURIComponent(cookies.split("=")[1])) : [];

    viewedItems = viewedItems.filter(item => item !== id);
    viewedItems.unshift(id);

    if (viewedItems.length > maxItems) {
        viewedItems = viewedItems.slice(0, maxItems);
    }

    document.cookie = `recentViewed=${encodeURIComponent(JSON.stringify(viewedItems))};path=/;max-age=${60 * 60 * 24 * 7}`;
    console.log("Recently Viewed Items:", viewedItems);

    return viewedItems;
};


export const fetchDevicesByType = async (
    type,
    selectedBrand,
    selectedCheckboxes,
    currentPage = 1,
    priceRange = [0, 100000],
    sortOrder = null,
    searchQuery = ''
) => {

    console.log(priceRange)

    const query = new URLSearchParams({ page: currentPage });

    if (type) {
        const typesData = await fetchTypes();
        const typeObj = typesData.find(t => t.path === type);

        if (typeObj) {
            query.append('typeId', typeObj.id);
        } else {
            console.warn("Тип не знайдено, виконується пошук без typeId");
        }
    }

    if (selectedBrand && selectedBrand.length > 0) {
        query.append('brandId', selectedBrand.join(','));
    }

    query.append('priceMin', priceRange[0]);
    query.append('priceMax', priceRange[1]);

    if (sortOrder) {
        query.append('sortPrice', sortOrder);
    }

    if (searchQuery && searchQuery.trim() !== '') {
        query.append('name', searchQuery.trim());
    }

    const filters = {};
    selectedCheckboxes.forEach(item => {
        if (!filters[item.titleId]) {
            filters[item.titleId] = [item.description];
        } else {
            filters[item.titleId].push(item.description);
        }
    });

    for (const titleId in filters) {
        query.append('typeTitleId', titleId);
        query.append('deviceDescription', filters[titleId].join(','));
    }

    console.log("Запит з параметрами:", query.toString());

    const { data } = await $host.get(`api/device?${query.toString()}`);
    return data;
};


export const fetchFilteredDevices = async (limit, page) => {
    try {
        let queryParams = [];
        if (limit) queryParams.push(`limit=${limit}`);
        if (page) queryParams.push(`page=${page}`);

        const queryString = queryParams.length ? `?${queryParams.join('&')}` : '';

        console.log('Query string:', queryString);

        const { data } = await $host.get(`api/device/slider/device_slider${queryString}`);

        return data;
    } catch (error) {
        console.error('Error fetching filtered devices:', error);
        throw error;
    }
};

export const fetchRecentlyViewedDevices = async (deviceIds) => {
    try {
        const { data } = await $host.get('api/device/recently_viewed/devices', {
            params: { deviceIds } // Передаємо масив як рядок через кому
        });

        return data;
    } catch (error) {
        console.error("Помилка при отриманні інформації про товари:", error.message);
        throw error;
    }
};

export const fetchSmartRecommendationsByViews = async (userId) => {
    if (!userId) return [];

    console.log("userIduserIduserId", userId);

    try {
        const { data } = await $host.get('api/device/user_recommendation/devices', {
            params: { userId }
        })

        console.log(data)

        return data;
    } catch (error) {
        console.error("Помилка при отриманні інформації про товари:", error.message);
        throw error;
    }
};

export const createDiscount = async (discountData) => {
    const { data } = await $authHost.post('api/device/discount/device', discountData);
    return data;
};
