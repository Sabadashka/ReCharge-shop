const Router = require("express");
const {chatWithAI} = require("../services/cohereService");

const router = new Router();

router.post("/", async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: "Повідомлення не може бути порожнім" });
        }

        const reply = await chatWithAI(message);
        res.json({ reply });
    } catch (error) {
        console.error("Помилка в чаті:", error);
        res.status(500).json({ error: "Виникла проблема з обробкою запиту" });
    }
});

module.exports = router;
