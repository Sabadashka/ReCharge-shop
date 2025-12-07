import React, { useState, useEffect, useRef } from "react";
import { Form, Button } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import { quickSearchDevices } from "../../http/deviceAPI";
import './NavBarStyles.css';

const SearchBar = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [isFocused, setIsFocused] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const searchRef = useRef();
    const inputRef = useRef();

    useEffect(() => {
        if (!searchQuery.trim()) {
            setSuggestions([]);
            return;
        }

        let active = true;

        const handler = setTimeout(async () => {
            setLoading(true);
            setSuggestions([]);
            try {
                const results = await quickSearchDevices(searchQuery);
                if (active) setSuggestions(results);
            } catch (err) {
                console.error("Помилка швидкого пошуку:", err);
            } finally {
                if (active) setLoading(false);
            }
        }, 300);

        return () => {
            clearTimeout(handler);
            active = false;
        };
    }, [searchQuery]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setIsFocused(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (device) => {
        setSearchQuery(device.name);
        setSuggestions([]);
        navigate(`/device/${device.id}`);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
        }
    };

    return (
        <div ref={searchRef} className="search-container">
            <Form className="search-form" onSubmit={handleSubmit}>
                <Form.Control
                    ref={inputRef}
                    type="search"
                    placeholder="Пошук товарів"
                    aria-label="Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                />

                <Button variant="outline-success" type="submit">
                    <FontAwesomeIcon icon={faSearch} />
                </Button>
            </Form>

            {loading && <div className="loading-spinner"></div>}

            {isFocused && suggestions.length > 0 && inputRef.current && (
                <ul
                    className="suggestions-list"
                    style={{ width: inputRef.current.offsetWidth }} // ширина списку = ширина інпуту
                >
                    {suggestions.map((device) => {
                        const mainImage = device.images && device.images.length > 0 ? device.images[0] : null;
                        return (
                            <li
                                key={device.id}
                                onClick={() => handleSelect(device)}
                                className="suggestion-item"
                            >
                                <div className="suggestion-left">
                                    {mainImage && (
                                        <img
                                            src={`${process.env.REACT_APP_API_URL}${mainImage}`}
                                            alt={device.name}
                                            className="suggestion-image"
                                        />
                                    )}
                                    <span className="suggestion-name">{device.name}</span>
                                </div>
                                {device.price && (
                                    <span className="suggestion-price">
                                        {device.price.toLocaleString()}₴
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default SearchBar;
