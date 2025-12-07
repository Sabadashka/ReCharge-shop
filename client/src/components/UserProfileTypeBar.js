import React, { useContext } from 'react';
import { observer } from "mobx-react-lite";
import ListGroup from "react-bootstrap/ListGroup";
import { Context } from "../index";
import { useNavigate, useLocation } from "react-router-dom";
import {
    ADMIN_ROUTE,
    BASKET_ROUTE,
    USER_ORDERS_ROUTE,
    SHOP_ROUTE,
    USER_PROFILE_ROUTE,
    USER_WISHLIST_ROUTE
} from "../utils/consts";
import { FaShoppingCart, FaHeart, FaSignOutAlt, FaClipboardList, FaUsersCog } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser } from '@fortawesome/free-regular-svg-icons';

const UserProfileTypeBar = observer(() => {
    const { user } = useContext(Context);
    const history = useNavigate();
    const location = useLocation();

    const logOut = () => {
        localStorage.removeItem('jwt_token');
        user.setUser({});
        user.setUserWishlists({})
        user.setIsAuth(false);
        history(SHOP_ROUTE);
    };

    const menuItems = [
        { path: USER_ORDERS_ROUTE, icon: <FaClipboardList size={20} />, label: 'Мої замовлення' },
        { path: BASKET_ROUTE, icon: <FaShoppingCart size={20} />, label: 'Кошик' },
        { path: USER_WISHLIST_ROUTE, icon: <FaHeart size={20} />, label: 'Списки бажань' },
    ];

    const itemStyle = {
        cursor: 'pointer',
        border: 'none',
        backgroundColor: "transparent",
        fontSize: '17px',
        transition: 'background-color 0.2s, color 0.2s',
        padding: '12px 15px',
        borderRadius: '8px',
        marginBottom: '4px'
    };

    const getActiveColor = (path) => location.pathname === path ? '#28a745' : '#333';

    return (
        <div className="d-flex flex-column bg-transparent mt-4" style={{ maxWidth: '100%', padding: '0 10px' }}>

            <ListGroup.Item
                className="d-flex align-items-center p-3 mb-2"
                style={{
                    cursor: 'pointer',
                    border: 'none',
                    backgroundColor: "transparent"
                }}
                onClick={() => history(USER_PROFILE_ROUTE)}
            >
                <FontAwesomeIcon
                    icon={faUser}
                    size="2x"
                    style={{
                        color: getActiveColor(USER_PROFILE_ROUTE),
                        marginRight: '15px'
                    }}
                />
                <span
                    className="fw-bold"
                    style={{
                        fontSize: '1.25rem',
                        color: getActiveColor(USER_PROFILE_ROUTE)
                    }}
                >
                    {user.user.firstName ? `${user.user.firstName} ${user.user.lastName || ''}` : user.user.email}
                </span>
            </ListGroup.Item>


            <hr style={{ margin: '10px 0 15px 0' }}/>

            <ListGroup variant="flush">
                {menuItems.map(({ path, icon, label }) => (
                    <ListGroup.Item
                        key={path}
                        className="d-flex align-items-center"
                        onClick={() => history(path)}
                        style={{
                            ...itemStyle,
                            color: getActiveColor(path),
                            backgroundColor: location.pathname === path ? '#e6ffe6' : 'transparent',
                        }}
                    >
                        {icon} <span className="ms-3">{label}</span>
                    </ListGroup.Item>
                ))}

                <hr style={{ margin: '15px 0' }}/>

                {user.user?.role === 'ADMIN' && (
                    <ListGroup.Item
                        className="d-flex align-items-center"
                        onClick={() => history(ADMIN_ROUTE)}
                        style={{
                            ...itemStyle,
                            color: getActiveColor(ADMIN_ROUTE),
                            backgroundColor: location.pathname === ADMIN_ROUTE ? '#e6ffe6' : 'transparent',
                            marginBottom: '15px'
                        }}
                    >
                        <FaUsersCog size={20} /> <span className="ms-3">Адмін панель</span>
                    </ListGroup.Item>
                )}

                <ListGroup.Item
                    className="d-flex align-items-center"
                    onClick={logOut}
                    style={{ ...itemStyle, color: '#dc3545' }}
                >
                    <FaSignOutAlt size={20} /> <span className="ms-3">Вихід</span>
                </ListGroup.Item>
            </ListGroup>
        </div>
    );
});

export default UserProfileTypeBar;