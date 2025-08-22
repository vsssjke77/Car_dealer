import React, {useContext, useEffect, useState} from 'react';
import {observer} from "mobx-react-lite";
import {Context} from "../index";
import CarItem from "./CarItem";
import {Row, Spinner} from "react-bootstrap";

import {fetchCars} from "../http/carAPI";
import {fetchModels} from "../http/modelAPI";
import {fetchGenerations} from "../http/generationAPI";

const CarList = observer(() => {
    const {car, model, generation} = useContext(Context);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);


    useEffect(() => {
        Promise.all([
            fetchCars().then(data => car.setCars(data.rows)),
            fetchModels().then(data => model.setModels(data)),
            fetchGenerations().then(data => generation.setGenerations(data))
        ]).then(() => setIsLoading(false));
    }, [car, model, generation]);

    useEffect(() => {
        setCurrentPage(1);
    }, [car.filters]);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    if (isLoading) {
        return (
            <div style={{padding: '60px 0', display: 'flex', justifyContent: 'center'}}>
                <Spinner style={{width: 80, height: 80}} animation={"border"}/>
            </div>
        );
    }

    const filteredCars = car.cars.filter(c => {
        const {
            brand,
            model,
            generation,
            yearFrom,
            yearTo,
            mileageFrom,
            mileageTo,
            priceFrom,
            priceTo,
            horsesFrom,
            horsesTo,
            capacityFrom,
            capacityTo,
            handlebar,
            body,
            transmission,
            wheel,
            fuel,
        } = car.filters;

        const parseRange = (from, to) => {
            const fromValue = from === '' || isNaN(from) ? 0 : parseInt(from);
            const toValue = to === '' || isNaN(to) ? Infinity : parseInt(to);
            return fromValue <= toValue
                ? {from: fromValue, to: toValue}
                : {from: toValue, to: fromValue};
        };

        const isValidYear = (year) => {
            const y = parseInt(year);
            return !isNaN(y) && y >= 1885 && y <= new Date().getFullYear();
        };

        let yearRange = null;
        const hasValidYearFrom = isValidYear(yearFrom);
        const hasValidYearTo = isValidYear(yearTo);

        if (hasValidYearFrom || hasValidYearTo) {
            const from = hasValidYearFrom ? parseInt(yearFrom) : 1885;
            const to = hasValidYearTo ? parseInt(yearTo) : new Date().getFullYear();
            yearRange = from <= to ? {from, to} : {from: to, to: from};
        }

        const mileageRange = parseRange(mileageFrom, mileageTo);
        const priceRange = parseRange(priceFrom, priceTo);
        const horsesRange = parseRange(horsesFrom, horsesTo);
        const capacityRange = parseRange(capacityFrom, capacityTo);

        return c.status === "available" &&
            (!brand || c.brand_id === parseInt(brand)) &&
            (!model || c.model_id === parseInt(model)) &&
            (!generation || c.generation_id === parseInt(generation)) &&
            (!handlebar || c.handlebar === handlebar) &&
            (!body || c.body === body) &&
            (!transmission || c.transmission === transmission) &&
            (!wheel || c.wheel === wheel) &&
            (!fuel || c.fuel === fuel) &&
            (!yearRange || (c.year >= yearRange.from && c.year <= yearRange.to)) &&
            c.capacity >= capacityRange.from && c.capacity <= capacityRange.to &&
            c.mileage >= mileageRange.from && c.mileage <= mileageRange.to &&
            c.price >= priceRange.from && c.price <= priceRange.to &&
            c.horses >= horsesRange.from && c.horses <= horsesRange.to;
    });

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentCars = filteredCars.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredCars.length / itemsPerPage);

    const visiblePages = Array.from({length: totalPages}, (_, i) => i + 1).filter(
        page =>
            page === 1 ||
            page === totalPages ||
            (page >= currentPage - 2 && page <= currentPage + 2)
    );

    return (
        <>
            <Row className="d-flex">
                {currentCars.map(car => (
                    <CarItem key={car.id} car={car}/>
                ))}
                {filteredCars.length === 0 && (
                    <div className="w-100 text-center mt-4">
                        <h4 style={{color: "white"}}>Нет автомобиля соответствующего фильтру</h4>
                    </div>
                )}
            </Row>

            {totalPages > 1 && (
                <div className="w-100 d-flex justify-content-center mt-4">
                    <nav className="overflow-auto" style={{maxWidth: isMobile ? '100%' : 'unset'}}>
                        <ul className="pagination mb-0" style={{backgroundColor: "#1e1e1e", gap: 4}}>
                            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                <button
                                    className="page-link"
                                    style={{backgroundColor: '#FF6B00', color: 'white', border: 'none'}}
                                    onClick={() => setCurrentPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                >
                                    ‹
                                </button>
                            </li>
                            {!isMobile && visiblePages.map((page) => (
                                <li
                                    key={page}
                                    className={`page-item ${page === currentPage ? 'active' : ''}`}
                                >
                                    <button
                                        className="page-link"
                                        onClick={() => setCurrentPage(page)}
                                        style={{
                                            backgroundColor: page === currentPage ? '#FF6B00' : 'transparent',
                                            color: 'white',
                                            border: 'none'
                                        }}
                                    >
                                        {page}
                                    </button>
                                </li>
                            ))}
                            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                <button
                                    className="page-link"
                                    style={{backgroundColor: '#FF6B00', color: 'white', border: 'none'}}
                                    onClick={() => setCurrentPage(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                >
                                    ›
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}
        </>
    );
});

export default CarList;