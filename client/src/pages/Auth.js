import React, {useContext, useState} from 'react';
import {Button, Card, Container, Form, Row} from "react-bootstrap";
import {NavLink, useLocation, useNavigate} from "react-router-dom";
import {LOGIN_ROUTE, REGISTRATION_ROUTE, SHOP_ROUTE} from "../utils/consts";
import {login, registration} from "../http/userAPI";
import {observer} from "mobx-react-lite";
import {Context} from "../index";

const Auth = observer(() => {
    const {user} = useContext(Context);
    const location = useLocation();
    const history = useNavigate();
    const isLogin = location.pathname === LOGIN_ROUTE;
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const click = async () => {
        try {
            let data;
            if (isLogin) {
                data = await login(email, password);
            } else {
                data = await registration(email, password);
            }
            if (data) {
                user.setUser(data);
                console.log('DATA:', data);
                user.setIsAuth(true);
                history(SHOP_ROUTE);
            }
        } catch (error) {
            console.error("Error:", error);
            if (error.response && error.response.data) {
                alert(error.response.data.message);
            } else {
                alert("Network error. Please try again later.");
            }
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{height: window.innerHeight - 54}}>
            <Card style={{width: 600}} className="p-5">
                <h2 className="m-auto">{isLogin? 'Авторизація': 'Реєстрація'}</h2>
                <Form className="d-flex flex-column">
                    <Form.Control
                        className='mt-3'
                        placeholder='Введіть Ваш email...'
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                    <Form.Control
                        className='mt-3'
                        placeholder='Введіть Ваш пароль...'
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        type='password'
                    />

                    <Row className="d-flex justify-content-between pl-3 pr-3">
                        {isLogin ?<div>
                                <NavLink to={REGISTRATION_ROUTE}>У мене немає аккаунта</NavLink>
                            </div>
                            :
                            <div>
                                <NavLink to={LOGIN_ROUTE}>У мене вже є аккаунт</NavLink>
                            </div>
                        }
                    </Row>
                    <Button
                        className = 'mt-3'
                        variant={'outline-dark'}
                        onClick={click}
                    >
                        {isLogin ? 'Увійти' : 'Зареєструватися'}
                    </Button>
                </Form>
            </Card>
        </Container>
    );
});

export default Auth;