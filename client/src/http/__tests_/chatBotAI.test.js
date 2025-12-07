const mockHostPost = jest.fn();

jest.mock('../index', () => ({
    $host: {
        post: (...args) => mockHostPost(...args),
    },
}));

import chatBotAI from '../chatBotAI';

describe('chatBotAI.sendMessage', () => {
    beforeEach(() => {
        mockHostPost.mockClear();
    });

    test('T1: успішне відправлення повідомлення', async () => {
        // Мок відповіді API
        mockHostPost.mockResolvedValueOnce({ data: { reply: 'Привіт!' } });

        const result = await chatBotAI.sendMessage('Hello');

        // Перевірка виклику API
        expect(mockHostPost).toHaveBeenCalledWith('/api/chat', { message: 'Hello' });

        // Перевірка повернутого значення
        expect(result).toBe('Привіт!');
    });

    test('T2: обробка помилки сервера', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});

        mockHostPost.mockRejectedValueOnce(new Error('Server error'));

        const result = await chatBotAI.sendMessage('Hello');

        expect(mockHostPost).toHaveBeenCalledWith('/api/chat', { message: 'Hello' });
        expect(result).toBe('Помилка отримання відповіді');

        console.error.mockRestore();
    });

});
