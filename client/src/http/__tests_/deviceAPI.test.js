import * as deviceAPI from '../deviceAPI';

const mockAuthHostPost = jest.fn();
const mockAuthHostPut = jest.fn();
const mockAuthHostDelete = jest.fn();
const mockHostGet = jest.fn();

jest.mock('../index', () => ({
    $authHost: {
        post: (...args) => mockAuthHostPost(...args),
        put: (...args) => mockAuthHostPut(...args),
        delete: (...args) => mockAuthHostDelete(...args),
    },
    $host: {
        get: (...args) => mockHostGet(...args),
    }
}));

describe('deviceAPI', () => {
    beforeEach(() => {
        mockAuthHostPost.mockClear();
        mockAuthHostPut.mockClear();
        mockAuthHostDelete.mockClear();
        mockHostGet.mockClear();
    });

    const mockData = { message: 'OK', result: true };
    const deviceId = 123;
    const userId = 10;
    const type = 'phone';
    const formData = { name: 'iPhone', price: 1000 };

    // --- createType ---
    test('createType: успішне створення', async () => {
        mockAuthHostPost.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.createType('Phone', 'phone', []);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/type', { name: 'Phone', path: 'phone', titles: [] });
        expect(result).toEqual(mockData);
    });

    // --- fetchTypes ---
    test('fetchTypes: успішне отримання', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.fetchTypes();
        expect(mockHostGet).toHaveBeenCalledWith('api/type');
        expect(result).toEqual(mockData);
    });

    // --- createDevice ---
    test('createDevice: успішне створення', async () => {
        mockAuthHostPost.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.createDevice(formData);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/device', formData);
        expect(result).toEqual(mockData);
    });

    // --- updateDevice ---
    test('updateDevice: успішне оновлення', async () => {
        mockAuthHostPut.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.updateDevice(deviceId, formData);
        expect(mockAuthHostPut).toHaveBeenCalledWith(`api/device/updateDevice/${deviceId}`, formData);
        expect(result).toEqual(mockData);
    });

    // --- deleteDevice ---
    test('deleteDevice: успішне видалення', async () => {
        mockAuthHostDelete.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.deleteDevice(deviceId);
        expect(mockAuthHostDelete).toHaveBeenCalledWith(`api/device/deleteDevice/${deviceId}`);
        expect(result).toEqual(mockData);
    });

    // --- fetchDevices ---
    test('fetchDevices: успішне отримання', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.fetchDevices();
        expect(mockHostGet).toHaveBeenCalledWith('api/device');
        expect(result).toEqual(mockData);
    });

    // --- fetchOneDevice ---
    test('fetchOneDevice: успішне отримання', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.fetchOneDevice(deviceId);
        expect(mockHostGet).toHaveBeenCalledWith('api/device/' + deviceId);
        expect(result).toEqual(mockData);
    });

    // --- searchDevices ---
    test('searchDevices: успішне отримання', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });

        const result = await deviceAPI.searchDevices('query');
        expect(mockHostGet).toHaveBeenCalledWith('api/search?query=query');
        expect(result).toEqual(mockData);
    });

    test('searchDevices: обробка 404 помилки', async () => {
        jest.spyOn(console, 'log').mockImplementation(() => {});
        const error = { response: { status: 404 } };
        mockHostGet.mockRejectedValue(error);

        const result = await deviceAPI.searchDevices('notfound');
        expect(result).toEqual([]);
        console.log.mockRestore();
    });

    test('searchDevices: інші помилки', async () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
        const error = new Error('Server error');
        mockHostGet.mockRejectedValue(error);

        await expect(deviceAPI.searchDevices('error')).rejects.toThrow('Server error');
        console.error.mockRestore();
    });

    // --- quickSearchDevices ---
    test('quickSearchDevices: повертає [] для короткого query', async () => {
        const result = await deviceAPI.quickSearchDevices('a');
        expect(result).toEqual([]);
    });

    test('quickSearchDevices: успішний запит', async () => {
        mockHostGet.mockResolvedValue({ data: mockData });
        const result = await deviceAPI.quickSearchDevices('iphone');
        expect(result).toEqual(mockData);
    });
});
