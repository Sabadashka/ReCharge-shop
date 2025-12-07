const sequelize = require('../db');
const {DataTypes} = require('sequelize');

const User = sequelize.define('user', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    firstName: { type: DataTypes.STRING, allowNull: true },
    middleName: { type: DataTypes.STRING, allowNull: true },
    lastName: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, unique: true },
    password: { type: DataTypes.STRING },
    phoneNumber: { type: DataTypes.STRING, allowNull: true },
    role: { type: DataTypes.STRING, defaultValue: 'USER' },
});

const UserViewedDevice = sequelize.define('user_viewed_device', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    deviceId: { type: DataTypes.INTEGER, allowNull: false },
});

const Order = sequelize.define('order', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending' },
}, { timestamps: true });

const OrderItem = sequelize.define('order_item', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    description: { type: DataTypes.JSONB, allowNull: false },
}, { timestamps: true });

const Basket = sequelize.define('basket', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
});

const BasketDevice = sequelize.define('basket_device', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
});

const Wishlist = sequelize.define('wishlist', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
});

const WishlistDevice = sequelize.define('wishlist_device', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
});

const Device = sequelize.define('device', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, unique: true, allowNull: false },
    price: { type: DataTypes.INTEGER, allowNull: false },
    rating: { type: DataTypes.INTEGER, defaultValue: 0 },
    images: { type: DataTypes.JSON, allowNull: false },
    availability: { type: DataTypes.BOOLEAN, defaultValue: true },
    embedding: { type: DataTypes.JSON, allowNull: true },
});

const Discount = sequelize.define('discount', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    percentage: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    name: { type: DataTypes.STRING, allowNull: true },
    startDate: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    endDate: { type: DataTypes.DATE, allowNull: true },
});

const Type = sequelize.define('type', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, unique: true, allowNull: false },
    path: { type: DataTypes.STRING, unique: true, allowNull: false }
});

const Brand = sequelize.define('brand', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, unique: true, allowNull: false },
});

const Rating = sequelize.define('rating', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    rate: { type: DataTypes.INTEGER, allowNull: false },
    text: { type: DataTypes.STRING, allowNull: false },
});

const TypeTitle = sequelize.define('type_title', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    isVisible: { type: DataTypes.BOOLEAN, defaultValue: false },
});

const DeviceInfo = sequelize.define('deviceinfo', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    description: { type: DataTypes.STRING, allowNull: false },
});

const VerificationCode = sequelize.define("VerificationCode", {
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    code: { type: DataTypes.STRING, allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
});

const UserComparedDevice = sequelize.define('user_compared_device', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
}, { timestamps: true });

// ================= ЗВ’ЯЗКИ =================

User.hasOne(Basket, { onDelete: 'CASCADE' });
Basket.belongsTo(User);

User.hasMany(UserViewedDevice, { onDelete: 'CASCADE' });
UserViewedDevice.belongsTo(User);

Device.hasMany(UserViewedDevice, { onDelete: 'CASCADE' });
UserViewedDevice.belongsTo(Device);

User.hasMany(Wishlist, { onDelete: 'CASCADE' });
Wishlist.belongsTo(User);

User.hasMany(Order, { onDelete: 'CASCADE' });
Order.belongsTo(User);

User.hasMany(Rating, { onDelete: 'CASCADE' });
Rating.belongsTo(User);

Basket.hasMany(BasketDevice, { onDelete: 'CASCADE' });
BasketDevice.belongsTo(Basket);

Wishlist.hasMany(WishlistDevice, { onDelete: 'CASCADE' });
WishlistDevice.belongsTo(Wishlist);

Device.hasMany(WishlistDevice, { onDelete: 'CASCADE' });
WishlistDevice.belongsTo(Device);

Device.hasOne(Discount, { onDelete: 'CASCADE' });
Discount.belongsTo(Device, { foreignKey: 'deviceId' });

Type.hasMany(Device, { onDelete: 'CASCADE' });
Device.belongsTo(Type);

Brand.hasMany(Device, { onDelete: 'CASCADE' });
Device.belongsTo(Brand);

Device.hasMany(Rating, { onDelete: 'CASCADE' });
Rating.belongsTo(Device);

OrderItem.hasMany(Rating, { onDelete: 'CASCADE' });
Rating.belongsTo(OrderItem);

Device.hasMany(BasketDevice, { onDelete: 'CASCADE' });
BasketDevice.belongsTo(Device);

Type.hasMany(TypeTitle, { as: 'titles', onDelete: 'CASCADE' });
TypeTitle.belongsTo(Type, { foreignKey: 'typeId' });

Device.hasMany(DeviceInfo, { as: 'info', onDelete: 'CASCADE' });
DeviceInfo.belongsTo(Device);

TypeTitle.hasMany(DeviceInfo, { as: 'deviceInfos', onDelete: 'CASCADE' });
DeviceInfo.belongsTo(TypeTitle, { foreignKey: 'typeTitleId', as: 'typeTitle' });

Order.hasMany(OrderItem, { onDelete: 'CASCADE' });
OrderItem.belongsTo(Order);

Device.hasMany(OrderItem, { onDelete: 'CASCADE' });
OrderItem.belongsTo(Device);

// для порівняння товарів
User.hasMany(UserComparedDevice, { onDelete: 'CASCADE' });
UserComparedDevice.belongsTo(User);

Device.hasMany(UserComparedDevice, { onDelete: 'CASCADE' });
UserComparedDevice.belongsTo(Device);


module.exports = {
    sequelize,
    User,
    UserViewedDevice,
    Basket,
    BasketDevice,
    Wishlist,
    WishlistDevice,
    Device,
    Discount,
    Type,
    Brand,
    Rating,
    TypeTitle,
    DeviceInfo,
    Order,
    OrderItem,
    VerificationCode,
    UserComparedDevice
};