import React, {useContext} from 'react';
import {Card, Col} from "react-bootstrap";
import Image from "react-bootstrap/Image";
import {useNavigate} from 'react-router-dom';
import {CAR_ROUTE} from "../utils/consts";
import {Context} from "../index";
import {observer} from "mobx-react-lite";


// Словари для перевода
const transmissionTranslations = {
    automatic: "АКПП",
    robot: "РКПП",
    variate: "CVT",
    manual: "МКПП"
};

const fuelTranslations = {
    petrol: "бензин",
    diesel: "дизель",
    hybrid: "гибрид",
    electric: "электро"
};

const wheelTranslations = {
    front: "передний",
    back: "задний",
    all: "полный"
};

const CarItem = observer(({car}) => {
    const navigate = useNavigate()
    const {brand, model, generation} = useContext(Context);

    const transmission = transmissionTranslations[car.transmission] || car.transmission;
    const fuel = fuelTranslations[car.fuel] || car.fuel;
    const wheel = wheelTranslations[car.wheel] || car.wheel;

    return (
        <Col md={6} className="mb-3">
            <Card
                onClick={() => navigate(CAR_ROUTE + '/' + car.id)}
                style={{
                    cursor: 'pointer',
                    backgroundColor: "#2C2C2C",
                    borderRadius: "12px",
                    overflow: "hidden",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                    transition: "transform 0.2s ease-in-out"
                }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
                <Image src={process.env.REACT_APP_API_URL + car.img}/>
                <div style={{padding: "12px", color: "white"}}>
                    <div style={{fontWeight: "bold", fontSize: "1.1rem"}}>
                        {brand.getBrandTitleById(car.brand_id)} {model.getModelTitleById(car.model_id)} {generation.getGenerationTitleById(car.generation_id)} ({car.year} г.)
                    </div>
                    <div style={{marginTop: "6px", fontSize: "0.95rem", color: "#ccc"}}>
                        {car.mileage} км, {transmission}, {car.capacity} см³ ({car.horses} л.с.), {fuel}, {wheel}
                    </div>
                    <div style={{marginTop: "10px", fontSize: "1rem", fontWeight: 600, color: "#FF6B00"}}>
                        {car.price.toLocaleString('ru-RU', {
                            style: 'currency',
                            currency: 'RUB',
                            maximumFractionDigits: 0
                        })}
                    </div>
                </div>
            </Card>
        </Col>
    );
});

export default CarItem;