import React, {useContext, useEffect, useState} from 'react';
import {
    Button,
    ButtonGroup,
    Container,
    Dropdown,
    Table,
    Row,
    Col,
    Card, Collapse
} from 'react-bootstrap';
import CreateBrand from '../components/modals/CreateBrand';
import CreateCar from '../components/modals/CreateCar';
import CreatePart from '../components/modals/CreatePart';
import ChangeInfoCar from '../components/modals/ChangeInfoCar';
import CreateMaintenance from '../components/modals/CreateMaintenance';
import DeleteCar from '../components/modals/DeleteCar';
import ChangeBrand from '../components/modals/ChangeBrand';
import DeleteBrand from '../components/modals/DeleteBrand';
import ChangePart from '../components/modals/ChangePart';
import DeletePart from '../components/modals/DeletePart';
import CreateModel from '../components/modals/CreateModel';
import ChangeModel from '../components/modals/ChangeModel';
import DeleteModel from '../components/modals/DeleteModel';
import CreateGeneration from '../components/modals/CreateGeneration';
import ChangeGeneration from '../components/modals/ChangeGeneration';
import DeleteGeneration from '../components/modals/DeleteGeneration';
import {Context} from '../index';
import {observer} from 'mobx-react-lite';
import {fetchCars} from '../http/carAPI';
import {fetchBrands} from '../http/brandAPI';
import {fetchModels} from '../http/modelAPI';
import {fetchParts} from '../http/partAPI';
import {fetchGenerations} from '../http/generationAPI';
import {fetchAllReserves, setReserveCompleted} from "../http/reserveAPI";

import edit_icon from '../assets/edit_icon.png';
import del_icon from '../assets/del_icon.png';
import {CAR_ROUTE, LOGIN_ROUTE} from '../utils/consts';
import {useNavigate} from 'react-router-dom';
import {check} from "../http/userAPI";
import {format} from "date-fns";

const Admin = observer(() => {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const {car, brand, model, part, generation} = useContext(Context);
    const [sortKey, setSortKey] = useState(null);
    const [sortAsc, setSortAsc] = useState(true);

    const sortedCars = [...car.cars]
        .filter(car => {
            const matchesVin = car.vin.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === "all" || car.status === statusFilter;
            return matchesVin && matchesStatus;
        })
        .sort((a, b) => {
            // Сначала по статусу: "в наличии" выше "продан"
            if (a.status !== b.status) {
                return a.status === 'available' ? -1 : 1;
            }
            // Далее по выбранному ключу
            if (!sortKey) return 0;
            const valA = a[sortKey];
            const valB = b[sortKey];
            if (typeof valA === 'string') return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
            return sortAsc ? valA - valB : valB - valA;
        });

    const navigate = useNavigate();

    const [modals, setModals] = useState({
        brandVisible: false,
        brandChangeVisible: false,
        brandDeleteVisible: false,
        modelVisible: false,
        modelChangeVisible: false,
        modelDeleteVisible: false,
        carVisible: false,
        partVisible: false,
        partChangeVisible: false,
        partDeleteVisible: false,
        changeVisible: false,
        maintenanceVisible: false,
        deleteVisible: false,
        generationVisible: false,
        generationChangeVisible: false,
        generationDeleteVisible: false,
    });

    const [selectedCar, setSelectedCar] = useState(null);
    const [dataChanged, setDataChanged] = useState(false);
    const [showReserves, setShowReserves] = useState(true);
    const [showCars, setShowCars] = useState(true);
    useEffect(() => {
        const verifyAccess = async () => {
            try {
                const data = await check();
                if (data.role !== "ADMIN") {
                    navigate(LOGIN_ROUTE); // Или куда-то ещё, если нет доступа
                }
            } catch (e) {
                sessionStorage.removeItem('accessToken');
                navigate(LOGIN_ROUTE);
            }
        };

        verifyAccess();
    }, []);

    useEffect(() => {
        fetchBrands().then(data => brand.setBrands(data));
        fetchModels().then(data => model.setModels(data));
        fetchParts().then(data => part.setParts(data));
        fetchCars().then(data => car.setCars(data.rows));
        fetchGenerations().then(data => generation.setGenerations(data));
        setDataChanged(false);
    }, [brand, car, dataChanged, part]);


    const [allReserves, setAllReserves] = useState([]);

    useEffect(() => {
        fetchAllReserves().then(setAllReserves);
    }, [dataChanged]);

    const toggleModal = (key, value) => setModals(prev => ({...prev, [key]: value}));
    const handleEditClick = car => {
        toggleModal('changeVisible', true);
        setSelectedCar(car);
    };
    const handleDeleteClick = car => {
        toggleModal('deleteVisible', true);
        setSelectedCar(car);
    };
    const handleDataChanged = () => setDataChanged(!dataChanged);
    const toggleSort = (key) => {
        if (sortKey === key) {
            if (sortAsc) {
                setSortAsc(false);
            } else {
                setSortKey(null); // сброс
            }
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    return (
        <Container className="py-4">
            <Row className="text-white text-center mb-4">
                <Col>
                    <strong>В наличии:</strong><br/>
                    Кол-во: {car.cars.filter(item => item.status === 'available').length}<br/>
                    Сумма: {
                    car.cars
                        .filter(item => item.status === 'available')
                        .reduce((acc, item) => acc + (item.price || 0), 0)
                        .toLocaleString('ru-RU', {style: 'currency', currency: 'RUB'})
                }
                </Col>
                <Col>
                    <strong>Продано:</strong><br/>
                    Кол-во: {car.cars.filter(item => item.status === 'sold').length}<br/>
                    Сумма: {
                    car.cars
                        .filter(item => item.status === 'sold')
                        .reduce((acc, item) => acc + (item.price || 0), 0)
                        .toLocaleString('ru-RU', {style: 'currency', currency: 'RUB'})
                }
                </Col>
            </Row>
            <h2 className="text-center mb-4" style={{color: '#FF6B00', fontWeight: 'bold'}}>Панель администратора</h2>
            <Row className="mb-3" xs={1} sm={2} md={2} lg={4}>
                {[
                    {label: 'Марка', keys: ['brandVisible', 'brandChangeVisible', 'brandDeleteVisible']},
                    {label: 'Моделя', keys: ['modelVisible', 'modelChangeVisible', 'modelDeleteVisible']},
                    {
                        label: 'Поколения',
                        keys: ['generationVisible', 'generationChangeVisible', 'generationDeleteVisible']
                    },
                    {label: 'Деталя', keys: ['partVisible', 'partChangeVisible', 'partDeleteVisible']}


                ].map((group, i) => (
                    <Col key={i} className="mb-3">
                        <Card className="bg-dark text-white shadow">
                            <Card.Body>
                                <Card.Title
                                    className="text-center mb-3">Управление {group.label.toLowerCase()}ми</Card.Title>
                                <Button variant="outline-light" className="mb-2 w-100"
                                        onClick={() => toggleModal(group.keys[0], true)}>
                                    Добавить
                                </Button>
                                <Button variant="outline-light" className="mb-2 w-100"
                                        onClick={() => toggleModal(group.keys[1], true)}>
                                    Изменить
                                </Button>
                                <Button variant="outline-light" className="w-100"
                                        onClick={() => toggleModal(group.keys[2], true)}>
                                    Удалить
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row className="mb-5 justify-content-center gap-3">
                <Button variant="outline-light" style={{maxWidth: 250}} onClick={() => toggleModal('carVisible', true)}>
                    Добавить автомобиль
                </Button>
                <Button variant="outline-light" style={{maxWidth: 250}}
                        onClick={() => toggleModal('maintenanceVisible', true)}>
                    Добавить запись ТО
                </Button>
            </Row>

            <h4 className="text-white text-center my-4 d-flex justify-content-between align-items-center">
                <span>Все автомобили</span>
                <Button
                    size="sm"
                    variant="outline-light"
                    onClick={() => setShowCars(!showCars)}
                >
                    {showCars ? 'Свернуть' : 'Развернуть'}
                </Button>
            </h4>
            <Collapse in={showCars}>
                <div>
                    <div className="d-flex justify-content-center mb-3 gap-2">
                        <Button variant={statusFilter === "all" ? "light" : "outline-light"}
                                onClick={() => setStatusFilter("all")}>
                            Все ({car.cars.length})
                        </Button>
                        <Button variant={statusFilter === "available" ? "light" : "outline-light"}
                                onClick={() => setStatusFilter("available")}>
                            В наличии ({car.cars.filter(c => c.status === 'available').length})
                        </Button>
                        <Button variant={statusFilter === "sold" ? "light" : "outline-light"}
                                onClick={() => setStatusFilter("sold")}>
                            Продано ({car.cars.filter(c => c.status === 'sold').length})
                        </Button>
                    </div>
                    <input type="text" className="form-control mb-3 w-50 mx-auto" placeholder="Поиск по VIN"
                           onChange={(e) => setSearchQuery(e.target.value)}/>
                    <Table striped bordered hover variant="dark" responsive>
                        <thead>
                        <tr>
                            <th onClick={() => toggleSort('id')}
                                style={{cursor: 'pointer'}}>ID {sortKey === 'id' ? (sortAsc ? '▲' : '▼') : ''}</th>
                            <th>Марка</th>
                            <th>Модель</th>
                            <th>Поколение</th>
                            <th onClick={() => toggleSort('price')}
                                style={{cursor: 'pointer'}}>Цена {sortKey === 'price' ? (sortAsc ? '▲' : '▼') : ''}</th>
                            <th onClick={() => toggleSort('year')}
                                style={{cursor: 'pointer'}}>Год {sortKey === 'year' ? (sortAsc ? '▲' : '▼') : ''}</th>
                            <th onClick={() => toggleSort('horses')}
                                style={{cursor: 'pointer'}}>Мощность {sortKey === 'horses' ? (sortAsc ? '▲' : '▼') : ''}</th>
                            <th>VIN</th>
                            <th onClick={() => toggleSort('mileage')}
                                style={{cursor: 'pointer'}}>Пробег {sortKey === 'mileage' ? (sortAsc ? '▲' : '▼') : ''}</th>
                            <th onClick={() => toggleSort('status')}
                                style={{cursor: 'pointer'}}>Статус {sortKey === 'status' ? (sortAsc ? '▲' : '▼') : ''}</th>
                            <th>Действие</th>
                        </tr>
                        </thead>
                        <tbody>
                        {sortedCars.map(car => (
                            <tr key={car.id}>
                                <td>{car.id}</td>
                                <td>{brand.getBrandTitleById(car.brand_id)}</td>
                                <td>{model.getModelTitleById(car.model_id)}</td>
                                <td>{generation.getGenerationTitleById(car.generation_id)}</td>
                                <td>{car.price.toLocaleString('ru-RU', {style: 'currency', currency: 'RUB'})}</td>
                                <td>{car.year}</td>
                                <td>{car.horses} л.с</td>
                                <td style={{cursor: 'pointer'}}
                                    onClick={() => navigate(CAR_ROUTE + '/' + car.id)}>{car.vin}</td>
                                <td>{car.mileage}</td>
                                <td>
                <span
                    className={`badge rounded-pill ${car.status === 'available' ? 'bg-success' : 'bg-danger'}`}
                >
                  {car.status === 'available' ? 'в наличии' : 'продан'}
                </span>
                                </td>
                                <td>
                                    <img
                                        src={edit_icon}
                                        alt="edit"
                                        width={28}
                                        style={{cursor: 'pointer', marginRight: 6}}
                                        onClick={() => handleEditClick(car)}
                                    />
                                    <img
                                        src={del_icon}
                                        alt="delete"
                                        width={28}
                                        style={{cursor: 'pointer'}}
                                        onClick={() => handleDeleteClick(car)}
                                    />
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </Table>
                </div>
            </Collapse>
            <h4 className="text-white text-center my-4 d-flex justify-content-between align-items-center">
                <span>Записи на тест-драйв</span>
                <Button
                    size="sm"
                    variant="outline-light"
                    onClick={() => setShowReserves(!showReserves)}
                >
                    {showReserves ? 'Свернуть' : 'Развернуть'}
                </Button>
            </h4>
            <Collapse in={showReserves}>
                <div>
                    <Table striped bordered hover variant="dark" responsive>
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Имя</th>
                            <th>Фамилия</th>
                            <th>Телефон</th>
                            <th>Машина</th>
                            <th>Дата</th>
                            <th>Статус</th>
                            <th>Действие</th>
                        </tr>
                        </thead>
                        <tbody>
                        {allReserves.map(r => (
                            <tr key={r.id}>
                                <td>{r.id}</td>
                                <td>{r.user?.first_name || '—'}</td>
                                <td>{r.user?.last_name || '—'}</td>
                                <td>{r.user?.phone || '—'}</td>
                                <td>{r.car?.vin || '—'}</td>
                                <td>
                                    <div>С {format(new Date(r.start_date), 'dd.MM.yyyy HH:mm')}</div>
                                    <div>До {format(new Date(r.end_date), 'dd.MM.yyyy HH:mm')}</div>
                                </td>
                                <td>
        <span className={`badge rounded-pill ${
            r.status === 'booked' ? 'bg-warning text-dark' :
                r.status === 'completed' ? 'bg-primary' :
                    'bg-secondary'
        }`}>
          {r.status}
        </span>
                                </td>
                                <td>
                                    {r.status === 'booked' && (() => {
                                        const now = new Date();
                                        const start = new Date(r.start_date);
                                        const end = new Date(r.end_date);
                                        const endPlus30 = new Date(end.getTime() + 30 * 60 * 1000);

                                        if (now >= start && now <= endPlus30) {
                                            return (
                                                <Button
                                                    size="sm"
                                                    variant="outline-success"
                                                    onClick={async () => {
                                                        await setReserveCompleted(r.id);
                                                        handleDataChanged();
                                                    }}
                                                >
                                                    Завершить
                                                </Button>
                                            );
                                        } else {
                                            return (
                                                <span style={{
                                                    fontSize: '0.85rem',
                                                    color: 'white',
                                                    opacity: 0.6
                                                }}>Недоступно</span>
                                            );
                                        }
                                    })()}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </Table>
                </div>
            </Collapse>

            <CreateBrand show={modals.brandVisible} onHide={() => toggleModal('brandVisible', false)}
                         onBrandChanged={handleDataChanged}/>
            <ChangeBrand show={modals.brandChangeVisible} onHide={() => toggleModal('brandChangeVisible', false)}
                         onBrandChanged={handleDataChanged}/>
            <DeleteBrand show={modals.brandDeleteVisible} onHide={() => toggleModal('brandDeleteVisible', false)}
                         onBrandChanged={handleDataChanged}/>

            <CreateModel show={modals.modelVisible} onHide={() => toggleModal('modelVisible', false)}
                         onModelChanged={handleDataChanged}/>
            <ChangeModel show={modals.modelChangeVisible} onHide={() => toggleModal('modelChangeVisible', false)}
                         onModelChanged={handleDataChanged}/>
            <DeleteModel show={modals.modelDeleteVisible} onHide={() => toggleModal('modelDeleteVisible', false)}
                         onModelChanged={handleDataChanged}/>

            <CreateGeneration show={modals.generationVisible} onHide={() => toggleModal('generationVisible', false)}
                              onGenerationChanged={handleDataChanged}/>
            <ChangeGeneration show={modals.generationChangeVisible}
                              onHide={() => toggleModal('generationChangeVisible', false)}
                              onGenerationChanged={handleDataChanged}/>
            <DeleteGeneration show={modals.generationDeleteVisible}
                              onHide={() => toggleModal('generationDeleteVisible', false)}
                              onGenerationChanged={handleDataChanged}/>

            <CreatePart show={modals.partVisible} onHide={() => toggleModal('partVisible', false)}
                        onPartChanged={handleDataChanged}/>
            <ChangePart show={modals.partChangeVisible} onHide={() => toggleModal('partChangeVisible', false)}
                        onPartChanged={handleDataChanged}/>
            <DeletePart show={modals.partDeleteVisible} onHide={() => toggleModal('partDeleteVisible', false)}
                        onPartChanged={handleDataChanged}/>

            {
                modals.changeVisible && (
                    <ChangeInfoCar show={modals.changeVisible} car_change={selectedCar}
                                   onHide={() => toggleModal('changeVisible', false)} onCarChanged={handleDataChanged}/>
                )
            }

            {
                modals.deleteVisible && (
                    <DeleteCar show={modals.deleteVisible} car_delete={selectedCar}
                               onHide={() => toggleModal('deleteVisible', false)} onCarDeleted={handleDataChanged}/>
                )
            }

            <CreateCar show={modals.carVisible} onHide={() => toggleModal('carVisible', false)}
                       onCarAdded={handleDataChanged}/>
            <CreateMaintenance show={modals.maintenanceVisible}
                               onHide={() => toggleModal('maintenanceVisible', false)}/>
        </Container>
    )
        ;
});

export default Admin;
