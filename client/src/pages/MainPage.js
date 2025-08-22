import React, {useContext, useEffect, useState} from 'react';
import {Col, Container, Row, Spinner} from "react-bootstrap";
import {observer} from "mobx-react-lite";
import {Context} from "../index";
import {useNavigate} from "react-router-dom";
import Catalog from "./Catalog";
import Footer from "../components/Footer";
import Slider from "react-slick";
import {fetchCars} from "../http/carAPI";
import {fetchModels} from "../http/modelAPI";
import {fetchGenerations} from "../http/generationAPI";
import {fetchBrands} from "../http/brandAPI";


const MainPage = observer(() => {
    const {car, brand, model, generation} = useContext(Context);
    const [isLoading, setIsLoading] = useState(true);

    const navigate = useNavigate();


    useEffect(() => {
        Promise.all([
            fetchCars().then(data => car.setCars(data.rows)),
            fetchBrands().then(data => brand.setBrands(data)),
            fetchModels().then(data => model.setModels(data)),
            fetchGenerations().then(data => generation.setGenerations(data))
        ])
            .then(() => setIsLoading(false))
            .catch(err => {
                console.error("Ошибка загрузки данных:", err);
                setIsLoading(false); // можно и оставить, чтобы спиннер не завис
            });
    }, [car, brand, model, generation]);


    if (isLoading) {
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

    const settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 1, // всегда одна карточка
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 5000,
        arrows: true,
        swipe: true,
        swipeToSlide: true,
        touchMove: true,
        responsive: [
            {
                breakpoint: 768,
                settings: {
                    arrows: false
                }
            }
        ]

    };

    const shuffledCars = [...car.cars]
  .filter(c => c.status === 'available')
  .sort(() => 0.5 - Math.random())
  .slice(0, 5);


    return (
        <Container className="main-page mb-4">
            <h2 className={"d-flex justify-content-center"} style={{
                color: "white",
                fontSize: "clamp(1.5rem, 2.5vw, 2.2rem)",
                fontWeight: "bold",
                padding: "20px 0"
            }}>Информация о компании</h2>

            <Row className="justify-content-center mb-4" style={{gap: "20px", rowGap: "20px"}}>
                <Col xs={12} md={5} style={{
                    backgroundColor: "#1E1E1E",
                    borderRadius: "16px",
                    padding: "20px",
                    color: "white",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                    fontSize: "clamp(0.95rem, 1.5vw, 1.15rem)"
                }}>
                    <h3 style={{fontSize: "clamp(1.1rem, 2vw, 1.5rem)", marginBottom: "15px"}}>🚘 Кто мы?</h3>
                    <p>
                        <b>Мы — команда Boss.</b> С 2014 года мы создаём лучший опыт покупки автомобиля.
                        Мы не просто продаём машины — мы строим доверие. Наша цель —
                        подобрать для клиента не просто авто, а <b>его идеальный транспорт</b>.
                        Более <b>5000 довольных клиентов</b> уже сделали выбор в нашу пользу.
                    </p>
                </Col>

                <Col xs={12} md={5} style={{
                    backgroundColor: "#1E1E1E",
                    borderRadius: "16px",
                    padding: "20px",
                    color: "white",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                    fontSize: "clamp(0.95rem, 1.5vw, 1.15rem)"
                }}>
                    <h3 style={{fontSize: "clamp(1.1rem, 2vw, 1.5rem)", marginBottom: "15px"}}>⭐ Почему вы должны
                        выбрать нас?</h3>
                    <ul style={{paddingLeft: "20px"}}>
                        <li>🔍 <b>Прозрачность:</b> каждый автомобиль проходит техническую проверку.</li>
                        <li>💬 <b>Честность:</b> никаких скрытых условий, только открытые сделки.</li>
                        <li>🚗 <b>Разнообразие:</b> от повседневных авто до премиум-класса.</li>
                        <li>📍 <b>Удобство:</b> интуитивный онлайн-сервис, поддержка на каждом этапе.</li>
                        <li>🛠 <b>Гарантия:</b> мы рядом даже после покупки.</li>
                    </ul>
                </Col>
            </Row>
            <h2 className="text-center mb-4" style={{
                color: "white",
                fontSize: "clamp(1.5rem, 2.5vw, 2.2rem)",
                fontWeight: 600
            }}>Автомобили в продаже</h2>
            <div style={{width: "100%", borderRadius: "16px", marginBottom: "40px"}}>
                <style>
                        {`
                          @media (max-width: 768px) {
                            .slick-arrow {
                              display: none !important;
                            }
                          }
                        `}
                </style>
                <Slider {...settings} >
                    {shuffledCars.map(car => (
                        <div key={car.id} style={{
                            width: "100%",
                            boxSizing: "border-box",
                            padding: "10px"
                        }}>
                            <div
                                onClick={() => navigate(`/car/${car.id}`)}
                                style={{
                                    cursor: "pointer",
                                    width: "100%",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                    backgroundColor: "#1E1E1E",
                                    boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                                    display: "flex",
                                    flexDirection: "column",
                                    color: "white",
                                    transition: "transform 0.2s ease-in-out"
                                }}
                                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.01)"}
                                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                            >
                                <img
                                    src={process.env.REACT_APP_API_URL + car.img}
                                    alt="car"
                                    style={{
                                        width: "100%",
                                        height: "auto",
                                        objectFit: "cover",
                                        display: "block"
                                    }}
                                />
                                <div style={{
                                    padding: "16px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "6px",
                                    fontSize: "clamp(0.9rem, 1.5vw, 1.1rem)"
                                }}>
                                    <h5 style={{margin: 0, fontWeight: 600}}>
                                        {brand.getBrandTitleById(car.brand_id)}{" "}
                                        {model.getModelTitleById(car.model_id)}{" "}
                                        {generation.getGenerationTitleById(car.generation_id)}
                                    </h5>
                                    <p>Год: {car.year}</p>
                                    <p><b>Цена:</b> {car.price} ₽</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </Slider>
            </div>
        </Container>
    );
});

export default MainPage;