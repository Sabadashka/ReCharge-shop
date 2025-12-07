const axios = require('axios');

const NOVA_POST_API_KEY = process.env.NOVA_POSHTA_API_KEY;

const getCitiesFromNovaPost = async (req, res) => {
    const region = req.query.region;

    if (!region) {
        return res.status(400).json({ message: 'Область не вказана' });
    }

    try {
        const response = await axios.post('https://api.novaposhta.ua/v2.0/json/', {
            apiKey: NOVA_POST_API_KEY,
            modelName: 'Address',
            calledMethod: 'getCities',
            methodProperties: { Region: region },
        });

        const citiesInRegion = response.data.data.filter(city => city.AreaDescription === region);


        res.json(citiesInRegion);
    } catch (error) {
        console.error('Error fetching cities from Nova Poshta:', error);
        res.status(500).json({ message: 'Не вдалося отримати міста з Нової Пошти' });
    }
};

const getWarehousesFromNovaPost = async (req, res) => {
    const cityName = req.query.city;
    console.log('City:', cityName);

    if (!cityName) {
        return res.status(400).json({ message: 'Місто не вказане' });
    }

    try {
        const cityResponse = await axios.post('https://api.novaposhta.ua/v2.0/json/', {
            apiKey: NOVA_POST_API_KEY,
            modelName: 'Address',
            calledMethod: 'getCities',
            methodProperties: {},
        });

        if (!cityResponse.data.success) {
            return res.status(500).json({ message: 'Помилка при отриманні міст' });
        }

        const cityData = cityResponse.data.data.find(city => city.Description === cityName);

        if (!cityData) {
            return res.status(404).json({ message: 'Місто не знайдено' });
        }

        // Використовуємо CityRef для отримання відділень
        const response = await axios.post('https://api.novaposhta.ua/v2.0/json/', {
            apiKey: NOVA_POST_API_KEY,
            modelName: 'Address',
            calledMethod: 'getWarehouses',
            methodProperties: { CityRef: cityData.Ref },
        });

        if (!response.data.success) {
            return res.status(500).json({ message: 'Помилка при отриманні відділень' });
        }

        res.json(response.data.data);
    } catch (error) {
        console.error('Error fetching warehouses from Nova Poshta:', error);
        res.status(500).json({ message: 'Не вдалося отримати відділення з Нової Пошти' });
    }
};

module.exports = { getCitiesFromNovaPost, getWarehousesFromNovaPost };
