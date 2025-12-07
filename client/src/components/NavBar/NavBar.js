import React, { useState, useContext } from 'react';
import { Context } from "../../index";
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import {NavLink, useLocation} from "react-router-dom";
import {
    SHOP_ROUTE,
    LOGIN_ROUTE,
    USER_PROFILE_ROUTE,
    BASKET_ROUTE,
    SEARCH_ROUTE,
    USER_WISHLIST_ROUTE, USER_ORDERS_ROUTE, COMPARE_PRODUCTS_ROUTE
} from "../../utils/consts";
import { Container, Form, Button } from "react-bootstrap";
import { observer } from "mobx-react-lite";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faUser, faBasketShopping, faSignOutAlt, faSearch, faHeart} from '@fortawesome/free-solid-svg-icons';
import {FaShoppingCart, FaHeart, FaSignOutAlt, FaClipboardList, FaUsersCog, FaUser} from 'react-icons/fa';
import ListGroup from "react-bootstrap/ListGroup";
import './NavBarStyles.css'
import CreateOrder from "../modals/CreateOrder";
import Auth from "../../pages/Auth";
import YesOrNo from "../modals/YesOrNo";
import AuthModal from "../modals/Auth/AuthModal";
import SearchBar from "./SearchBar";
import {FaScaleBalanced} from "react-icons/fa6";


const NavBar = observer(() => {
    const { user } = useContext(Context);
    const history = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const location = useLocation();
    const [showLoginRegistrationModal, setShowLoginRegistrationModal] = useState(false);

    const logOut = () => {
        localStorage.removeItem('jwt_token');
        user.setUser({});
        user.setUserWishlists({})
        user.setIsAuth(false);
        history(SHOP_ROUTE);
    };

    const handleSearch = (e) => {
        e.preventDefault();

        const queryParams = new URLSearchParams(location.search);
        queryParams.set('query', searchQuery);

        history(`${SEARCH_ROUTE}?${queryParams.toString()}`, { replace: true });
    };

    const menuItems = [
        { path: COMPARE_PRODUCTS_ROUTE, icon: <FaScaleBalanced size={32}/> },
        {path: USER_WISHLIST_ROUTE, icon: <FaHeart size={32}/>},
        {path: BASKET_ROUTE, icon: <FaShoppingCart size={32}/>},
        {
            path: USER_PROFILE_ROUTE,
            icon: <FaUser size={32} style={{marginRight: "5px"}}/>,
            label: user.user.firstName ? `${user.user.firstName} ${user.user.lastName || ''}` : user.user.email
        },
    ];

    const handleShowLoginRegistrationModal = () => setShowLoginRegistrationModal(false);

    return (
        <Navbar className="custom-navbar" data-bs-theme="dark">
            <Container className="custom-container">
                {/* Логотип */}
                <NavLink to={SHOP_ROUTE} className="brand-logo">
                    {/*<span className="red-text">Re</span>*/}
                    <span style={{ color: 'green' }}>Re</span>
                    <span className="white-text">Charge</span>
                </NavLink>

                <div className="search-container">
                    <SearchBar />
                </div>

                {user.isAuth ? (
                    <Nav className="ms-auto d-flex align-items-center text-white">
                        {menuItems.map(({ path, icon, label }) => (
                            <NavLink
                                key={path}
                                to={path}
                                className="icon-button"
                            >
                                {icon} <span>{label}</span>
                            </NavLink>
                        ))}

                        <div className="logout-button" onClick={logOut}>
                            <FontAwesomeIcon icon={faSignOutAlt} className="logout-icon" />
                            <span className="fw-bold">Вихід</span>
                        </div>
                    </Nav>
                ) : (
                    <Nav className="ms-auto d-flex align-items-center text-white">
                        <NavLink to="#" className="login-button" onClick={() => setShowLoginRegistrationModal(true)}>
                            <span className="fw-bold">Увійти</span>
                        </NavLink>
                    </Nav>
                )}

            </Container>
            {showLoginRegistrationModal && (
                <AuthModal
                    show={showLoginRegistrationModal}
                    onHide={handleShowLoginRegistrationModal}
                />
            )}
        </Navbar>

    );
});

export default NavBar;

