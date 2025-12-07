// --- 1. ОГОЛОШЕННЯ МОК-ФУНКЦІЙ ---
const mockAuthHostGet = jest.fn();
const mockAuthHostPost = jest.fn();
const mockAuthHostDelete = jest.fn();

jest.mock('../index', () => {
    return {
        $authHost: {
            get: (...args) => mockAuthHostGet(...args),
            post: (...args) => mockAuthHostPost(...args),
            delete: (...args) => mockAuthHostDelete(...args),
        },
    };
});

import { addToBasket, getBasketItems, removeFromBasket } from '../basketAPI';


const mockUserId = 10;
const mockDeviceId = 50;
const mockApiData = { message: 'OK', result: true };

beforeEach(() => {
    mockAuthHostGet.mockResolvedValue({ data: mockApiData });
    mockAuthHostPost.mockResolvedValue({ data: mockApiData });
    mockAuthHostDelete.mockResolvedValue({ data: mockApiData });

    mockAuthHostGet.mockClear();
    mockAuthHostPost.mockClear();
    mockAuthHostDelete.mockClear();
});


// =================================================================
// ГРУПА 1: addToBasket (POST)
// =================================================================

describe('G1: addToBasket', () => {

    // T1: Успішне додавання: перевірка URL та формату ID
    test('T1: should call $authHost.post with correct endpoint and stringified IDs', async () => {
        await addToBasket(mockUserId, mockDeviceId);

        // Перевірка: ID мають бути перетворені на рядки у тілі запиту
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/basket', {
            userId: mockUserId.toString(),
            deviceId: mockDeviceId.toString()
        });

        // Перевірка: Функція має повернути дані API
        expect(await addToBasket(mockUserId, mockDeviceId)).toEqual(mockApiData);
    });
});


// =================================================================
// ГРУПА 2: getBasketItems (GET)
// =================================================================

describe('G2: getBasketItems', () => {

    // T2: Успішне отримання: перевірка URL та передача userId як query parameter
    test('T2: should call $authHost.get with correct endpoint and userId as URL parameter', async () => {
        await getBasketItems(mockUserId);

        // Перевірка: Виклик $authHost.get з параметрами
        expect(mockAuthHostGet).toHaveBeenCalledWith('api/basket', { params: { userId: mockUserId } });

        // Перевірка: Функція має повернути дані API
        expect(await getBasketItems(mockUserId)).toEqual(mockApiData);
    });
});

// =================================================================
// ГРУПА 3: removeFromBasket (DELETE)
// =================================================================

describe('G3: removeFromBasket', () => {

    // T3: Успішне видалення: перевірка URL та передача даних у тілі запиту
    test('T3: should call $authHost.delete with correct endpoint and data payload', async () => {
        await removeFromBasket(mockUserId, mockDeviceId);

        // Перевірка: Виклик $authHost.delete з об'єктом 'data' для передачі тіла
        expect(mockAuthHostDelete).toHaveBeenCalledWith('api/basket', { data: { userId: mockUserId, deviceId: mockDeviceId } });

        // Перевірка: Функція має повернути дані API
        expect(await removeFromBasket(mockUserId, mockDeviceId)).toEqual(mockApiData);
    });
});