const meiliClient = require('../services/meilisearch');
const { Device } = require("../models/models");
const INDEX_NAME = 'devices';

async function createIndex() {
    const index = meiliClient.index(INDEX_NAME);

    try {
        await meiliClient.createIndex(INDEX_NAME, { primaryKey: 'id' });
        console.log(`🆕 Індекс "${INDEX_NAME}" створено`);

        const settings = {
            searchableAttributes: ['name'],
            rankingRules: [
                "words",
                "typo",
                "proximity",
                "attribute",
                "exactness",
                "sort"
            ],
            displayedAttributes: ['id', 'name', 'price', 'images', 'availability', 'rating'],
            filterableAttributes: ['price', 'availability', 'rating'],
            sortableAttributes: ['price', 'rating'],
        };

        await index.updateSettings(settings);
        console.log(`✅ Налаштування індексу "${INDEX_NAME}" оновлено.`);

    } catch (error) {
        if (error.code === 'index_already_exists') {
            console.log(`ℹ️ Індекс "${INDEX_NAME}" вже існує`);

            try {
                const settings = {
                    searchableAttributes: ['name'],
                    rankingRules: [
                        "words",
                        "typo",
                        "proximity",
                        "attribute",
                        "exactness",
                        "sort"
                    ],
                    displayedAttributes: ['id', 'name', 'price', 'images', 'availability', 'rating'],
                    filterableAttributes: ['price', 'availability', 'rating'],
                    sortableAttributes: ['price', 'rating'],
                };

                await index.updateSettings(settings);
                console.log(`✅ Налаштування для існуючого індексу оновлено.`);
            } catch (settingsError) {
                console.error('❌ Помилка при оновленні налаштувань:', settingsError.message);
            }
        } else {
            console.error('❌ Помилка при створенні/налаштуванні індексу:', error.message);
        }
    }
}

async function indexDevice(device) {
    const index = meiliClient.index(INDEX_NAME);
    try {
        const document = {
            id: device.id,
            name: device.name,
            price: device.price,
            availability: device.availability,
            images: Array.isArray(device.images) ? device.images : [],
            rating: device.rating || 0
        };

        await index.addDocuments([document]);
        console.log(`✅ Indexed: ${device.name}`);
    } catch (err) {
        console.error('❌ Indexing error for device:', err.message);
    }
}

async function reindexAllDevices() {
    const devices = await Device.findAll({
        attributes: ['id', 'name', 'price', 'images', 'availability', 'rating'],
    });
    const index = meiliClient.index(INDEX_NAME);

    try {
        await index.deleteAllDocuments();
        console.log(`🧹 Індекс "${INDEX_NAME}" очищено.`);

        if (devices.length > 0) {
            const documents = devices.map(device => {
                const data = device.toJSON();
                return {
                    id: data.id,
                    name: data.name,
                    price: data.price,
                    availability: data.availability,
                    images: Array.isArray(data.images) ? data.images : [],
                    rating: data.rating || 0
                };
            });

            await index.addDocuments(documents);
            console.log(`🔄 Indexed ${documents.length} devices.`);
        } else {
            console.log('ℹ️ Немає пристроїв для індексації.');
        }
    } catch (err) {
        console.error('❌ Reindexing error:', err.message);
    }
}

module.exports = { createIndex, indexDevice, reindexAllDevices };