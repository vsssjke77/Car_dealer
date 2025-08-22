import React, {useContext, useState} from 'react';
import {Button, Card, Container, Form, Row} from "react-bootstrap";
import {NavLink, useLocation, useNavigate} from "react-router-dom";
import {ADMIN_ROUTE, CATALOG_ROUTE, LOGIN_ROUTE, REGISTRATION_ROUTE} from "../utils/consts";
import {check, login, registration} from "../http/userAPI";
import {observer} from "mobx-react-lite";
import {Context} from "../index";
import {toast} from 'react-toastify';

const Auth = observer(() => {
    const {user} = useContext(Context);
    const location = useLocation();
    const navigate = useNavigate();
    const isLogin = location.pathname === LOGIN_ROUTE;

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [first_name, setFirstName] = useState("");
    const [last_name, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [agree, setAgree] = useState(false);

    const click = async () => {
        try {
            if (!isLogin && !agree) {
                toast.error("Необходимо согласие на обработку персональных данных");
                return;
            }

            if (!isLogin && (!username || !password || !first_name || !last_name || !email || !phone)) {
                toast.error("Заполните все поля");
                return;
            }

            if (!isLogin && password !== confirmPassword) {
                toast.error("Пароли не совпадают");
                return;
            }

            if (isLogin) {
                await login(username, password);
                toast.success('Успешный вход');
            } else {
                await registration(username, password, 'USER', first_name, last_name, email, phone);
                toast.success('Успешная регистрация');
            }

            const fullData = await check(); // получаем полную инфу после входа

            user.setUser(fullData);
            user.setId(fullData.id);
            user.setRole(fullData.role);
            user.setIsAuth(true);

            if (fullData.role === 'ADMIN') {
                navigate(ADMIN_ROUTE);
            } else {
                navigate(CATALOG_ROUTE);
            }
        } catch (e) {
            toast.error(e.response?.data?.message || "Ошибка при авторизации");
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center"
                   style={{height: window.innerHeight - 54}}>
            <Card style={{width: 600}} className="p-5 shadow-sm border-0">
                <h2 className="m-auto mb-4 text-center fw-bold">{isLogin ? 'Авторизация' : "Регистрация"}</h2>
                <Form className="d-flex flex-column">
                    <Form.Control
                        className="mb-3"
                        placeholder="Введите имя пользователя..."
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                    />
                    {!isLogin && <>
                        <Form.Control
                            className="mb-3"
                            placeholder="Имя"
                            value={first_name}
                            onChange={e => setFirstName(e.target.value)}
                        />
                        <Form.Control
                            className="mb-3"
                            placeholder="Фамилия"
                            value={last_name}
                            onChange={e => setLastName(e.target.value)}
                        />
                        <Form.Control
                            className="mb-3"
                            placeholder="Email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                        />
                        <Form.Control
                            className="mb-3"
                            placeholder="Телефон (формат: +7XXXXXXXXXX)"
                            value={phone}
                            maxLength={12}
                            onChange={(e) => {
                                let input = e.target.value;

                                // Удаляем всё, кроме цифр
                                input = input.replace(/\D/g, '');

                                // Принудительно начинаем с +7
                                if (input.startsWith('7')) {
                                    input = '+7' + input.slice(1, 11); // берём максимум 10 цифр после 7
                                } else if (input.startsWith('8')) {
                                    input = '+7' + input.slice(1, 11);
                                } else if (input.startsWith('9')) {
                                    input = '+7' + input.slice(0, 10);
                                } else if (!input.startsWith('7')) {
                                    input = '+7' + input.slice(0, 10);
                                }

                                // Если уже начинается с +7, просто добавляем оставшиеся цифры
                                if (input.startsWith('+7')) {
                                    const digits = input.slice(2).replace(/\D/g, '').slice(0, 10);
                                    input = '+7' + digits;
                                }

                                setPhone(input);
                            }}
                        />
                    </>}
                    <Form.Control
                        className="mb-3"
                        placeholder="Введите пароль..."
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />
                    {!isLogin &&
                        <Form.Control
                            className="mb-3"
                            placeholder="Повторите пароль..."
                            type="password"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                        />
                    }
                    {!isLogin && (
                        <Form.Group controlId="formBasicCheckbox" className="mb-2">
                            <Form.Check
                                type="checkbox"
                                label={<>Я соглашаюсь на обработку
                                    персональных данных</>}
                                checked={agree}
                                onChange={(e) => setAgree(e.target.checked)}
                                required
                            />
                        </Form.Group>
                    )}
                    <Row className="d-flex justify-content-between align-items-center mt-2">
                        {isLogin ?
                            <div>
                                Нет аккаунта? <NavLink to={REGISTRATION_ROUTE}>Зарегистрируйся!</NavLink>
                            </div> :
                            <div>
                                Есть аккаунт? <NavLink to={LOGIN_ROUTE}>Войдите!</NavLink>
                            </div>
                        }
                        <Button
                            variant="dark"
                            className="mt-3"
                            onClick={click}
                        >
                            {isLogin ? 'Войти' : 'Зарегистрироваться'}
                        </Button>
                    </Row>
                </Form>
            </Card>
        </Container>
    );
});

export default Auth;
