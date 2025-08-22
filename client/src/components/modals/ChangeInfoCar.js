import React, {useContext, useEffect, useState} from 'react';
import {Button, Form, Modal} from "react-bootstrap";
import {Context} from "../../index";
import {updateCar} from "../../http/carAPI";
import {fetchModelsForBrand} from "../../http/modelAPI";
import {fetchGenerationsForModel} from "../../http/generationAPI";
import {observer} from "mobx-react-lite";
import {toast} from "react-toastify";
import Select from 'react-select';

const ChangeInfoCar = observer(({show, onHide, car_change, onCarChanged}) => {
    const {car, brand, model, generation} = useContext(Context);
    const [selectedStatus, setSelectedStatus] = useState(car_change.status);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [selectedModel, setSelectedModel] = useState(null);
    const [selectedGeneration, setSelectedGeneration] = useState(null);
    const [price, setPrice] = useState(car_change.price);
    const [year, setYear] = useState(car_change.year);
    const [horses, setHorses] = useState(car_change.horses);
    const [vin, setVin] = useState(car_change.vin);
    const [mileage, setMileage] = useState(car_change.mileage);
    const [capacity, setCapacity] = useState(car_change.capacity || '');
    const [handlebar, setHandlebar] = useState(car_change.handlebar || '');
    const [body, setBody] = useState(car_change.body || '');
    const [transmission, setTransmission] = useState(car_change.transmission || '');
    const [wheel, setWheel] = useState(car_change.wheel || '');
    const [fuel, setFuel] = useState(car_change.fuel || '');
    const [description, setDescription] = useState(car_change.description || '');
    const [file, setFile] = useState(null);

    const brandOptions = brand.brands.map(b => ({value: b.id, label: b.title}));
    const modelOptions = model.modelsForBrand.map(m => ({value: m.id, label: m.title}));
    const generationOptions = generation.generationsForModel.map(g => ({
        value: g.id,
        label: `${g.title} (${g.start_year}–${g.end_year})`,
        start: g.start_year,
        end: g.end_year
    }));

    const currentYear = new Date().getFullYear();

    useEffect(() => {
        if (show) {
            const initValues = async () => {
                const initBrand = brand.brands.find(b => b.id === car_change.brand_id);
                if (initBrand) setSelectedBrand({value: initBrand.id, label: initBrand.title});

                const models = await fetchModelsForBrand(car_change.brand_id);
                model.setModelsForBrand(models);
                const initModel = models.find(m => m.id === car_change.model_id);
                if (initModel) setSelectedModel({value: initModel.id, label: initModel.title});

                const gens = await fetchGenerationsForModel(car_change.model_id);
                generation.setGenerationsForModel(gens);
                const initGen = gens.find(g => g.id === car_change.generation_id);
                if (initGen) {
                    setSelectedGeneration({
                        value: initGen.id,
                        label: `${initGen.title} (${initGen.start_year}–${initGen.end_year})`,
                        start: initGen.start_year,
                        end: initGen.end_year
                    });
                }
            };
            initValues();
        }
    }, [show, car_change]);

    const handleBrandChange = async (option) => {
        setSelectedBrand(option);
        setSelectedModel(null);
        setSelectedGeneration(null);
        if (option) {
            const models = await fetchModelsForBrand(option.value);
            model.setModelsForBrand(models);
        } else {
            model.setModelsForBrand([]);
            generation.setGenerationsForModel([]);
        }
    };

    const handleModelChange = async (option) => {
        setSelectedModel(option);
        setSelectedGeneration(null);
        if (option) {
            const gens = await fetchGenerationsForModel(option.value);
            generation.setGenerationsForModel(gens);
        } else {
            generation.setGenerationsForModel([]);
        }
    };

    const handleGenerationChange = (option) => {
        setSelectedGeneration(option);
    };

    const handleKeyDown = (e) => {
        if (["-", "e", "E", "+", "/", "*", ",", "."].includes(e.key)) {
            e.preventDefault();
        }
    };

    const handleKeyDownVin = (e) => {
        if (["-", "+", "/", "*"].includes(e.key)) {
            e.preventDefault();
        }
    };

    const statusOptions = [
        {value: 'available', label: 'в наличии', color: '#198754'}, // зелёный
        {value: 'sold', label: 'продан', color: '#dc3545'}           // красный
    ];

    const customStyles = {
        option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isSelected
                ? state.data.color
                : state.isFocused
                    ? '#f8f9fa'
                    : 'white',
            color: state.isSelected ? 'white' : 'black',
            padding: 10
        }),
        singleValue: (provided, state) => ({
            ...provided,
            color: state.data.color,
            fontWeight: 'bold'
        })
    };

    const selectFile = e => {
        const selected = e.target.files[0];
        if (!selected) return;
        const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
        if (!validTypes.includes(selected.type)) {
            toast.error("Допустимы только файлы JPEG, PNG или GIF");
            return;
        }
        setFile(selected);
    };

    const isFormValid = selectedBrand && selectedModel && selectedGeneration && price > 0 && year >= 1885 && horses >= 1 && vin.length === 17 && mileage >= 0;

    const editCar = async () => {
        if (!isFormValid) {
            toast.error("Пожалуйста, заполните все поля корректно");
            return;
        }

        if (selectedGeneration && (year < selectedGeneration.start || year > selectedGeneration.end)) {
            toast.error("Год автомобиля не входит в диапазон выбранного поколения");
            return;
        }

        const formData = new FormData();
        formData.append("brand_id", selectedBrand.value);
        formData.append("model_id", selectedModel.value);
        formData.append("generation_id", selectedGeneration.value);
        formData.append("price", price);
        formData.append("year", year);
        formData.append("horses", horses);
        formData.append("vin", vin);
        formData.append("mileage", mileage);
        formData.append("status", selectedStatus);
        if (file) formData.append("img", file);
        if (capacity) formData.append("capacity", capacity);
        if (handlebar) formData.append("handlebar", handlebar);
        if (body) formData.append("body", body);
        if (transmission) formData.append("transmission", transmission);
        if (wheel) formData.append("wheel", wheel);
        if (fuel) formData.append("fuel", fuel);
        if (description) formData.append("description", description);

        try {
            await updateCar(car_change.id, formData);
            toast.success("Данные автомобиля обновлены");
            onCarChanged();
            onHide();
        } catch (e) {
            toast.error(e.response?.data?.message || 'Ошибкаasas при обновлении автомобиля');
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered size="lg" dialogClassName="rounded-4 shadow text-dark">

            <Modal.Header closeButton>
                <Modal.Title>Изменить данные об автомобиле</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group className="mb-3">
                        <Form.Label>Статус</Form.Label>
                        <Select
                            options={statusOptions}
                            value={statusOptions.find(option => option.value === selectedStatus)}
                            onChange={(option) => setSelectedStatus(option.value)}
                            styles={customStyles}
                            placeholder="Выберите статус"
                            isClearable
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Марка</Form.Label>
                        <Select
                            options={brandOptions}
                            value={selectedBrand}
                            onChange={handleBrandChange}
                            placeholder="Выберите марку"
                            isClearable
                            classNamePrefix="react-select"
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Модель</Form.Label>
                        <Select
                            options={modelOptions}
                            value={selectedModel}
                            onChange={handleModelChange}
                            placeholder="Выберите модель"
                            isClearable
                            classNamePrefix="react-select"
                            isDisabled={!selectedBrand}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Поколение</Form.Label>
                        <Select
                            options={generationOptions}
                            value={selectedGeneration}
                            onChange={handleGenerationChange}
                            placeholder="Выберите поколение"
                            isClearable
                            classNamePrefix="react-select"
                            isDisabled={!selectedModel}
                        />
                    </Form.Group>


                    <Form.Group className="mb-2">
                        <Form.Label>Цена</Form.Label>
                        <Form.Control placeholder="Введите цену автомобиля" type="number" min={1} value={price}
                                      onChange={(e) => setPrice(e.target.value)} onKeyDown={handleKeyDown}/>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Год</Form.Label>
                        <Form.Control placeholder="Введите год автомобиля" type="number" min={1885} max={currentYear}
                                      value={year}
                                      onChange={(e) => setYear(e.target.value)} onKeyDown={handleKeyDown}/>
                        {year && year < 1885 &&
                            <div style={{color: 'red', fontSize: '0.85rem'}}>Год должен быть не меньше 1885</div>}
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Мощность (л.с.)</Form.Label>
                        <Form.Control placeholder="Введите мощность (л.с.)" type="number" min={1} value={horses}
                                      onChange={(e) => setHorses(e.target.value)} onKeyDown={handleKeyDown}/>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>VIN</Form.Label>
                        <Form.Control placeholder="Введите VIN номер" value={vin}
                                      onChange={(e) => setVin(e.target.value.toUpperCase())} maxLength={17}
                                      onKeyDown={handleKeyDownVin}/>
                        {vin && vin.length !== 17 &&
                            <div style={{color: 'red', fontSize: '0.85rem'}}>VIN должен содержать ровно 17
                                символов</div>}
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Пробег</Form.Label>
                        <Form.Control placeholder="Введите пробег" type="number" min={0} value={mileage}
                                      onChange={(e) => setMileage(e.target.value)} onKeyDown={handleKeyDown}/>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Объем двигателя (см³)</Form.Label>
                        <Form.Control placeholder="Введите объем" type="number" min={1} value={capacity}
                                      onChange={(e) => setCapacity(e.target.value)} onKeyDown={handleKeyDown}/>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Руль</Form.Label>
                        <Form.Select value={handlebar} onChange={(e) => setHandlebar(e.target.value)}>
                            <option value="">Выберите тип</option>
                            <option value="left">Левый</option>
                            <option value="right">Правый</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Кузов</Form.Label>
                        <Form.Select value={body} onChange={(e) => setBody(e.target.value)}>
                            <option value="">Выберите тип</option>
                            <option value="sedan">Седан</option>
                            <option value="hatchback">Хэтчбек</option>
                            <option value="universal">Универсал</option>
                            <option value="coupe">Купе</option>
                            <option value="cabriolet">Кабриолет</option>
                            <option value="minivan">Минивэн</option>
                            <option value="suv">Внедорожник</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Трансмиссия</Form.Label>
                        <Form.Select value={transmission} onChange={(e) => setTransmission(e.target.value)}>
                            <option value="">Выберите</option>
                            <option value="automatic">Автоматическая</option>
                            <option value="robot">Роботизированная</option>
                            <option value="variate">Вариатор</option>
                            <option value="manual">Механическая</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Привод</Form.Label>
                        <Form.Select value={wheel} onChange={(e) => setWheel(e.target.value)}>
                            <option value="">Выберите</option>
                            <option value="front">Передний</option>
                            <option value="back">Задний</option>
                            <option value="all">Полный</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Топливо</Form.Label>
                        <Form.Select value={fuel} onChange={(e) => setFuel(e.target.value)}>
                            <option value="">Выберите</option>
                            <option value="petrol">Бензин</option>
                            <option value="diesel">Дизель</option>
                            <option value="hybrid">Гибрид</option>
                            <option value="electric">Электричество</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Описание</Form.Label>
                        <Form.Control as="textarea" rows={3} placeholder="Описание автомобиля" value={description}
                                      onChange={(e) => setDescription(e.target.value)}/>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Изображение</Form.Label>
                        <Form.Control type="file" onChange={selectFile}/>
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>Закрыть</Button>
                <Button variant="primary" onClick={editCar} disabled={!isFormValid}>Сохранить</Button>
            </Modal.Footer>
        </Modal>
    );
});

export default ChangeInfoCar;
