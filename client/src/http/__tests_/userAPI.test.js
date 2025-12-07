jest.mock('jwt-decode', () => ({
    __esModule: true,
    jwtDecode: jest.fn(),
}));

import { jwtDecode } from 'jwt-decode';

import * as userAPI from '../userAPI';

const mockHostPost = jest.fn();
const mockHostGet = jest.fn();
const mockAuthHostPost = jest.fn();
const mockAuthHostGet = jest.fn();

jest.mock('../index', () => ({
    $host: {
        post: (...args) => mockHostPost(...args),
        get: (...args) => mockHostGet(...args)
    },
    $authHost: {
        post: (...args) => mockAuthHostPost(...args),
        get: (...args) => mockAuthHostGet(...args),
    }
}));

const localStorageMock = (function() {
    let store = {};
    return {
        getItem: jest.fn(key => store[key]),
        setItem: jest.fn((key, value) => { store[key] = value.toString() }),
        clear: jest.fn(() => { store = {} })
    };
})();
Object.defineProperty(global, 'localStorage', { value: localStorageMock, writable: true });

const email = 'test@example.com';
const password = '123456';
const verificationCode = '1111';
const userId = 1;
const firstName = 'John';
const mockJwt = 'mock.jwt.token';
const decodedToken = { id: 1, email: 'test@example.com', role: 'ADMIN' };


describe('userAPI', () => {

    beforeEach(() => {
        mockHostPost.mockClear();
        mockHostGet.mockClear();
        mockAuthHostPost.mockClear();
        mockAuthHostGet.mockClear();

        jwtDecode.mockClear();
        jwtDecode.mockReturnValue(decodedToken);

        localStorage.clear();
    });

    // =================================================================
    // G1: АУТЕНТИФІКАЦІЯ ТА КОДИ
    // =================================================================

    test('T1: sendVerificationCode', async () => {
        mockHostPost.mockResolvedValue({});
        await userAPI.sendVerificationCode(email);
        expect(mockHostPost).toHaveBeenCalledWith('api/user/send-verification-code', { email });
    });

    test('T2: sendPasswordVerificationCode', async () => {
        mockHostPost.mockResolvedValue({});
        await userAPI.sendPasswordVerificationCode(email);
        expect(mockHostPost).toHaveBeenCalledWith('api/user/send-password-reset-code', { email });
    });

    test('T3: registration', async () => {
        mockHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });

        const result = await userAPI.registration(email, password, verificationCode);

        expect(mockHostPost).toHaveBeenCalledWith(
            'api/user/registration',
            expect.objectContaining({ email, password, verificationCode })
        );
        expect(localStorage.setItem).toHaveBeenCalledWith('jwt_token', mockJwt);
        // Перевірка, що викликано jwtDecode (який є моком)
        expect(jwtDecode).toHaveBeenCalledWith(mockJwt);
        expect(result).toEqual(decodedToken);
    });

    test('T4: login', async () => {
        mockHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });

        const result = await userAPI.login(email, password);

        expect(mockHostPost).toHaveBeenCalledWith(
            'api/user/login',
            expect.objectContaining({ email, password })
        );
        expect(localStorage.setItem).toHaveBeenCalledWith('jwt_token', mockJwt);
        expect(result).toEqual(decodedToken);
    });

    test('T5: resetPassword', async () => {
        const newPassword = 'newSecret';
        const mockApiData = { message: 'Success' };
        mockHostPost.mockResolvedValue({ data: mockApiData });

        const result = await userAPI.resetPassword(email, newPassword, verificationCode);

        expect(mockHostPost).toHaveBeenCalledWith(
            'api/user/resetPassword',
            expect.objectContaining({ email, newPassword, verificationCode })
        );
        expect(result).toEqual(mockApiData);
    });

    test('T6: check', async () => {
        mockAuthHostGet.mockResolvedValue({ data: { jwt_token: mockJwt } });

        const result = await userAPI.check();

        expect(mockAuthHostGet).toHaveBeenCalledWith('api/user/auth');
        expect(localStorage.setItem).toHaveBeenCalledWith('jwt_token', mockJwt);
        expect(result).toEqual(decodedToken);
    });

    // =================================================================
    // G2: ОНОВЛЕННЯ ДАНИХ
    // =================================================================

    test('T7: updateFirstName', async () => {
        mockAuthHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });
        await userAPI.updateFirstName(userId, firstName);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/user/newFirstName', { userId, firstName });
        expect(localStorage.setItem).toHaveBeenCalledWith('jwt_token', mockJwt);
    });

    test('T8: updateMiddleName', async () => {
        const middleName = 'M';
        mockAuthHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });
        await userAPI.updateMiddleName(userId, middleName);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/user/newMiddleName', { userId, middleName });
    });

    test('T9: updateLastName', async () => {
        const lastName = 'Smith';
        mockAuthHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });
        await userAPI.updateLastName(userId, lastName);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/user/newLastName', { userId, lastName });
    });

    test('T10: updateEmail', async () => {
        const newEmail = 'new@example.com';
        mockAuthHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });
        await userAPI.updateEmail(userId, newEmail);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/user/newEmail', { userId, email: newEmail });
    });

    test('T11: updatePhoneNumber', async () => {
        const phoneNumber = '0987654321';
        mockAuthHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });
        await userAPI.updatePhoneNumber(userId, phoneNumber);
        expect(mockAuthHostPost).toHaveBeenCalledWith('api/user/newPhoneNumber', { userId, phoneNumber });
    });

    test('T12: updatePassword', async () => {
        const oldPassword = 'old';
        const newPassword = 'new';
        mockAuthHostPost.mockResolvedValue({ data: { jwt_token: mockJwt } });

        const result = await userAPI.updatePassword(userId, oldPassword, newPassword);

        expect(mockAuthHostPost).toHaveBeenCalledWith('api/user/newPassword', { userId, password: oldPassword, newPassword: newPassword });
        expect(result).toEqual(decodedToken);
    });

    test('T13: getUserInfo (single)', async () => {
        const expectedData = [{ id: userId, email: 'a@b.com' }];
        mockAuthHostGet.mockResolvedValue({ data: expectedData });

        const result = await userAPI.getUserInfo(userId);

        expect(mockAuthHostGet).toHaveBeenCalledWith(`api/user/${userId}`);
        expect(result).toEqual(expectedData);
    });

    test('T14: getUserInfo (multiple)', async () => {
        const userIds = [1, 2, 3];
        const expectedData = [{ id: 1 }, { id: 2 }];
        mockAuthHostGet.mockResolvedValue({ data: expectedData });

        const result = await userAPI.getUserInfo(userIds);

        expect(mockAuthHostGet).toHaveBeenCalledWith('api/user/1,2,3');
        expect(result).toEqual(expectedData);
    });
});