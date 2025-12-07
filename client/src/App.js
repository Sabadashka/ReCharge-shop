import React, {useContext, useEffect, useState} from 'react';
import {BrowserRouter} from "react-router-dom";
import AppRouter from "./components/AppRouter";
import NavBar from "./components/NavBar/NavBar";
import {observer} from "mobx-react-lite";
import {Context} from "./index";
import Footer from "./components/Footer";
import './styles/App.css';
import {jwtDecode} from "jwt-decode";
import ChatWidget from "./components/ChatAI/ChatWigdet";
import ScrollToTopComponent from "./components/ScrollToTopComponent";
import ProgressBarLoadingPageComponent from "./components/ProgressBarLoadingPageComponent";
import {ToastContainer} from "react-toastify";

const App = observer(() => {
    const {user} = useContext(Context)
    const [isLoading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('jwt_token');

        if (token) {
            try {
                const decodedToken = jwtDecode(token);
                const currentTime = Math.floor(Date.now() / 1000);

                if (decodedToken.exp < currentTime) {
                    console.warn("JWT-токен протух, видаляю...");
                    localStorage.removeItem('jwt_token');
                    user.setUser({});
                    user.setIsAuth(false);
                } else {
                    user.setUser(decodedToken);
                    user.setIsAuth(true);
                }
            } catch (e) {
                console.error("Помилка декодування токена:", e);
                localStorage.removeItem('jwt_token');
                user.setUser({});
                user.setIsAuth(false);
            }
        } else {
            user.setUser({});
            user.setIsAuth(false);
        }

        setLoading(false);
    }, [user]);

    return (
        <BrowserRouter>
            <ScrollToTopComponent />
            <ToastContainer
                position="bottom-left"
                autoClose={3000}
                closeButton={false}
                hideProgressBar={true}
            />
            {isLoading ? (
                <div className="loading-screen">
                    <ProgressBarLoadingPageComponent isLoading={isLoading} />
                </div>
            ) : (
                <>
                    <div className="app-wrapper">
                        <NavBar />
                        <div className="content-wrapper">
                            <AppRouter />
                        </div>
                        <ChatWidget />

                        <Footer />
                    </div>
                </>
            )}
        </BrowserRouter>
    );
})

export default App;