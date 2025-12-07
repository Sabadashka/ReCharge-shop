import React, { useState, useEffect } from 'react';
import { Range } from 'react-range';
import { observer } from 'mobx-react-lite';

const PriceRangeSlider = ({ deviceStore }) => {
    const [localPriceRange, setLocalPriceRange] = useState(deviceStore._priceRange);

    useEffect(() => {
        setLocalPriceRange(deviceStore._priceRange);
    }, [deviceStore._priceRange]);

    const handlePriceChange = (values) => {
        setLocalPriceRange(values);
    };

    const handlePriceChangeComplete = (values) => {
        deviceStore.setPriceRange(values);
        console.log('Final values:', values);
    };

    return (
        <div className="p-1">
            <h6>Ціна</h6>
            <Range
                step={100}
                min={0}
                max={100000}
                values={localPriceRange}
                onChange={handlePriceChange}
                onFinalChange={handlePriceChangeComplete}
                renderTrack={({ props, children }) => (
                    <div
                        {...props}
                        style={{
                            ...props.style,
                            height: '6px',
                            width: '100%',
                            background: '#ddd',
                            borderRadius: '4px',
                            position: 'relative'
                        }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                height: '6px',
                                background: '#007bff',
                                borderRadius: '4px',
                                left: `${(localPriceRange[0] / 100000) * 100}%`,
                                width: `${((localPriceRange[1] - localPriceRange[0]) / 100000) * 100}%`
                            }}
                        />
                        {children.map((child, index) =>
                            React.cloneElement(child, { key: index })
                        )}
                    </div>
                )}
                renderThumb={({ props }) => {
                    const { key, ...restProps } = props;
                    return (
                        <div
                            {...restProps}
                            style={{
                                ...restProps.style,
                                height: '16px',
                                width: '16px',
                                backgroundColor: '#007bff',
                                borderRadius: '50%',
                                cursor: 'pointer'
                            }}
                        />
                    );
                }}
            />
            <div className="d-flex justify-content-between mt-2">
                <span>{localPriceRange[0]} грн</span>
                <span>{localPriceRange[1]} грн</span>
            </div>
        </div>
    );
};

export default observer(PriceRangeSlider);
