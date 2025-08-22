import React, {useContext, useEffect} from 'react';
import {Col, Container, Row} from "react-bootstrap";
import FilterBar from "../components/FilterBar";
import CarList from "../components/CarList";
import {observer} from "mobx-react-lite";
import {Context} from "../index";
import {fetchParts} from "../http/partAPI";

const Catalog = observer( () => {

    const {part} = useContext(Context);

    useEffect(() => {
        fetchParts().then(data => part.setParts(data))
    }, [part]);

    return (
        <Container style={{ paddingTop: "20px"}}>
            <Row>
                <Col lg={3} md={12} className={"mb-4 "}>
                    <FilterBar/>
                </Col>
                <Col lg={9} md={12}>
                    <CarList/>
                </Col>
            </Row>
        </Container>
    );
});

export default Catalog;