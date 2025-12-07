import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import {FaFacebook, FaInstagram, FaLinkedin, FaTiktok} from 'react-icons/fa';
import { BsTwitterX } from "react-icons/bs";
import { NavLink } from 'react-router-dom';
import '../styles/App.css';
import {ABOUT_US_ROUTE, CONTACT_ROUTE, SHOP_ROUTE} from "../utils/consts";

const Footer = () => {
    return (
        <footer>
            <Container>
                <Row>
                    <Col md={4} className="mb-3">
                        <h5>Контакти</h5>
                        <p>Телефон: +380 (73) 899 91 81</p>
                        <p>Email: support@recharge.com</p>
                    </Col>
                    <Col md={4} className="mb-3">
                        <h5>Швидкі посилання</h5>
                        <NavLink to={SHOP_ROUTE} style={{ textDecoration: 'none', color: 'white' }}>Магазин</NavLink><br />
                        <NavLink to={ABOUT_US_ROUTE} style={{ textDecoration: 'none', color: 'white' }}>Про нас</NavLink><br />
                        <NavLink to={CONTACT_ROUTE} style={{ textDecoration: 'none', color: 'white' }}>Контакти</NavLink>
                    </Col>
                    <Col md={4} className="mb-3">
                        <h5>Соціальні мережі</h5>
                        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-light me-3">
                            <FaFacebook size={24} />
                        </a>
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-light me-3">
                            <FaInstagram size={24} />
                        </a>
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-light me-3">
                            <BsTwitterX size={24} />
                        </a>
                        <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer" className="text-light">
                            <FaTiktok size={24} />
                        </a>
                    </Col>
                </Row>
                <Row>
                    <Col className="text-center">
                        <p>
                            &copy; 2025 <span style={{ color: 'red' }}>Re</span>Charge. Усі права захищені.
                        </p>
                    </Col>
                </Row>
            </Container>
        </footer>
    );
}

export default Footer;
