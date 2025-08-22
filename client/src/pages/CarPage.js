import React, {useContext, useEffect, useState} from 'react';
import {Button, Col, Container, Row, Spinner, Table} from "react-bootstrap";
import Image from "react-bootstrap/Image";
import {Context} from "../index";
import AcceptReserve from "../components/modals/AcceptReserve";
import {useParams} from "react-router-dom";
import {fetchMaintenancesForCar} from "../http/maintenanceAPI";
import {fetchBrands} from "../http/brandAPI";
import {fetchParts} from "../http/partAPI";
import {fetchCars, fetchOneCar} from "../http/carAPI";
import edit_icon from "../assets/edit_icon.png"
import del_icon from "../assets/del_icon.png"
import ChangeMaintenance from "../components/modals/ChangeMaintenance";
import DeleteMaintenance from "../components/modals/DeleteMaintenance";
import {observer} from "mobx-react-lite";
import {fetchModels} from "../http/modelAPI";
import {fetchReservesForCar, fetchReservesForUser} from "../http/reserveAPI";
import {fetchGenerations} from "../http/generationAPI";
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import {useNavigate} from 'react-router-dom';
import {CATALOG_ROUTE} from "../utils/consts";

dayjs.locale('ru');

const handlebarTranslations = {
    left: "Левый",
    right: "Правый"
};

const bodyTranslations = {
    sedan: "Седан",
    hatchback: "Хэтчбек",
    universal: "Универсал",
    coupe: "Купе",
    cabriolet: "Кабриолет",
    minivan: "Минивэн",
    suv: "Внедорожник"
};

const transmissionTranslations = {
    automatic: "АКПП",
    robot: "РКПП",
    variate: "CVT",
    manual: "МКПП"
};

const wheelTranslations = {
    front: "Передний",
    back: "Задний",
    all: "Полный"
};

const fuelTranslations = {
    petrol: "Бензин",
    diesel: "Дизель",
    hybrid: "Гибрид",
    electric: "Электричество"
};


const CarPage = observer(() => {
    const {user, brand, part, model, generation, reserve} = useContext(Context);
    const [reserveVisible, setReserveVisible] = useState(false);
    const [carMaintenance, setCarMaintenance] = useState([]);
    const navigate = useNavigate()


    const [car_item, setCar] = useState({});

    const [selectedMaintenance, setSelectedMaintenance] = useState(null);
    const [changeMaintenanceVisible, setChangeMaintenanceVisible] = useState(false);
    const [deleteMaintenanceVisible, setDeleteMaintenanceVisible] = useState(false);

    const [dataChanged, setDataChanged] = useState(false); // Состояние для отслеживания изменений в данных

    const {id} = useParams();

    useEffect(() => {
        fetchOneCar(id).then(data => {
            if (data.status === 'sold' && (!user.isAuth || !user.isAdmin)) {
                // перенаправляем или показываем сообщение
                navigate(CATALOG_ROUTE); // или navigate('/not-found')
            } else {
                setCar(data);
            }
        });
    }, [id, user]);

    useEffect(() => {
        fetchBrands().then(data => brand.setBrands(data));
        fetchModels().then(data => model.setModels(data));
        fetchGenerations().then(data => generation.setGenerations(data));
        fetchMaintenancesForCar(id).then(setCarMaintenance);
        fetchParts().then(data => part.setParts(data));

        if (user.isAuth) {
            fetchReservesForCar(id).then(data => reserve.setReservesForCar(data));
            fetchReservesForUser(user.id).then(data => reserve.setReservesForUser(data));
        } else {
            // если не авторизован — сбрасываем в MobX
            reserve.setReservesForCar([]);
            reserve.setReservesForUser([]);
        }

        setDataChanged(false);
    }, [id, brand, part, dataChanged, reserve, car_item, user, generation]);


    if (!car_item.id) {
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
    const handleEditClick = (maintenance) => {
        setChangeMaintenanceVisible(true); // Показать модальное окно изменения информации о машине
        setSelectedMaintenance(maintenance); // Сохранить выбранную машину в состоянии
    };
    const handleDeleteClick = (maintenance) => {
        setDeleteMaintenanceVisible(true); // Показать модальное окно изменения информации о машине
        setSelectedMaintenance(maintenance); // Сохранить выбранную машину в состоянии
    };

    const handleMaintenanceChanged = () => {
        setDataChanged(!dataChanged); // Обновляем состояние для вызова useEffect
    };

    const formatVin = (vin) => {
        if (vin.length <= 6) {
            return vin;
        }
        const firstPart = vin.substring(0, 3);
        const lastPart = vin.substring(vin.length - 3);
        const stars = '*'.repeat(vin.length - 6);
        return `${firstPart}${stars}${lastPart}`;
    };

    const handleDataChanged = () => {
        setDataChanged(!dataChanged); // Обновляем состояние для вызова useEffect
    };


    return (

        <Container className=" mt-4">

            <Row className="justify-content-between">
                <Col md={4}>
                    <h2 style={{color: 'white'}}>{brand.getBrandTitleById(car_item.brand_id) + ' ' + model.getModelTitleById(car_item.model_id) + ' ' + generation.getGenerationTitleById(car_item.generation_id)} </h2>
                    <h2 style={{color: 'white'}} className={"mt-2"}>{car_item.price.toLocaleString('ru-RU', {
                        style: 'currency',
                        currency: 'RUB',
                        maximumFractionDigits: 0
                    })}
                    </h2>
                    <h2 style={{color: 'white'}} className={"mt-2"}>Характеристики</h2>
                    <p style={{color: 'white'}}>Год производства:{" " + car_item.year}</p>
                    <p style={{color: 'white'}}>Мощность двигателя (л.с.):{" " + car_item.horses}</p>
                    {car_item.mileage > 100 && (
                        <p style={{color: 'white'}}>
                            Vin номер: {user?.isAuth ? car_item.vin : formatVin(car_item.vin)}
                        </p>
                    )}
                    <p style={{color: 'white'}}>Пробег:{" " + car_item.mileage + ' км'}</p>
                    <p style={{color: 'white'}}>Объем двигателя:{" " + car_item.capacity + ' см³'}</p>
                    <p style={{color: 'white'}}>Руль:{" " + handlebarTranslations[car_item.handlebar]}</p>
                    <p style={{color: 'white'}}>Кузов:{" " + bodyTranslations[car_item.body]}</p>
                    <p style={{color: 'white'}}>Коробка
                        передач:{" " + transmissionTranslations[car_item.transmission]}</p>
                    <p style={{color: 'white'}}>Привод:{" " + wheelTranslations[car_item.wheel]}</p>
                    <p style={{color: 'white'}}>Топливо:{" " + fuelTranslations[car_item.fuel]}</p>
                    <p style={{color: 'white'}}>Описание:{" " + car_item.description}</p>

                    {user.isAuth && !user.isAdmin && car_item && (
                        <Button
                            className="mb-3"
                            style={{
                                width: "100%",
                                backgroundColor: '#FF6B00',
                                color: '#000000',
                                border: 'none',
                                fontWeight: 'bold',
                                letterSpacing: '0.5px'
                            }}
                            onClick={() => setReserveVisible(true)}
                        >
                            Записаться на тест–драйв
                        </Button>
                    )}
                    <AcceptReserve show={reserveVisible} onHide={() => {
                        setReserveVisible(false)
                    }} user_id={user.id} car_item={car_item} onSubmit={handleDataChanged}/>
                    {selectedMaintenance && <ChangeMaintenance
                        show={changeMaintenanceVisible}

                        onHide={() => {
                            setChangeMaintenanceVisible(false)
                        }}
                        maintenance_item={selectedMaintenance}
                        onChangeMaintenance={handleEditClick}
                        car_item={car_item}
                        onDataChanged={handleMaintenanceChanged}/>}
                    {selectedMaintenance && <DeleteMaintenance
                        show={deleteMaintenanceVisible}
                        onHide={() => {
                            setDeleteMaintenanceVisible(false)
                        }}
                        maintenance_item={selectedMaintenance}
                        onDeleteMaintenance={handleDeleteClick}
                        onDataChanged={handleMaintenanceChanged}/>}

                </Col>
                <Col md={8}>
                    <Image style={{width: "100%", borderRadius: 10}}
                           src={process.env.REACT_APP_API_URL + car_item.img}/>
                </Col>
            </Row>
            <Row className="mt-4">
                <h2 style={{color: 'white', textAlign: "center"}}>История обслуживания</h2>
                <Table style={{border: "1px solid white"}} responsive="sm">
                    <thead>
                    <tr>
                        <th style={{color: 'white', backgroundColor: "transparent"}}>#</th>
                        <th style={{color: 'white', backgroundColor: "transparent"}}>Деталь</th>
                        <th style={{
                            color: 'white',
                            backgroundColor: "transparent",
                            textAlign: 'center'
                        }}>Количество
                        </th>
                        <th style={{color: 'white', backgroundColor: "transparent", textAlign: 'center'}}>Цена за
                            единицу
                        </th>
                        <th style={{color: 'white', backgroundColor: "transparent", textAlign: 'center'}}>Итого</th>
                        {user.isAdmin ? <th style={{backgroundColor: "transparent"}}>
                            <div className="d-flex justify-content-center align-items-center" style={{color: 'white'}}>
                                Действия
                            </div>
                        </th> : null}
                    </tr>
                    </thead>
                    <tbody>
                    {carMaintenance
                        .filter(maintenance => maintenance.parts && maintenance.parts.length > 0)
                        .map((maintenance, index) => (
                            <React.Fragment key={maintenance.id}>
                                <tr>
                                    <td
                                        colSpan={user.isAdmin ? 5 : 6}
                                        style={{
                                            backgroundColor: "#2c2c2c",
                                            color: "#FF6B00",
                                            fontWeight: "bold",
                                            fontSize: "1rem",
                                            padding: "10px",
                                            borderTop: "1px solid #fff"
                                        }}
                                    >
                                        🛠 Обслуживание от {dayjs(maintenance.install_date).format('DD.MM.YYYY HH:mm')}
                                    </td>
                                    {user.isAdmin && (
                                        <td style={{
                                            verticalAlign: 'middle',
                                            backgroundColor: "#2c2c2c",
                                            color: "#FF6B00",
                                            fontWeight: "bold",
                                            fontSize: "1rem",
                                            padding: "10px",
                                            borderTop: "1px solid #fff"
                                        }}>
                                            <div className="d-flex justify-content-center align-items-center">
                                                <img
                                                    style={{cursor: 'pointer', marginRight: 12}}
                                                    width={26}
                                                    src={edit_icon}
                                                    onClick={() => handleEditClick(maintenance)}
                                                />
                                                <img
                                                    style={{cursor: 'pointer'}}
                                                    width={26}
                                                    src={del_icon}
                                                    onClick={() => handleDeleteClick(maintenance)}
                                                />
                                            </div>
                                        </td>
                                    )}
                                </tr>

                                {maintenance.parts.map((part, partIndex) => {
                                    const quantity = part.maintenance_part.quantity;
                                    const price = part.maintenance_part.priceAtInstall;
                                    const total = quantity * price;

                                    return (
                                        <tr key={`${maintenance.id}-${part.id}`}>
                                            <td style={{
                                                color: 'white',
                                                backgroundColor: "transparent"
                                            }}>{partIndex + 1}</td>
                                            <td style={{
                                                color: 'white',
                                                backgroundColor: "transparent"
                                            }}>{part.name}</td>
                                            <td style={{
                                                color: 'white',
                                                backgroundColor: "transparent",
                                                textAlign: 'center',
                                                verticalAlign: 'middle'
                                            }}>{quantity}</td>
                                            <td style={{
                                                color: 'white',
                                                backgroundColor: "transparent",
                                                textAlign: 'center',
                                                verticalAlign: 'middle'
                                            }}>
                                                {price.toLocaleString('ru-RU', {
                                                    style: 'currency',
                                                    currency: 'RUB',
                                                    maximumFractionDigits: 0
                                                })}
                                            </td>
                                            <td style={{
                                                color: 'white',
                                                backgroundColor: "transparent",
                                                textAlign: 'center',
                                                verticalAlign: 'middle'
                                            }}>
                                                {total.toLocaleString('ru-RU', {
                                                    style: 'currency',
                                                    currency: 'RUB',
                                                    maximumFractionDigits: 0
                                                })}
                                            </td>

                                        </tr>
                                    );
                                })}
                            </React.Fragment>
                        ))}
                    </tbody>
                </Table>
            </Row>


        </Container>
    );
});

export default CarPage;