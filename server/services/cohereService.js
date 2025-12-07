const {Device, DeviceInfo, TypeTitle} = require("../models/models");

class CohereService {
    static async chatWithAI(message) {
        const API_KEY = process.env.COHERE_API_KEY;
        const COHERE_URL = "https://api.cohere.ai/v1/chat";

        try {
            const devices = await Device.findAll({
                include: [
                    {
                        model: DeviceInfo,
                        as: "info",
                        include: [
                            {
                                model: TypeTitle,
                                as:  "typeTitle",
                                attributes: ["id", "name"],
                            },
                        ],
                    },
                ],
            });

            const formattedDevices = devices.map((device) => ({
                name: device.name,
                price: device.price,
                info: device.info.map((infoItem) => ({
                    title: infoItem.typeTitle ? infoItem.typeTitle.name : null,
                    description: infoItem.description,
                })),
            }));

            const devicesText = formattedDevices
                .map((d) => {
                    return `{
                      name: "${d.name}",
                      price: ${d.price},
                      specs: {
                        ${d.info.map((i) => `"${i.title}": "${i.description}"`).join(",\n    ")}
                      }
                    }`;
                })
                .join(",\n");



            const fullMessage = `Твоє ім'я - Чарджик. Ти chatBot, який допомогає користувачам чату ReCharge обирати ком'ютерну периферію. Ти повинен відповідати лише на питання, які стосуютсья техніки і нічого іншого, у разі запитання не про техніку - ти повинен сказати 'Я тут для того щоб помогти обрати техніку тобі' щось типу таке. Ти повинен давати дуже короткі відповіді не більше 250 символів, тому постарайся помістити все
            Користувач питає: ${message}
           
            Якщо користувач просить порівняти 2 моделі — дай чітку перевагу кожної.
            Якщо питає, яку обрати — скажи, яка краща і чому, на основі характеристик.
            Не вигадуй даних, використовуй лише те, що в описі.
            Список доступних товарів: ${devicesText}`;

            const response = await fetch(COHERE_URL, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "command-r-08-2024",
                    message: fullMessage,
                }),
            });

            const data = await response.json();

            if (data && data.text) {
                console.log("Cohere Response:", data.text);
                return data.text;
            } else {
                console.error("Помилка Cohere:", data);
                return "Сталася помилка при отриманні відповіді.";
            }
        } catch (error) {
            console.error("Помилка Cohere:", error);
            return "Сталася помилка під час обробки запиту.";
        }
    }

    static async getDeviceNamesFromDB() {
        try {
            const devices = await Device.findAll({ attributes: ["name", "price"] });
            return devices.map(device => device.name);
        } catch (error) {
            console.error("Помилка отримання пристроїв з БД:", error);
            return [];
        }
    }
}

module.exports = CohereService;