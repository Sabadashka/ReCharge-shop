require('dotenv').config();
const express = require('express');
const sequelize = require('./db');
const models = require('./models/models');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const router = require('./routes/index');
const errorHandler = require('./middleware/ErrorHandlingMiddleware');
const path = require('path');
const ngrok = require('ngrok');
const { writeFileSync } = require("node:fs");

const { createIndex, reindexAllDevices } = require("./utils/indexProducts");

const meiliClient = require("./services/meilisearch");

const PORT = process.env.PORT || 5000;

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.resolve(__dirname, 'static')));
app.use(fileUpload({}));
app.use('/api', router)

app.use(errorHandler);

const start = async () => {
    let ngrokUrl = null;

    try {
        await sequelize.authenticate();
        await sequelize.sync()

        app.listen(PORT, () => console.log(`Listening on ${PORT}`));

        ngrokUrl = await ngrok.connect(PORT);
        console.log(`Public URL for LiqPay callback: ${ngrokUrl}/api/liqpay-callback`);

        writeFileSync('ngrok_url.txt', ngrokUrl);

    } catch (e) {
        console.log(e);
    }

    try {
        const info = await meiliClient.health();
        console.log(`✅ Connected to Meilisearch: Status ${info.status}`);
        await createIndex();
        await reindexAllDevices();

    } catch (err) {
        console.error('❌ Meilisearch connection error:', err.message);
        console.error('ℹ️ Переконайтеся, що meilisearch.exe запущено (npm run meili)');
    }

    const shutdown = async () => {
        console.log('\n⛔ Завершення процесу...');
        if (ngrokUrl) {
            try {
                await ngrok.disconnect();
                await ngrok.kill();
                console.log('✅ Ngrok вимкнено');
            } catch (err) {
                console.error('Помилка при вимкненні ngrok:', err.message);
            }
        }
        process.exit(0);
    }

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    process.on('exit', shutdown);
}

start();