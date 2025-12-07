require('dotenv').config();
const { Device, DeviceInfo, TypeTitle, Type, Brand } = require('../models/models');
const tf = require('@tensorflow/tfjs');
const use = require('@tensorflow-models/universal-sentence-encoder');

async function main() {
    console.log('🧠 Завантаження Universal Sentence Encoder...');
    const model = await use.load();
    console.log('✅ Модель готова.');

    await Device.sequelize.query(`
        ALTER TABLE devices
            ADD COLUMN IF NOT EXISTS embedding JSON;
    `);

    const devices = await Device.findAll({
        where: { embedding: null },
        include: [
            { model: Type, attributes: ['id', 'name'] },
            { model: Brand, attributes: ['id', 'name'] }
        ]
    });

    for (const device of devices) {
        const infos = await DeviceInfo.findAll({
            where: { deviceId: device.id },
            include: [{ model: TypeTitle, as: 'typeTitle', attributes: ['id','name'] }]
        });

        const textParts = [
            device.name,
            device.brand?.name ?? '',
            device.type?.name ?? '',
            device.price?.toString() ?? '',
            ...infos.map(info => {
                const titleName = info.typeTitle?.name ?? '';
                return titleName ? `${titleName}: ${info.description}` : info.description;
            })
        ];

        const text = textParts.join('. ');

        const embeddingTensor = await model.embed([text]);
        const embeddingArray = embeddingTensor.arraySync()[0];
        await device.update({ embedding: embeddingArray });
        console.log(`🔹 Embedding для "${device.name}" оновлено.`);
    }

    console.log('✅ Всі embeddings оновлені.');
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = { main };
