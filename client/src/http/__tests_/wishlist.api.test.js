import * as wishlistAPI from '../wishlistAPI';
import { $authHost } from '../index';

jest.mock('../index', () => ({
    $authHost: {
        post: jest.fn(),
        get: jest.fn(),
        delete: jest.fn(),
    },
}));

describe('wishlistAPI', () => {
    const userId = 1;
    const wishlistId = 10;
    const deviceId = 100;
    const name = 'My Wishlist';
    const favoriteId = 5;
    const mockData = { success: true };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('createWishlist', async () => {
        $authHost.post.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.createWishlist(userId, name);

        expect($authHost.post).toHaveBeenCalledWith('api/wishlist', { userId, name });
        expect(result).toEqual(mockData);
    });

    test('getAllWishlists', async () => {
        $authHost.get.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.getAllWishlists(userId);

        expect($authHost.get).toHaveBeenCalledWith(`api/wishlist/${userId}/my-wishlist`);
        expect(result).toEqual(mockData);
    });

    test('getAllWishlistItems', async () => {
        $authHost.get.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.getAllWishlistItems(wishlistId);

        expect($authHost.get).toHaveBeenCalledWith(`api/wishlist/${wishlistId}/devices`);
        expect(result).toEqual(mockData);
    });

    test('addDeviceToWishlist', async () => {
        $authHost.post.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.addDeviceToWishlist(wishlistId, deviceId);

        expect($authHost.post).toHaveBeenCalledWith('api/wishlist/add-device', { wishlistId, deviceId });
        expect(result).toEqual(mockData);
    });

    test('removeWishlist', async () => {
        $authHost.delete.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.removeWishlist(wishlistId);

        expect($authHost.delete).toHaveBeenCalledWith(`api/wishlist/remove-wishlist/${wishlistId}`);
        expect(result).toEqual(mockData);
    });

    test('updateWishlist', async () => {
        $authHost.post.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.updateWishlist(wishlistId, name);

        expect($authHost.post).toHaveBeenCalledWith('api/wishlist/update-wishlist', { wishlistId, name });
        expect(result).toEqual(mockData);
    });

    test('removeDeviceFromWishlists with array', async () => {
        $authHost.delete.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.removeDeviceFromWishlists([1,2,3], deviceId);

        expect($authHost.delete).toHaveBeenCalledWith('api/wishlist/remove-device', {
            data: { wishlistIds: '1,2,3', deviceId }
        });
        expect(result).toEqual(mockData);
    });

    test('removeDeviceFromWishlists with single id', async () => {
        $authHost.delete.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.removeDeviceFromWishlists(1, deviceId);

        expect($authHost.delete).toHaveBeenCalledWith('api/wishlist/remove-device', {
            data: { wishlistIds: '1', deviceId }
        });
        expect(result).toEqual(mockData);
    });

    test('getWishlistDevices', async () => {
        $authHost.get.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.getWishlistDevices(wishlistId);

        expect($authHost.get).toHaveBeenCalledWith(`api/wishlist/${wishlistId}`);
        expect(result).toEqual(mockData);
    });

    test('deleteFavorite', async () => {
        $authHost.delete.mockResolvedValue({ data: mockData });

        const result = await wishlistAPI.deleteFavorite(favoriteId);

        expect($authHost.delete).toHaveBeenCalledWith(`api/favorite/${favoriteId}`);
        expect(result).toEqual(mockData);
    });
});
