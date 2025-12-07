import React, {useContext, useEffect, useState} from 'react';
import { observer } from "mobx-react-lite";
import { Context } from "../index";
import ListGroup from 'react-bootstrap/ListGroup';
import {
    FaBoxOpen, FaDesktop, FaGamepad,
    FaHeadphones,
    FaKeyboard, FaLaptop, FaMemory,
    FaMicrochip,
    FaNetworkWired,
    FaPowerOff,
    FaRegHdd,
    FaServer, FaSnowflake, FaSquare, FaVideo
} from "react-icons/fa";
import { CgMouse } from "react-icons/cg";
import { TbDeviceIpad } from "react-icons/tb";
import {useLocation, useNavigate, useParams} from 'react-router-dom';
import { fetchTypes } from "../http/deviceAPI";
import PriceRangeSlider from "./PriceRangeSlider";
import ProgressBarLoadingPageComponent from "./ProgressBarLoadingPageComponent";
import {Spinner} from "react-bootstrap";
import {MdMonitor} from "react-icons/md";
import {BsPc} from "react-icons/bs";


const DeviceTypeBarFilters = observer(() => {
    const { device } = useContext(Context);
    const navigate = useNavigate();

    const location = useLocation();

    const queryParams = new URLSearchParams(location.search);
    const type = queryParams.get('type');


    const [selectedCheckboxes, setSelectedCheckboxes] = useState([]);
    const [brands, setBrands] = useState([]);
    const [selectedBrands, setSelectedBrands] = useState([]);

    useEffect(() => {
        fetchTypes().then(types => {
            const filteredType = types.find(t => t.path === type);
            if (filteredType) {
                device.setTypes([filteredType]);

                const uniqueBrandsMap = new Map();
                filteredType.devices.forEach(device => {
                    if (device.brand && !uniqueBrandsMap.has(device.brand.id)) {
                        uniqueBrandsMap.set(device.brand.id, device.brand);
                    }
                });
                const uniqueBrands = Array.from(uniqueBrandsMap.values());
                setBrands(uniqueBrands);
            }
        });

        setSelectedCheckboxes(device.selectedCheckboxes);
        setSelectedBrands(device.selectedBrands);
    }, [type, device]);

    const getIcon = (typeName) => {
        switch (typeName.toLowerCase()) {
            case 'навушники':
                return <FaHeadphones className="me-2" />;
            case 'клавіатури':
                return <FaKeyboard className="me-2" />;
            case 'миші':
                return <CgMouse className="me-2" />;
            case 'килимки':
                return <TbDeviceIpad className="me-2" />;
            case 'процесори':
                return <FaMicrochip className="me-2" />;
            case 'накопичувачі':
                return <FaRegHdd className="me-2" />;
            case 'материнські плати':
                return <FaServer className="me-2" />;
            case 'мережеві пристрої':
                return <FaNetworkWired className="me-2" />;
            case 'корпуси':
                return <BsPc className="me-2" />;
            case 'блоки живлення':
                return <FaPowerOff className="me-2" />;
            case 'відеокарти':
                return <FaVideo className="me-2" />;
            case 'комп’ютери':
                return <FaDesktop className="me-2" />;
            case 'периферія для геймерів':
                return <FaGamepad className="me-2" />;
            case 'оперативна пам’ять':
                return <FaMemory className="me-2" />;
            case 'охолодження':
                return <FaSnowflake className="me-2" />;
            case 'монітори':
                return <MdMonitor className="me-2" />;
            case 'ноутбуки':
                return <FaLaptop className="me-2" />;
            default:
                return <FaSquare className="me-2 text-muted" />;
        }
    };

    const handleCheckboxChange = (titleId, description, isChecked) => {
        const updatedSelected = isChecked
            ? [...device.selectedCheckboxes, { titleId, description }]
            : device.selectedCheckboxes.filter(item => item.titleId !== titleId || item.description !== description);

        device.setSelectedCheckboxes(updatedSelected);
        setSelectedCheckboxes(updatedSelected);
    };

    const handleSortChange = (e) => {
        device.setSortOrder(e.target.value);
    };

    const handleBrandChange = (brandId, isChecked) => {
        let updatedBrands = [...selectedBrands];

        if (isChecked) {
            updatedBrands.push(brandId);
        } else {
            updatedBrands = updatedBrands.filter(id => id !== brandId);
        }

        device.setSelectedBrands(updatedBrands);
        setSelectedBrands(updatedBrands);
    };


    return (
        <div
            className="d-flex flex-column bg-transparent"
            style={{
                width: '270px',
                borderRight: '1px solid #ddd',
                // marginBottom: '20px',
                boxSizing: 'border-box',
                maxWidth: '100%',
            }}
        >
            <ListGroup>
                {device.types.map(type => (
                    <ListGroup.Item
                        key={type.id}
                        className="d-flex flex-column p-2"
                        style={{
                            cursor: 'pointer',
                            border: 'none',
                            color: "black",
                            fontSize: '1.125rem',
                            backgroundColor: "transparent"
                        }}
                    >
                        <div className="d-flex align-items-center">
                            {getIcon(type.name)}
                            <span className="ms-2">{type.name}</span>
                        </div>

                        <hr />

                        <PriceRangeSlider deviceStore={device} />

                        <ListGroup className="p-1 mt-2">
                            <h6>Сортувати</h6>
                            <select
                                className="form-select"
                                value={device.sortOrder}
                                onChange={handleSortChange}
                            >
                                <option value="asc">Від дешевших</option>
                                <option value="desc">Від дорожчих</option>
                            </select>
                        </ListGroup>

                        <ListGroup className="p-1 mt-2">
                            <h6>Виробник</h6>
                            <ListGroup
                                className="mt-1"
                                style={{
                                    maxHeight: '150px',
                                    overflowY: 'auto',
                                }}
                            >
                                {brands.length > 0 ? (
                                    brands.map((brand, index) => (
                                        <ListGroup.Item
                                            key={index}
                                            className="p-1 d-flex align-items-center ms-3"
                                            style={{
                                                border: 'none',
                                                color: 'black',
                                                fontSize: '0.875rem',
                                                backgroundColor: 'transparent',
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                id={`brand-${brand.id}`}
                                                className="me-2"
                                                onChange={(e) => handleBrandChange(brand.id, e.target.checked)}
                                                checked={selectedBrands.includes(brand.id)}
                                            />
                                            <label htmlFor={`brand-${brand.id}`} style={{ cursor: 'pointer' }}>
                                                {brand.name}
                                            </label>
                                        </ListGroup.Item>
                                    ))
                                ) : (
                                    <ListGroup.Item className="p-1 ms-3" style={{ border: 'none', fontSize: '0.875rem', backgroundColor: 'transparent' }}>
                                        Немає брендів для цього типу.
                                    </ListGroup.Item>
                                )}
                            </ListGroup>
                        </ListGroup>

                        <hr/>

                        <ListGroup>
                            {type.titles
                                .filter(title => title.isVisible)
                                .map(title => (
                                    <ListGroup.Item
                                        key={title.id}
                                        className="d-flex flex-column p-1 mb-2"
                                        style={{
                                            cursor: 'pointer',
                                            border: 'none',
                                            color: "black",
                                            fontSize: '1rem',
                                            backgroundColor: "transparent",
                                        }}
                                    >
                                        <strong>{title.name}</strong>

                                        <ListGroup
                                            className="mt-1 ps-3"
                                            style={{
                                                maxHeight: '150px',
                                                overflowY: 'auto',
                                            }}
                                        >
                                            {title.deviceInfos
                                                .filter((info, index, self) =>
                                                    index === self.findIndex((t) => t.description === info.description)
                                                )
                                                .sort((a, b) => {
                                                    const aNum = parseFloat(a.description);
                                                    const bNum = parseFloat(b.description);
                                                    if (!isNaN(aNum) && !isNaN(bNum)) {
                                                        return bNum - aNum;
                                                    }
                                                    return a.description.localeCompare(b.description);
                                                })
                                                .map((info, index) => {
                                                    const checkboxId = `checkbox-${title.id}-${index}`;
                                                    const isChecked = selectedCheckboxes.some(
                                                        (item) => item.titleId === title.id && item.description === info.description
                                                    );

                                                    return (
                                                        <ListGroup.Item
                                                            key={index}
                                                            className="p-1 d-flex align-items-center"
                                                            style={{
                                                                border: 'none',
                                                                color: 'black',
                                                                fontSize: '0.875rem',
                                                                backgroundColor: 'transparent',
                                                            }}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                id={checkboxId}
                                                                className="me-2"
                                                                style={{ cursor: 'pointer' }}
                                                                checked={isChecked}
                                                                onChange={(e) => handleCheckboxChange(title.id, info.description, e.target.checked)}
                                                            />
                                                            <label htmlFor={checkboxId} className="w-100" style={{ cursor: 'pointer' }}>
                                                                {info.description}
                                                            </label>
                                                        </ListGroup.Item>
                                                    );
                                                })}
                                        </ListGroup>
                                    </ListGroup.Item>
                                ))
                            }
                        </ListGroup>
                    </ListGroup.Item>
                ))}
            </ListGroup>
        </div>
    );
});

export default DeviceTypeBarFilters;
