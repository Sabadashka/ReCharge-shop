import { addToCompareDevice, deleteCompareDevice, fetchCompareDevices } from '../compareDeviceAPI';

const mockAuthHostPost = jest.fn();
const mockAuthHostDelete = jest.fn();
const mockAuthHostGet = jest.fn();

jest.mock('../index', () => ({
    $authHost: {
        post: (...args) => mockAuthHostPost(...args),
        delete: (...args) => mockAuthHostDelete(...args),
        get: (...args) => mockAuthHostGet(...args),
    },
}));

describe('compareDeviceAPI', () => {
    const userId = 101;
    const deviceId = 50;
    const mockData = { message: 'OK', result: true };

    beforeEach(() => {
        mockAuthHostPost.mockClear();
        mockAuthHostDelete.mockClear();
        mockAuthHostGet.mockClear();
    });

    // --- addToCompareDevice ---
    test('addToCompareDevice: успішний виклик', async () => {
        mockAuthHostPost.mockResolvedValue({ data: mockData });

        const result = await addToCompareDevice(userId, deviceId);

        expect(mockAuthHostPost).toHaveBeenCalledWith('/api/compare/create-compare', {
            userId,
            deviceId
        });
        expect(result).toEqual(mockData);
    });

    test('addToCompareDevice: помилка API', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
        const error = new Error('Server error');
        mockAuthHostPost.mockRejectedValue(error);

        await expect(addToCompareDevice(userId, deviceId)).rejects.toThrow('Server error');
        expect(mockAuthHostPost).toHaveBeenCalledWith('/api/compare/create-compare', { userId, deviceId });

        console.error.mockRestore();
    });

    // --- deleteCompareDevice ---
    test('deleteCompareDevice: успішне видалення', async () => {
        mockAuthHostDelete.mockResolvedValue({ data: mockData });

        const result = await deleteCompareDevice(userId, deviceId);

        expect(mockAuthHostDelete).toHaveBeenCalledWith('/api/compare/delete-compare', {
            data: { userId, deviceId }
        });
        expect(result).toEqual(mockData);
    });

    test('deleteCompareDevice: помилка API', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
        const error = new Error('Delete failed');
        mockAuthHostDelete.mockRejectedValue(error);

        await expect(deleteCompareDevice(userId, deviceId)).rejects.toThrow('Delete failed');
        expect(mockAuthHostDelete).toHaveBeenCalledWith('/api/compare/delete-compare', { data: { userId, deviceId } });

        console.error.mockRestore();
    });

    // --- fetchCompareDevices ---
    test('fetchCompareDevices: успішне отримання', async () => {
        mockAuthHostGet.mockResolvedValue({ data: mockData });

        const result = await fetchCompareDevices(userId);

        expect(mockAuthHostGet).toHaveBeenCalledWith('/api/compare/get-compare', { params: { userId } });
        expect(result).toEqual(mockData);
    });

    test('fetchCompareDevices: помилка API', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
        const error = new Error('Fetch failed');
        mockAuthHostGet.mockRejectedValue(error);

        await expect(fetchCompareDevices(userId)).rejects.toThrow('Fetch failed');
        expect(mockAuthHostGet).toHaveBeenCalledWith('/api/compare/get-compare', { params: { userId } });

        console.error.mockRestore();
    });
});
