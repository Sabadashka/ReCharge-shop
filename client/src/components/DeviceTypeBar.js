import React, { useContext } from 'react';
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
import {TbCpu, TbDeviceIpad} from "react-icons/tb";
import { useNavigate, useLocation } from 'react-router-dom';
import {SEARCH_ROUTE, TYPE_ROUTE} from "../utils/consts";
import DeviceTypeBarFilters from './DeviceTypeBarFilters';
import {MdDns, MdMonitor} from "react-icons/md";
import {BsPc} from "react-icons/bs";

const DeviceTypeBar = observer(() => {
    const { device } = useContext(Context);
    const navigate = useNavigate();
    const location = useLocation();

    const queryParams = new URLSearchParams(location.search);
    const typeFromUrl = queryParams.get('type');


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

    const handleTypeClick = (type) => {
        device.setSelectedType(type);
        device.setSelectedCheckboxes([]);
        device.setSelectedBrands([]);
        device.setPriceRange([0, 100000]);

        const queryParams = new URLSearchParams(location.search);
        queryParams.set('type', type.path);

        navigate(`${SEARCH_ROUTE}?${queryParams.toString()}`, { replace: true });
    };

    return (
        <div className="d-flex flex-column bg-transparent" style={{
            width: '270px',
            borderRight: '1px solid #ddd',
            marginTop: '20px',
            boxSizing: 'border-box',
            maxWidth: '100%',
        }}>
            {typeFromUrl ? (
                <DeviceTypeBarFilters />
            ) : (
                <ListGroup>
                    {device.types.map(type =>
                        <ListGroup.Item
                            className="d-flex align-items-center p-2"
                            style={{
                                cursor: 'pointer',
                                border: 'none',
                                color: "black",
                                fontSize: '1.125rem',
                                backgroundColor: "transparent"
                            }}
                            active={type.id === device.selectedType?.id}
                            onClick={() => handleTypeClick(type)}
                            key={type.id}
                        >
                            {getIcon(type.name)}
                            <span className="ms-2">{type.name}</span>
                        </ListGroup.Item>
                    )}
                </ListGroup>
            )}
        </div>
    );
});

export default DeviceTypeBar;
