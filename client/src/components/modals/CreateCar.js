import React, {useContext, useState} from 'react';
import {Button, Form, Modal} from "react-bootstrap";
import {Context} from "../../index";
import {createCar} from "../../http/carAPI";
import {observer} from "mobx-react-lite";
import {fetchModelsForBrand} from "../../http/modelAPI";
import {fetchGenerationsForModel} from "../../http/generationAPI";
import Select from 'react-select';
import {toast} from 'react-toastify';

const CreateCar = observer(({show, onHide, onCarAdded}) => {
    const {brand, model, generation} = useContext(Context);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [selectedModel, setSelectedModel] = useState(null);
    const [selectedGeneration, setSelectedGeneration] = useState(null);
    const [price, setPrice] = useState('');
    const [year, setYear] = useState('');
    const [horses, setHorses] = useState('');
    const [vin, setVin] = useState('');
    const [mileage, setMileage] = useState('');
    const [capacity, setCapacity] = useState('');
    const [handlebar, setHandlebar] = useState('');
    const [body, setBody] = useState('');
    const [transmission, setTransmission] = useState('');
    const [wheel, setWheel] = useState('');
    const [fuel, setFuel] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState(null);

    const currentYear = new Date().getFullYear();


    const brandOptions = brand.brands.map(b => ({value: b.id, label: b.title}));
    const modelOptions = model.modelsForBrand.map(m => ({value: m.id, label: m.title}));
    const generationOptions = generation.generationsForModel.map(g => ({
        value: g.id,
        label: `${g.title} (${g.start_year}–${g.end_year})`
    }));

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

    const selectFile = e => {
        const file = e.target.files[0];
        if (!file) return;

        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            toast.error('Допустимы только изображения форматов JPEG, PNG, GIF');
            return;
        }

        setFile(file);
    };

    const handleKeyDown = (e) => {
        if (["-", "e", "E", "+", "/", "*", ",", "."].includes(e.key)) {
            e.preventDefault();
        }
    };

    const handleClose = () => {
        onHide();
        setSelectedBrand(null);
        setSelectedModel(null);
        setSelectedGeneration(null);
        setPrice('');
        setYear('');
        setHorses('');
        setVin('');
        setMileage('');
        setCapacity('');
        setHandlebar('');
        setBody('');
        setTransmission('');
        setWheel('');
        setFuel('');
        setDescription('');
        setFile(null);
    };

    const isFormValid = selectedBrand && selectedModel && selectedGeneration &&
        +price > 0 && +year >= 1885 && +year <= currentYear && +horses > 0 && vin.length === 17 &&
        +mileage >= 0 && +capacity > 0 &&
        handlebar && body && transmission && wheel && fuel && file;

    const addCar = async () => {
        if (!isFormValid) {
            toast.error("Пожалуйста, заполните все поля корректно.");
            return;
        }

        if (selectedGeneration) {
            const genStart = generation.generationsForModel.find(g => g.id === selectedGeneration.value)?.start_year;
            const genEnd = generation.generationsForModel.find(g => g.id === selectedGeneration.value)?.end_year;

            const numericYear = parseInt(year);

            if (numericYear < genStart || numericYear > genEnd) {
                toast.error(`Год должен быть в пределах поколения: ${genStart}–${genEnd}`);
                return;
            }
        }

        const formData = new FormData();
        formData.append("brand_id", selectedBrand.value);
        formData.append("model_id", selectedModel.value);
        formData.append("generation_id", selectedGeneration.value);
        formData.append("price", price);
        formData.append("year", year);
        formData.append("horses", horses);
        formData.append("vin", vin);
        formData.append("status", 'available');
        formData.append("mileage", mileage);
        formData.append("capacity", capacity);
        formData.append("handlebar", handlebar);
        formData.append("body", body);
        formData.append("transmission", transmission);
        formData.append("wheel", wheel);
        formData.append("fuel", fuel);
        formData.append("description", description);
        formData.append("img", file);

        try {
            await createCar(formData);
            toast.success("Автомобиль успешно добавлен");
            onCarAdded();
            handleClose();
        } catch (e) {
            toast.error(e.response?.data?.message || 'Ошибка при добавлении автомобиля');
        }
    };

    return (
        <Modal show={show} onHide={handleClose} centered size="lg" dialogClassName="rounded-4 shadow text-dark">
            <Modal.Header closeButton>
                <Modal.Title>Добавить новый автомобиль</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group className="mb-3">
                        <Form.Label>Марка</Form.Label>
                        <Select options={brandOptions} value={selectedBrand} onChange={handleBrandChange} isClearable/>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Модель</Form.Label>
                        <Select options={modelOptions} value={selectedModel} onChange={handleModelChange} isClearable
                                isDisabled={!selectedBrand}/>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Поколение</Form.Label>
                        <Select options={generationOptions} value={selectedGeneration} onChange={handleGenerationChange}
                                isClearable isDisabled={!selectedModel}/>
                    </Form.Group>

                    <Form.Control className="mb-3" placeholder="Цена автомобиля" type="number" value={price}
                                  onChange={(e) => setPrice(e.target.value)} onKeyDown={handleKeyDown} min={1}/>
                    <Form.Control
                        className="mb-3"
                        placeholder="Год автомобиля"
                        type="number"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        onKeyDown={handleKeyDown}
                        min={1885}
                        max={currentYear}
                    />
                    {year && parseInt(year) < 1885 && (
                        <div style={{color: 'red', fontSize: '0.85rem'}}>
                            Год должен быть не меньше 1885
                        </div>
                    )}
                    <Form.Control className="mb-3" placeholder="Мощность (л.с.)" type="number" value={horses}
                                  onChange={(e) => setHorses(e.target.value)} onKeyDown={handleKeyDown} min={1}/>

                    <Form.Control className="mb-2" placeholder="VIN номер (17 символов)" value={vin} maxLength={17}
                                  onChange={(e) => setVin(e.target.value.toUpperCase())}/>
                    {vin && vin.length !== 17 &&
                        <div style={{color: 'red', fontSize: '0.9rem'}}>VIN должен содержать ровно 17 символов</div>}

                    <Form.Control className="mb-3" placeholder="Пробег (км)" type="number" value={mileage}
                                  onChange={(e) => setMileage(e.target.value)} onKeyDown={handleKeyDown} min={0}/>
                    <Form.Control className="mb-3" placeholder="Объем двигателя (см³)" type="number" value={capacity}
                                  onChange={(e) => setCapacity(e.target.value)} onKeyDown={handleKeyDown} min={1}/>

                    <Form.Select className="mb-3" value={handlebar} onChange={(e) => setHandlebar(e.target.value)}>
                        <option value="">Тип руля</option>
                        <option value="left">Левый</option>
                        <option value="right">Правый</option>
                    </Form.Select>

                    <Form.Select className="mb-3" value={body} onChange={(e) => setBody(e.target.value)}>
                        <option value="">Кузов</option>
                        <option value="sedan">Седан</option>
                        <option value="hatchback">Хэтчбек</option>
                        <option value="universal">Универсал</option>
                        <option value="coupe">Купе</option>
                        <option value="cabriolet">Кабриолет</option>
                        <option value="minivan">Минивэн</option>
                        <option value="suv">Внедорожник</option>
                    </Form.Select>

                    <Form.Select className="mb-3" value={transmission}
                                 onChange={(e) => setTransmission(e.target.value)}>
                        <option value="">Коробка передач</option>
                        <option value="automatic">Автомат</option>
                        <option value="robot">Робот</option>
                        <option value="variate">Вариатор</option>
                        <option value="manual">Механика</option>
                    </Form.Select>

                    <Form.Select className="mb-3" value={wheel} onChange={(e) => setWheel(e.target.value)}>
                        <option value="">Привод</option>
                        <option value="front">Передний</option>
                        <option value="back">Задний</option>
                        <option value="all">Полный</option>
                    </Form.Select>

                    <Form.Select className="mb-3" value={fuel} onChange={(e) => setFuel(e.target.value)}>
                        <option value="">Топливо</option>
                        <option value="petrol">Бензин</option>
                        <option value="diesel">Дизель</option>
                        <option value="hybrid">Гибрид</option>
                        <option value="electric">Электричество</option>
                    </Form.Select>

                    <Form.Control className="mb-3" as="textarea" rows={3} placeholder="Описание" value={description}
                                  onChange={(e) => setDescription(e.target.value)}/>

                    <Form.Control className="mb-3" type="file" onChange={selectFile}/>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>Закрыть</Button>
                <Button variant="primary" onClick={addCar} disabled={!isFormValid}>Добавить</Button>
            </Modal.Footer>
        </Modal>
    );
});

export default CreateCar;
