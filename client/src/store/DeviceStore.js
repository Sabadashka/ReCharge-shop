import {makeAutoObservable} from 'mobx'
import {fetchBrandsByType} from "../http/deviceAPI";

export default class DeviceStore {
    constructor() {
        this._types = []
        this._brands = []
        this._devices = []
        this._selectedType = {}
        this._selectedBrand = []
        this._selectedCheckboxes = []
        this._priceRange = [0, 100000];

        this._sortOrder = 'desc';

        makeAutoObservable(this);
    }

    setTypes(types) {
        this._types = types;
    }

    setBrands(brands) {
        this._brands = brands;
    }

    setDevices(devices) {
        this._devices = devices;
    }

    setSelectedType(type) {
        this._selectedType = type;
    }

    setSelectedBrands(brand) {
        this._selectedBrand = brand;
    }

    setSelectedCheckboxes(checkboxes) {
        this._selectedCheckboxes = checkboxes;
    }

    setPriceRange(range) {
        this._priceRange = range;
    }

    setSortOrder(order) {
        this._sortOrder = order;
    }

    get types() {
        return this._types;
    }

    get brands() {
        return this._brands;
    }

    get devices() {
        return this._devices;
    }

    get selectedType() {
        return this._selectedType;
    }

    get selectedBrands() {
        return this._selectedBrand;
    }

    get selectedCheckboxes() {
        return this._selectedCheckboxes;
    }

    get sortOrder() {
        return this._sortOrder;
    }

    get priceRange() {
        return this._priceRange;
    }
}
