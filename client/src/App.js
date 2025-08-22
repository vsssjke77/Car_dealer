import React, {useContext, useEffect, useState} from "react";
import {BrowserRouter} from "react-router-dom";
import AppRouter from "./components/AppRouter";
import Navbar from "./components/NavBar";
import {observer} from "mobx-react-lite";
import {Context} from "./index";
import {Spinner} from "react-bootstrap";
import {check} from "./http/userAPI";
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import "./App.css";
import {ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Footer from "./components/Footer";
import { setUserStore } from "./http/axiosAuth";

const App = observer(() => {
    const {user} = useContext(Context);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setUserStore(user);
        const tryRefresh = async () => {
            const token = sessionStorage.getItem('accessToken');
            if (!token) {
                user.setIsAuth(false);
                setLoading(false);
                return;
            }

            try {
                const data = await check();
                user.setId(data.id);
                user.setRole(data.role);
                user.setUser(data);
                user.setIsAuth(true);
            } catch (e) {
                console.warn("Сессия истекла:", e.message);
                sessionStorage.removeItem('accessToken');
                user.setIsAuth(false);
            } finally {
                setLoading(false);
            }
        };

        tryRefresh();
    }, []);

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                color: "white",
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh'
            }}>
                <Spinner style={{width: 100, height: 100}} animation={"border"}/>
            </div>
        );
    }

    return (
    <BrowserRouter>
        <div className="d-flex flex-column min-vh-100">
            <Navbar/>
            <div className="flex-grow-1">
                <AppRouter/>
            </div>
            <Footer/>
        </div>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar newestOnTop/>
    </BrowserRouter>
);
});

export default App;
