import Admin from "./pages/Admin";
import {
    ABOUT_US_ROUTE,
    ADMIN_ROUTE,
    BASKET_ROUTE, COMPARE_PRODUCTS_ROUTE, CONTACT_ROUTE, DEVICE_RATING_ROUTE,
    DEVICE_ROUTE,
    LOGIN_ROUTE, PAYMENT_ROUTE,
    REGISTRATION_ROUTE, SEARCH_ROUTE,
    SHOP_ROUTE, USER_ORDERS_ROUTE,
    USER_PROFILE_ROUTE, USER_WISHLIST_ROUTE
} from "./utils/consts";
import Basket from "./pages/Basket";
import Shop from "./pages/Shop";
import Auth from "./pages/Auth";
import DevicePage from "./pages/DevicePage";
import UserProfile from "./pages/UserProfile";
import UserOrders from "./pages/UserOrders";
import NoPage from "./pages/NoPage";
import {useContext} from "react";
import {Context} from "./index";
import DeviceSearchPage from "./pages/DeviceSearchPage";
import UserWishlists from "./pages/UserWishlists";
import UserWishlistInfo from "./pages/UserWishlistInfo";
import DeviceRatingPage from "./pages/DeviceRatingPage";
import CompareProductsPage from "./pages/CompareProductsPage";
import AboutUsPage from "./pages/AboutUsPage";
import ContactPage from "./pages/ContactPage";


export const authRoutes = [
    {
        path: ADMIN_ROUTE,
        Component: Admin
    },
    {
        path: BASKET_ROUTE,
        Component: Basket
    },
    {
        path: USER_PROFILE_ROUTE,
        Component: UserProfile
    },

    {
        path: USER_ORDERS_ROUTE,
        Component: UserOrders
    },

    {
        path: USER_WISHLIST_ROUTE,
        Component: UserWishlists
    },

    {
        path: USER_WISHLIST_ROUTE + '/:wishlistId',
        Component: UserWishlistInfo
    },
    {
        path: COMPARE_PRODUCTS_ROUTE,
        Component: CompareProductsPage
    }

]

export const publicRoutes = [
    {
        path: SHOP_ROUTE,
        Component: Shop
    },
    {
        path: LOGIN_ROUTE,
        Component: Auth
    },
    {
        path: REGISTRATION_ROUTE,
        Component: Auth
    },
    {
        path: DEVICE_ROUTE + '/:id',
        Component: DevicePage
    },
    {
        path: DEVICE_ROUTE + '/:id' + DEVICE_RATING_ROUTE,
        Component: DeviceRatingPage
    },
    {
        path: SEARCH_ROUTE,
        Component: DeviceSearchPage
    },

    {
        path: ABOUT_US_ROUTE,
        Component: AboutUsPage
    },
    {
        path: CONTACT_ROUTE,
        Component: ContactPage
    },
    {
        path: "*",
        Component: NoPage
    }
]