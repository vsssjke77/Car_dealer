import React, {useContext, useState} from 'react';
import {Button, Form, Modal} from "react-bootstrap";
import {Context} from "../../index";
import {edit, checkPassword, check} from '../../http/userAPI';
import {observer} from "mobx-react-lite";
import {toast} from "react-toastify"; // 🟢 импортируем toast

const ChangeUserInfo = observer(({show, onHide, onUserInfoChanged}) => {
    const {user} = useContext(Context);
    const [username, setUsername] = useState(user.username || '');
    const [firstName, setFirstName] = useState(user.user.first_name || '');
    const [lastName, setLastName] = useState(user.user.last_name || '');
    const [email, setEmail] = useState(user.user.email || '');
    const [phone, setPhone] = useState(user.user.phone || '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');

    const handleClose = () => {
        setUsername(user.username || '');
        setFirstName(user.user.first_name || '');
        setLastName(user.user.last_name || '');
        setEmail(user.user.email || '');
        setPhone(user.user.phone || '');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        onHide();
    };

    const handleSubmit = async () => {
        try {
            if (newPassword && newPassword !== confirmNewPassword) {
                toast.error("Новый пароль и подтверждение не совпадают");
                return;
            }

            const isPasswordValid = await checkPassword(user.id, currentPassword);
            if (!isPasswordValid) {
                toast.error("Неверный пароль");
                return;
            }

            await edit(user.id, username, newPassword, firstName, lastName, email, phone);
            const fullData = await check();

            user.setUser(fullData);
            user.setId(fullData.id);
            user.setRole(fullData.role);
            user.setIsAuth(true);

            toast.success("Данные успешно обновлены");
            onUserInfoChanged();
            handleClose();
        } catch (error) {
            console.error("Ошибка при изменении данных:", error);
            toast.error(error.response?.data?.message || 'Ошибка при изменении данных');
        }
    };

    const handlePhoneChange = (e) => {
        let input = e.target.value.replace(/\D/g, '');
        if (!input.startsWith('7')) input = '7' + input;
        input = input.slice(0, 11);
        setPhone('+7' + input.slice(1));
    };

    return (
        <Modal show={show} onHide={onHide} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
            <Modal.Header closeButton>
                <Modal.Title>Изменить данные пользователя</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Control
                        className="mt-2"
                        placeholder="Имя пользователя"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                    />
                    <Form.Control
                        className="mt-2"
                        placeholder="Имя"
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                    />
                    <Form.Control
                        className="mt-2"
                        placeholder="Фамилия"
                        value={lastName}
                        onChange={e => setLastName(e.target.value)}
                    />
                    <Form.Control
                        className="mt-2"
                        placeholder="Email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                    <Form.Control
                        className="mt-2"
                        placeholder="Телефон (формат: +7XXXXXXXXXX)"
                        value={phone}
                        maxLength={12}
                        onChange={handlePhoneChange}
                    />
                    <Form.Control
                        className="mt-2"
                        type="password"
                        placeholder="Текущий пароль"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                    />
                    <Form.Control
                        className="mt-2"
                        type="password"
                        placeholder="Новый пароль"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                    />
                    <Form.Control
                        className="mt-2"
                        type="password"
                        placeholder="Подтвердите новый пароль"
                        value={confirmNewPassword}
                        onChange={e => setConfirmNewPassword(e.target.value)}
                    />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>Закрыть</Button>
                <Button variant="primary" onClick={handleSubmit}>Сохранить изменения</Button>
            </Modal.Footer>
        </Modal>
    );
});

export default ChangeUserInfo;
