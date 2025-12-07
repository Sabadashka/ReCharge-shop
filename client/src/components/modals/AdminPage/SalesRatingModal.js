import React, { useEffect, useState } from 'react';
import { Modal, Form } from 'react-bootstrap';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import { getSalesRating } from "../../../http/orderAPI";

const COLORS = [
    '#00C49F',
    '#FF8042',
    '#0088FE',
    '#FFBB28',
    '#FF6384',
    '#AA46BE',
    '#36A2EB',
    '#FF5C8D',
    '#4BC0C0',
    '#9966FF',
    '#FF9F40',
    '#22CFCF',
    '#FF4560',
    '#775DD0',
    '#67B7DC'
];

const SalesRatingModal = ({ show, onHide }) => {
    const [data, setData] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [startDate, setStartDate] = useState(dayjs().startOf('month').format('YYYY-MM-DD'));
    const [endDate, setEndDate] = useState(dayjs().format('YYYY-MM-DD'));
    const [topCount, setTopCount] = useState(5);

    useEffect(() => {
        if (show) {
            fetchData();
        }
    }, [show, startDate, endDate, topCount]);

    useEffect(() => {
        if (data.length > 0) {
            const datePoints = data[0].data.map(point => point.date);

            const combinedData = datePoints.map((date, dateIndex) => {
                const dataPoint = { date };

                data.forEach(product => {
                    const productKey = `${product.name}`;
                    dataPoint[productKey] = product.data[dateIndex]?.sales || 0;
                });

                return dataPoint;
            });

            setChartData(combinedData);
        }
    }, [data]);

    const fetchData = async () => {
        try {
            const result = await getSalesRating(topCount, startDate, endDate);
            const salesData = processSalesData(result);
            setData(salesData);
        } catch (error) {
            console.error('Помилка завантаження рейтингу продажів:', error);
        }
    };

    const processSalesData = (sales) => {
        const dateRange = generateDateRange(startDate, endDate);

        const productsData = sales.map((item, index) => {
            const productData = dateRange.map(date => ({
                date,
                sales: 0,
            }));

            let totalSold = 0;
            item.saleDates.forEach(saleDate => {
                const dateString = dayjs(saleDate).format('YYYY-MM-DD');
                if (dateRange.includes(dateString)) {
                    const saleIndex = dateRange.indexOf(dateString);
                    productData[saleIndex].sales += 1;
                    totalSold += 1;
                }
            });

            return {
                name: item.device.name,
                data: productData,
                color: COLORS[index % COLORS.length],
                soldCount: totalSold,
                deviceId: item.deviceId,
            };
        });

        return productsData;
    };

    const generateDateRange = (start, end) => {
        const startDate = dayjs(start);
        const endDate = dayjs(end);
        const range = [];
        let currentDate = startDate;

        while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
            range.push(currentDate.format('YYYY-MM-DD'));
            currentDate = currentDate.add(1, 'day');
        }

        return range;
    };

    const calculateTickCount = () => {
        if (!chartData.length) return 7;

        const days = chartData.length;
        if (days <= 14) return days;
        if (days <= 30) return 10;
        if (days <= 90) return 12;
        return 15;
    };

    return (
        <Modal show={show} onHide={onHide} centered size="xl">
            <Modal.Header className="p-3" closeButton>
                <Modal.Title style={{ fontSize: '36px', fontWeight: 'bold' }}>
                    Перегляд статистики продажів
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4 d-flex flex-column gap-4">

                {/* Налаштування */}
                <div className="d-flex flex-wrap gap-3">
                    <div className="d-flex flex-column">
                        <Form.Label className="mb-1" style={{ fontSize: '18px', fontWeight: 'bold' }}>
                            Початкова дата
                        </Form.Label>
                        <Form.Control
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            style={{ fontSize: '16px' }}
                        />
                    </div>

                    <div className="d-flex flex-column">
                        <Form.Label className="mb-1" style={{ fontSize: '18px', fontWeight: 'bold' }}>
                            Кінцева дата
                        </Form.Label>
                        <Form.Control
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            style={{ fontSize: '16px' }}
                        />
                    </div>

                    <div className="d-flex flex-column">
                        <Form.Label className="mb-1" style={{ fontSize: '18px', fontWeight: 'bold' }}>
                            Показати рейтинг товарів
                        </Form.Label>
                        <Form.Select
                            value={topCount}
                            onChange={(e) => setTopCount(Number(e.target.value))}
                            style={{ fontSize: '16px' }}
                        >
                            <option value="3">До 3 найпопулярніших</option>
                            <option value="5">До 5 найпопулярніших</option>
                            <option value="10">До 10 найпопулярніших</option>
                        </Form.Select>
                    </div>
                </div>

                <div className="d-flex flex-column align-items-center">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={500}>
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tickCount={calculateTickCount()}
                                    tickFormatter={(tick) => dayjs(tick).format('DD.MM')}
                                    interval="preserveStartEnd"
                                    style={{ fontSize: '14px' }}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    style={{ fontSize: '14px' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                        borderRadius: '4px',
                                        boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                                        border: 'none',
                                        fontSize: '16px'
                                    }}
                                    labelFormatter={(label) => `Дата: ${dayjs(label).format('DD.MM.YYYY')}`}
                                />

                                {data.map((product, index) => (
                                    <Line
                                        key={product.deviceId}
                                        type="monotone"
                                        dataKey={product.name}
                                        stroke={product.color}
                                        name={product.name}
                                        dot={{ r: 4, strokeWidth: 2 }}
                                        activeDot={{ r: 6 }}
                                        strokeWidth={3}
                                    />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="d-flex justify-content-center align-items-center p-5 bg-light rounded"
                             style={{width: "100%", height: "300px", fontSize: '20px', fontWeight: 'bold', color: '#666'}}>
                            Немає даних для обраного періоду.
                        </div>
                    )}
                </div>

                <div className="d-flex flex-column gap-3">
                    {data.map((entry, index) => (
                        <div key={entry.deviceId} className="d-flex align-items-center gap-3">
                            <div style={{
                                width: 24,
                                height: 24,
                                backgroundColor: entry.color,
                                borderRadius: '4px'
                            }} />
                            <span style={{ fontSize: '20px', fontWeight: '500' }}>
                                {entry.name} ({entry.soldCount} продажів)
                            </span>
                        </div>
                    ))}
                </div>
            </Modal.Body>
        </Modal>
    );
};

export default SalesRatingModal;