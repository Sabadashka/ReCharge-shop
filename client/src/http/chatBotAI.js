import { $host } from "../http";

const chatBotAI = {
    sendMessage: async (message) => {
        try {
            const response = await $host.post("/api/chat", { message });
            return response.data.reply;
        } catch (error) {
            console.error("Помилка отримання відповіді від сервера: ", error);
            return "Помилка отримання відповіді";
        }
    }
};

export default chatBotAI;