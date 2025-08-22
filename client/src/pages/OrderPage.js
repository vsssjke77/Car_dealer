import React, {useContext, useEffect, useState} from 'react';
import {Button, Container, OverlayTrigger, Spinner, Table, Tooltip} from "react-bootstrap";
import {CAR_ROUTE} from "../utils/consts";
import {fetchBrands} from "../http/brandAPI";
import {fetchCarsForUser, fetchOneCar} from "../http/carAPI";
import {Context} from "../index";
import {useNavigate} from "react-router-dom";
import {observer} from "mobx-react-lite";
import CancelReserve from "../components/modals/CancelReserve";
import UpdateReserve from "../components/modals/UpdateReserve";
import {fetchModels} from "../http/modelAPI";
import {fetchReservesForUser} from "../http/reserveAPI";
import {format} from 'date-fns';
import ChangeUserInfo from "../components/modals/ChangeUserInfo";
import {fetchGenerations} from "../http/generationAPI";
import edit_icon from '../assets/edit_icon.png';
import del_icon from '../assets/del_icon.png';

const OrderPage = observer(() => {
    const {user, brand, car, reserve, model, generation} = useContext(Context);
    const navigate = useNavigate();
    const [dataChanged, setDataChanged] = useState(false);
    const [loading, setLoading] = useState(true);
    const [reserveVisible, setReserveVisible] = useState(false);
    const [editReserveVisible, setEditReserveVisible] = useState(false);
    const [selectedCar, setSelectedCar] = useState({});
    const [selectedReserve, setSelectedReserve] = useState(null);
    const [carsForReserves, setCarsForReserves] = useState([]);
    const [editInfoVisible, setEditInfoVisible] = useState(false);

    useEffect(() => {
        fetchBrands().then(data => brand.setBrands(data));
        fetchModels().then(data => model.setModels(data));
        fetchGenerations().then(data => generation.setGenerations(data));

        fetchReservesForUser(user.id).then(data => {
            if (!Array.isArray(data)) {
                setCarsForReserves([]);
                setLoading(false);
                return;
            }

            Promise.all(
                data.map(async (res) => {
                    const car = await fetchOneCar(res.car_id);
                    return {reserve: res, car};
                })
            ).then(pairs => {
                const sorted = pairs.sort((a, b) => new Date(a.reserve.start_date) - new Date(b.reserve.start_date));
                setCarsForReserves(sorted);
                setLoading(false);
            });
        });

        setDataChanged(false);
    }, [brand, car, dataChanged, reserve, user, model, generation]);

    const handleDataChanged = () => {
        setDataChanged(!dataChanged);
    };

    const handleDeleteClick = (car, reserve) => {
        setReserveVisible(true);
        setSelectedReserve(reserve);
        setSelectedCar(car);
    };

    const handleEditClick = (car, reserve) => {
        setEditReserveVisible(true);
        setSelectedReserve(reserve);
        setSelectedCar(car);
    };

    const handleUserInfoChanged = () => {
        console.log("Данные пользователя изменены");
    };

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
        <Container>
            <h4 className="text-white mt-3">
                Здравствуйте, {user.fullName || user.username}
            </h4>
            <p className="text-white mb-2" style={{fontSize: "0.95rem"}}>
                Email: {user.email} | Телефон: {user.phone}
            </p>
            <Button className="mt-2" variant={"outline-light"} onClick={() => setEditInfoVisible(true)}>
                Изменить данные учетной записи
            </Button>
            <ChangeUserInfo
                show={editInfoVisible}
                onHide={() => setEditInfoVisible(false)}
                onUserInfoChanged={handleUserInfoChanged}
            />
            <h1 className="d-flex justify-content-center mt-3" style={{color: "white"}}>Ваши записи на тест-драйв</h1>

            {selectedReserve &&
                <CancelReserve show={reserveVisible} onHide={() => setReserveVisible(false)} car_item={selectedCar}
                               onSubmit={handleDataChanged} reserve_item={selectedReserve}/>
            }
            {selectedReserve &&
                <UpdateReserve show={editReserveVisible} onHide={() => setEditReserveVisible(false)}
                               car_item={selectedCar}
                               onSubmit={handleDataChanged} reserve_item={selectedReserve}/>
            }

            <Table className="mt-4" responsive="sm" striped bordered hover variant="dark">
                <thead>
                <tr>
                    <th>Марка</th>
                    <th>Модель</th>
                    <th>Поколение</th>
                    <th>Цена</th>
                    <th>Год</th>
                    <th>Мощность</th>
                    <th>Vin номер</th>
                    <th>Пробег</th>
                    <th>Дата</th>
                    <th>Статус</th>
                    <th>Действие</th>
                </tr>
                </thead>
                <tbody>
                {carsForReserves.map(({reserve, car}) => (
                    <tr key={reserve.id}>
                        <td>{brand.getBrandTitleById(car.brand_id)}</td>
                        <td>{model.getModelTitleById(car.model_id)}</td>
                        <td>{generation.getGenerationTitleById(car.generation_id)}</td>
                        <td>{car.price.toLocaleString('ru-RU', {
                            style: 'currency',
                            currency: 'RUB',
                            maximumFractionDigits: 0
                        })}</td>
                        <td>{car.year}</td>
                        <td>{car.horses} л.с</td>
                        <td>
                            <p
                                style={{cursor: "pointer", minHeight: 20}}
                                onClick={() => navigate(CAR_ROUTE + '/' + car.id)}
                            >
                                {car.mileage > 100 ? car.vin : <span style={{color: '#888'}}>(скрыт)</span>}
                            </p>
                        </td>
                        <td>{car.mileage}</td>
                        <td>
                            <div>{'С ' + format(new Date(reserve.start_date), 'dd.MM.yyyy HH:mm')}</div>
                            <div>{'До ' + format(new Date(reserve.end_date), 'dd.MM.yyyy HH:mm')}</div>
                        </td>
                        <td>
                            {reserve.status === 'booked' && <span style={{color: '#0f0'}}>Активна</span>}
                            {reserve.status === 'expired' && <span style={{color: '#f00'}}>Истекла</span>}
                            {reserve.status === 'completed' && <span style={{color: '#0af'}}>Завершена</span>}
                        </td>
                        <td className="text-center align-middle">
                            <div className="d-flex justify-content-center align-items-center gap-2">
                                <OverlayTrigger placement="top" overlay={<Tooltip>Изменить</Tooltip>}>
                                    <div
                                        onClick={() => handleEditClick(car, reserve)}
                                        style={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: '50%',
                                            backgroundColor: reserve.status === 'booked' ? '#ffc107' : '#666',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: reserve.status === 'booked' ? 'pointer' : 'not-allowed',
                                            opacity: reserve.status === 'booked' ? 1 : 0.4,
                                            pointerEvents: reserve.status === 'booked' ? 'auto' : 'none',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={e => {
                                            if (reserve.status === 'booked') e.currentTarget.style.transform = 'scale(1.1)';
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.transform = 'scale(1)';
                                        }}
                                    >
                                        <img src={edit_icon} alt="edit" width={18} height={18}/>
                                    </div>
                                </OverlayTrigger>

                                <OverlayTrigger placement="top" overlay={<Tooltip>Отменить</Tooltip>}>
                                    <div
                                        onClick={() => handleDeleteClick(car, reserve)}
                                        style={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: '50%',
                                            backgroundColor: reserve.status === 'booked' ? '#f8f9fa' : '#666',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: reserve.status === 'booked' ? 'pointer' : 'not-allowed',
                                            opacity: reserve.status === 'booked' ? 1 : 0.4,
                                            pointerEvents: reserve.status === 'booked' ? 'auto' : 'none',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={e => {
                                            if (reserve.status === 'booked') e.currentTarget.style.transform = 'scale(1.1)';
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.transform = 'scale(1)';
                                        }}
                                    >
                                        <img src={del_icon} alt="delete" width={18} height={18}/>
                                    </div>
                                </OverlayTrigger>
                            </div>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>
        </Container>
    );
});

export default OrderPage;
