import React, { useContext, useEffect, useRef, useState } from 'react';
import { observer } from "mobx-react-lite";
import { Context } from "../index";
import { fetchBrands } from "../http/brandAPI";
import { fetchModelsForBrand } from "../http/modelAPI";
import { fetchGenerationsForModel } from "../http/generationAPI";

const FilterBar = observer(() => {
  const { car, brand, model, generation } = useContext(Context);
  const [brandChoosed, setBrandChoosed] = useState(false);
  const [modelChoosed, setModelChoosed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 991);
  const [collapsed, setCollapsed] = useState(true);
  const contentRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 991);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    car.clearFilters();
    fetchBrands().then(data => brand.setBrands(data));
  }, [car, brand]);

  const handleInputChange = async (e) => {
    const { name, value } = e.target;

    car.setFilters({ ...car.filters, [name]: value });

    if (name === "brand") {
      setBrandChoosed(value !== "");
      if (value !== "") {
        const models = await fetchModelsForBrand(value);
        model.setModelsForBrand(models);
        car.setFilters({ ...car.filters, model: "", generation: "" });
      } else {
        model.setModelsForBrand([]);
        setModelChoosed(false);
        car.setFilters({ ...car.filters, model: "", generation: "" });
      }
    } else if (name === "model") {
      setModelChoosed(value !== "");
      if (value !== "") {
        const gens = await fetchGenerationsForModel(value);
        generation.setGenerationsForModel(gens);
        car.setFilters({ ...car.filters, generation: "" });
      } else {
        generation.setGenerationsForModel([]);
        setModelChoosed(false);
        car.setFilters({ ...car.filters, generation: "" });
      }
    }
  };

  const handleRangeInputChange = (e) => {
    const { name, value } = e.target;
    const parsed = parseInt(value);
    car.setFilters({ ...car.filters, [name]: isNaN(parsed) || value === '' ? '' : parsed });
  };

  const handleKeyDown = (e) => {
    if (["-", "e", "E", "+", "/", "*", ",", "."].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleResetFilters = () => {
    car.clearFilters();
    setBrandChoosed(false);
    setModelChoosed(false);
    document.querySelectorAll('#filter-bar select, #filter-bar input').forEach(input => input.value = '');
  };

  const labelStyle = {
    color: 'white',
    marginTop: '15px',
    marginBottom: '5px',
    fontWeight: 'bold'
  };

  const selectStyle = {
    backgroundColor: "#F0F0F0",
    borderRadius: 6,
    width: "100%",
    border: "none",
    padding: "6px 10px"
  };

  const inputStyle = {
    width: "100%",
    backgroundColor: "#F0F0F0",
    border: "none",
    borderRadius: 6,
    padding: "6px 10px"
  };

  const doubleInput = (nameFrom, nameTo, placeholder, min = 0) => (
    <div style={{ display: 'flex', gap: 10 }}>
      <input name={nameFrom} placeholder={`${placeholder} от`} min={min} type="number"
             style={inputStyle} onChange={handleRangeInputChange} onKeyDown={handleKeyDown} />
      <input name={nameTo} placeholder={`${placeholder} до`} min={min} type="number"
             style={inputStyle} onChange={handleRangeInputChange} onKeyDown={handleKeyDown} />
    </div>
  );

  const filterContent = (
    <div
      id="filter-bar"
      ref={contentRef}
      style={{
        maxHeight: !isMobile || !collapsed ? `${contentRef.current?.scrollHeight || 0}px` : '0px',
        overflow: 'hidden',
        transition: 'max-height 0.5s ease',
      }}
    >
      <h3 style={{ textAlign: 'center', color: 'white', marginBottom: '20px' }}>Фильтр</h3>

      <label style={labelStyle}>Марка:</label>
      <select name="brand" style={selectStyle} onChange={handleInputChange}>
        <option value="">Выберите марку</option>
        {brand.brands.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
      </select>

      {brandChoosed && (
        <>
          <label style={labelStyle}>Модель:</label>
          <select name="model" style={selectStyle} onChange={handleInputChange}>
            <option value="">Выберите модель</option>
            {model.modelsForBrand.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </>
      )}

      {modelChoosed && brandChoosed && (
        <>
          <label style={labelStyle}>Поколение:</label>
          <select name="generation" style={selectStyle} onChange={handleInputChange}>
            <option value="">Выберите поколение</option>
            {generation.generationsForModel.map(g => (
              <option key={g.id} value={g.id}>
                {g.title} ({g.start_year}–{g.end_year})
              </option>
            ))}
          </select>
        </>
      )}

      <label style={labelStyle}>Цена:</label>
      {doubleInput("priceFrom", "priceTo", "₽")}

      <label style={labelStyle}>Год:</label>
      {doubleInput("yearFrom", "yearTo", "год", 1950)}

      <label style={labelStyle}>Пробег:</label>
      {doubleInput("mileageFrom", "mileageTo", "км")}

      <label style={labelStyle}>Мощность (л.с.):</label>
      {doubleInput("horsesFrom", "horsesTo", "л.с.")}

      <label style={labelStyle}>Объем двигателя (см³):</label>
      {doubleInput("capacityFrom", "capacityTo", "см³")}

      <label style={labelStyle}>Руль:</label>
      <select name="handlebar" style={selectStyle} onChange={handleInputChange}>
        <option value="">Выберите</option>
        <option value="left">Левый</option>
        <option value="right">Правый</option>
      </select>

      <label style={labelStyle}>Кузов:</label>
      <select name="body" style={selectStyle} onChange={handleInputChange}>
        <option value="">Выберите</option>
        <option value="sedan">Седан</option>
        <option value="hatchback">Хэтчбек</option>
        <option value="universal">Универсал</option>
        <option value="coupe">Купе</option>
        <option value="cabriolet">Кабриолет</option>
        <option value="minivan">Минивэн</option>
        <option value="suv">Внедорожник</option>
      </select>

      <label style={labelStyle}>Коробка передач:</label>
      <select name="transmission" style={selectStyle} onChange={handleInputChange}>
        <option value="">Выберите</option>
        <option value="automatic">Автоматическая</option>
        <option value="robot">Роботизированная</option>
        <option value="variate">Вариатор</option>
        <option value="manual">Механическая</option>
      </select>

      <label style={labelStyle}>Привод:</label>
      <select name="wheel" style={selectStyle} onChange={handleInputChange}>
        <option value="">Выберите</option>
        <option value="front">Передний</option>
        <option value="back">Задний</option>
        <option value="all">Полный</option>
      </select>

      <label style={labelStyle}>Топливо:</label>
      <select name="fuel" style={selectStyle} onChange={handleInputChange}>
        <option value="">Выберите</option>
        <option value="petrol">Бензин</option>
        <option value="diesel">Дизель</option>
        <option value="hybrid">Гибрид</option>
        <option value="electric">Электричество</option>
      </select>

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button
          onClick={handleResetFilters}
          style={{
            backgroundColor: '#FF6B00',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '10px 20px',
            fontSize: '1rem',
            cursor: 'pointer'
          }}
        >
          Сбросить фильтры
        </button>
      </div>
    </div>
  );

  return (
    <div style={{
      backgroundColor: '#2C2C2C',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      color: 'white',
      fontSize: '0.95rem'
    }}>
      {isMobile && (
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            backgroundColor: '#FF6B00',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            marginBottom: '15px',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <span>{collapsed ? 'Показать фильтры' : 'Скрыть фильтры'}</span>
          <span style={{ transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s ease' }}>▼</span>
        </button>
      )}
      {(!isMobile || true) && filterContent}
    </div>
  );
});

export default FilterBar;