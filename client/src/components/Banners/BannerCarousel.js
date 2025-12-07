import React from 'react';
import { Carousel } from "react-bootstrap";
import './BannerCarousel.css';

const BannerCarousel = ({ banners }) => {
    return (
        <Carousel controls={true} indicators={true} interval={3000} className="mb-2 mt-3">
            {banners.map((banner, index) => (
                <Carousel.Item key={index}>
                    <img
                        className="d-block w-100"
                        src={banner}
                        alt={`Banner ${index + 1}`}
                    />
                </Carousel.Item>
            ))}
        </Carousel>
    );
};

export default BannerCarousel;
