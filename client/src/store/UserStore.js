import {makeAutoObservable} from 'mobx'

export default class UserStore {
    constructor() {
        this._isAuth = false;
        this._user = {};

        this._wishlist = null;
        this._userWishlists = [];
        makeAutoObservable(this);
    }

    setIsAuth(bool) {
        this._isAuth = bool;
    }

    setUser(user) {
        this._user = user;
    }

    setUserWishlists(userWishlist) {
        this._userWishlists = userWishlist;
    }

    setUserSelectedWishlist(selectedWishlistId) {
        this._wishlist = selectedWishlistId;
    }

    get isAuth() {
        return this._isAuth;
    }

    get user() {
        return this._user;
    }

    get userWishlists() {
        return this._userWishlists;
    }

    get userSelectedWishlist() {
        return this._userWishlists.find(wishlist => wishlist.id === this._wishlist) || null;
    }
}