const CompareDeviceController = require('../../controllers/CompareDeviceController');
const ApiError = require('../../error/ApiError');

jest.mock('../../models/models', () => ({
    UserComparedDevice: {
        create: jest.fn(),
        findOne: jest.fn(),
        findAll: jest.fn(),
        destroy: jest.fn(),
    },
    Device: {
        findByPk: jest.fn(),
    },
    Order: jest.fn(),
    OrderItem: jest.fn(),
    DeviceInfo: jest.fn(),
    TypeTitle: jest.fn(),
    Type: jest.fn(),
}));

const { UserComparedDevice, Device, DeviceInfo, TypeTitle, Type } = require('../../models/models');

const mockRes = {
    json: jest.fn(),
    status: jest.fn().mockReturnThis(),
};
const mockNext = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
});

describe('G1: create (Add Device to Compare)', () => {
    const userId = 1;
    const deviceId = 101;
    const mockDevice = { id: deviceId, name: 'Phone X' };
    const mockComparedInstance = { userId, deviceId };

    // T1: Успішне додавання нового пристрою до порівняння
    test('T1: should successfully add a new device to comparison', async () => {
        Device.findByPk.mockResolvedValue(mockDevice);
        UserComparedDevice.findOne.mockResolvedValue(null);
        UserComparedDevice.create.mockResolvedValue(mockComparedInstance);

        const req = { body: { userId, deviceId } };
        await CompareDeviceController.create(req, mockRes, mockNext);

        expect(Device.findByPk).toHaveBeenCalledWith(deviceId);
        expect(UserComparedDevice.create).toHaveBeenCalledWith({ userId, deviceId });
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Товар додано до порівняння', compared: mockComparedInstance });
    });

    // T2: Помилка: Не вказано userId
    test('T2: should return 400 if userId is missing', async () => {
        const req = { body: { deviceId } };
        await CompareDeviceController.create(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Не вказано userId або deviceId'));
    });

    // T3: Помилка: Пристрій не знайдено
    test('T3: should return 400 if Device is not found', async () => {
        Device.findByPk.mockResolvedValue(null);

        const req = { body: { userId, deviceId } };
        await CompareDeviceController.create(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Пристрій не знайдено'));
    });

    // T4: Пристрій вже є у порівнянні
    test('T4: should return message if device is already in comparison', async () => {
        Device.findByPk.mockResolvedValue(mockDevice);
        UserComparedDevice.findOne.mockResolvedValue(mockComparedInstance);

        const req = { body: { userId, deviceId } };
        await CompareDeviceController.create(req, mockRes, mockNext);

        expect(UserComparedDevice.create).not.toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Товар вже є у порівнянні' });
    });
});

describe('G2: deleteCompareDevice', () => {
    const userId = 1;
    const deviceId = 101;
    const mockComparedInstance = { userId, deviceId, destroy: jest.fn() };

    // T5: Успішне видалення пристрою з порівняння
    test('T5: should successfully delete device from comparison', async () => {
        UserComparedDevice.findOne.mockResolvedValue(mockComparedInstance);

        const req = { body: { userId, deviceId } };
        await CompareDeviceController.deleteCompareDevice(req, mockRes, mockNext);

        expect(UserComparedDevice.findOne).toHaveBeenCalledWith({ where: { userId, deviceId } });
        expect(mockComparedInstance.destroy).toHaveBeenCalled();
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Товар видалено з порівняння' });
    });

    // T6: Помилка: Не вказано userId
    test('T6: should return 400 if userId is missing', async () => {
        const req = { body: { deviceId } };
        await CompareDeviceController.deleteCompareDevice(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Не вказано userId або deviceId'));
    });

    // T7: Помилка: Пристрій не знайдено у порівнянні
    test('T7: should return 400 if item is not found in comparison list', async () => {
        UserComparedDevice.findOne.mockResolvedValue(null);

        const req = { body: { userId, deviceId } };
        await CompareDeviceController.deleteCompareDevice(req, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledWith(ApiError.badRequest('Товар не знайдено у порівнянні'));
    });
});

describe('G3: getCompareDevices (Grouping Logic)', () => {
    const fixedUserId = 9;

    const mockInfo = (titleName, description) => ({
        description,
        typeTitle: { name: titleName }
    });

    const mockComparedDevice = (id, typeName, infoList) => ({
        device: {
            id,
            name: `Device ${id}`,
            price: id * 100,
            brandId: 1,
            typeId: id,
            images: `img${id}.jpg`,
            type: { name: typeName },
            info: infoList
        }
    });

    const mockComparesResult = [
        mockComparedDevice(1, 'Phone', [mockInfo('Screen', '6.1'), mockInfo('RAM', '8GB')]),
        mockComparedDevice(2, 'Phone', [mockInfo('Screen', '6.7'), mockInfo('RAM', '12GB')]),
        mockComparedDevice(3, 'Tablet', [mockInfo('Screen', '10.5'), mockInfo('RAM', '6GB')]),
    ];

    // T8: Успішне отримання та групування за типом
    test('T8: should fetch devices and group them correctly by device type name', async () => {
        UserComparedDevice.findAll.mockResolvedValue(mockComparesResult);
        const req = {};

        await CompareDeviceController.getCompareDevices(req, mockRes);

        expect(UserComparedDevice.findAll).toHaveBeenCalledWith(
            expect.objectContaining({ where: { userId: fixedUserId } })
        );

        const result = mockRes.json.mock.calls[0][0];

        expect(Object.keys(result)).toEqual(['Phone', 'Tablet']);

        expect(result['Phone'].length).toBe(2);
        expect(result['Phone'][0].name).toBe('Device 1');
        expect(result['Phone'][0].info).toEqual([
            { title: 'Screen', description: '6.1' },
            { title: 'RAM', description: '8GB' }
        ]);

        expect(result['Tablet'].length).toBe(1);
        expect(result['Tablet'][0].name).toBe('Device 3');
    });

    // T9: Обробка порожнього списку порівняння
    test('T9: should return an empty object if no devices are in comparison', async () => {
        UserComparedDevice.findAll.mockResolvedValue([]);
        const req = {};

        await CompareDeviceController.getCompareDevices(req, mockRes);

        expect(mockRes.json).toHaveBeenCalledWith({});
    });

    // T10: Обробка помилки сервера
    test('T10: should return 500 status on unexpected database error', async () => {
        UserComparedDevice.findAll.mockRejectedValue(new Error('DB connection failed'));
        const req = {};

        await CompareDeviceController.getCompareDevices(req, mockRes);

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({ message: 'Помилка при отриманні порівняння' });
    });

    // T11: Обробка пристроїв без типу (edge case)
    test('T11: should skip devices that are missing device type data', async () => {
        const resultMissingType = [
            mockComparedDevice(1, 'Phone', []),
            { device: { id: 4, name: 'Bad Device', type: null, info: [] } },
        ];

        UserComparedDevice.findAll.mockResolvedValue(resultMissingType);
        const req = {};

        await CompareDeviceController.getCompareDevices(req, mockRes);

        const result = mockRes.json.mock.calls[0][0];

        expect(Object.keys(result)).toEqual(['Phone']);
        expect(result['Phone'].length).toBe(1);
    });
});