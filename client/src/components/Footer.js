import React from 'react';
import { Container, Row, Col } from "react-bootstrap";
import { observer } from "mobx-react-lite";
import { FaTelegramPlane, FaVk } from "react-icons/fa";

const Footer = observer(() => {
    return (
        <div style={{marginTop: "40px", paddingTop: "20px", paddingBottom: "10px" }}>
            <Container>
                <Row className="justify-content-center text-center">
                    <h2
                        style={{
                            color: "white",
                            fontSize: "clamp(1.2rem, 2vw, 1.8rem)",
                            fontWeight: 600,
                            marginBottom: "20px"
                        }}
                    >
                        Мы в соцсетях
                    </h2>
                    <Col xs={12} md={6} className="mb-2">
                        <a
                            href="https://vk.com/ichoosetoliveathrill"
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "white", textDecoration: "none", fontSize: "clamp(1rem, 1.5vw, 1.2rem)" }}
                        >
                            <FaVk style={{ marginRight: "8px" }} />
                            ВКонтакте
                        </a>
                    </Col>
                    <Col xs={12} md={6} className="mb-2">
                        <a
                            href="https://t.me/djv911"
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "white", textDecoration: "none", fontSize: "clamp(1rem, 1.5vw, 1.2rem)" }}
                        >
                            <FaTelegramPlane style={{ marginRight: "8px" }} />
                            Telegram
                        </a>
                    </Col>
                </Row>
                <hr className="border-white" style={{ opacity: 0.3 }} />
                <Row className="text-center">
                    <Col style={{ color: "white", fontSize: "0.9rem" }}>
                        © 2025 «Boss»
                    </Col>
                </Row>
            </Container>
        </div>
    );
});

export default Footer;
