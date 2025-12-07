import React, { useState, useEffect, useContext, useRef } from "react";
import { toast } from "react-toastify";
import { fetchCompareDevices, deleteCompareDevice } from "../http/compareDeviceAPI";
import { Context } from "../index";
import {observer} from "mobx-react-lite";

const CompareProductsPage = observer(() => {
    const { user } = useContext(Context);
    const [types, setTypes] = useState({});
    const [selectedType, setSelectedType] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
    const scrollContainerRef = useRef(null);

    const fetchCompare = async () => {
        try {
            setLoading(true);
            const data = await fetchCompareDevices(user.user.id);
            setTypes(data);
            const firstType = Object.keys(data)[0];
            setSelectedType(firstType || null);
        } catch (err) {
            toast.error("Не вдалося отримати список порівнянь");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompare();
    }, []);

    const handleRemoveDevice = async (deviceId) => {
        try {
            console.log('device', deviceId);
            await deleteCompareDevice(user.user.id, deviceId);
            toast.success("Товар видалено з порівняння");
            await fetchCompare();
        } catch (err) {
            toast.error("Помилка при видаленні товару");
        }
    };

    const scroll = (direction) => {
        if (scrollContainerRef.current) {
            const scrollAmount = 300;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    if (loading) {
        return (
            <div style={{
                padding: "40px",
                textAlign: "center",
                fontSize: "18px",
                color: "#666"
            }}>
                Завантаження...
            </div>
        );
    }

    if (!selectedType || Object.keys(types).length === 0) {
        return (
            <div style={{
                backgroundColor: "#f5f5f5",
                minHeight: "100vh",
                padding: "40px 20px"
            }}>
                <div style={{ maxWidth: "800px", margin: "0 auto" }}>
                    <div style={{
                        backgroundColor: "white",
                        padding: "40px",
                        borderRadius: "12px",
                        textAlign: "center",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                    }}>
                        <div style={{ fontSize: "48px", marginBottom: "20px" }}>📊</div>
                        <h2 style={{ fontSize: "24px", fontWeight: "600", marginBottom: "10px", color: "#333" }}>
                            Список порівняння порожній
                        </h2>
                        <p style={{ fontSize: "16px", color: "#666" }}>
                            Додайте товари для порівняння, натиснувши на іконку ⚖️ на картці товару
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const products = types[selectedType] || [];

    const allCharacteristics = Array.from(
        new Set(
            products.flatMap((p) => p.info?.map((i) => i.title) || [])
        )
    );

    const hasDifference = (char) => {
        const values = products.map(p => {
            const info = p.info?.find(i => i.title === char);
            return info?.description || "-";
        });
        return new Set(values).size > 1;
    };

    const filteredCharacteristics = showDifferencesOnly
        ? allCharacteristics.filter(char => hasDifference(char))
        : allCharacteristics;

    return (
        <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", padding: "40px 20px" }}>
            <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
                <div style={{
                    backgroundColor: "white",
                    padding: "20px 30px",
                    borderRadius: "8px",
                    marginBottom: "30px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                }}>
                    <h1 style={{
                        fontSize: "28px",
                        fontWeight: "600",
                        margin: "0",
                        color: "#333"
                    }}>
                        Порівняння товарів
                    </h1>
                </div>

                <div style={{ marginBottom: "30px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    {Object.keys(types).map((type) => (
                        <button
                            key={type}
                            onClick={() => setSelectedType(type)}
                            style={{
                                padding: "12px 24px",
                                fontSize: "15px",
                                fontWeight: "500",
                                border: selectedType === type ? "2px solid #ff6b35" : "2px solid #e0e0e0",
                                backgroundColor: selectedType === type ? "#fff5f2" : "white",
                                color: selectedType === type ? "#ff6b35" : "#666",
                                borderRadius: "8px",
                                cursor: "pointer",
                                transition: "all 0.3s ease",
                            }}
                        >
                            {type}
                        </button>
                    ))}
                </div>

                {showDifferencesOnly && (
                    <div style={{
                        backgroundColor: "#fff3cd",
                        border: "1px solid #ffc107",
                        borderRadius: "8px",
                        padding: "12px 20px",
                        marginBottom: "20px",
                        fontSize: "14px",
                        color: "#856404"
                    }}>
                        Показано тільки характеристики з відмінностями
                    </div>
                )}

                <div style={{
                    backgroundColor: "white",
                    borderRadius: "8px",
                    overflow: "hidden",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                    position: "relative"
                }}>
                    {/* Left Scroll Button */}
                    {products.length > 2 && (
                        <button
                            onClick={() => scroll('left')}
                            style={{
                                position: "absolute",
                                left: "210px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                zIndex: 20,
                                backgroundColor: "white",
                                border: "2px solid #ff6b35",
                                borderRadius: "50%",
                                width: "50px",
                                height: "50px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                transition: "all 0.3s ease",
                                color: "#ff6b35",
                                fontSize: "24px",
                                fontWeight: "bold"
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.backgroundColor = "#ff6b35";
                                e.target.style.color = "white";
                                e.target.style.transform = "translateY(-50%) scale(1.1)";
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = "white";
                                e.target.style.color = "#ff6b35";
                                e.target.style.transform = "translateY(-50%) scale(1)";
                            }}
                        >
                            ‹
                        </button>
                    )}

                    {products.length > 2 && (
                        <button
                            onClick={() => scroll('right')}
                            style={{
                                position: "absolute",
                                right: "20px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                zIndex: 20,
                                backgroundColor: "white",
                                border: "2px solid #ff6b35",
                                borderRadius: "50%",
                                width: "50px",
                                height: "50px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                transition: "all 0.3s ease",
                                color: "#ff6b35",
                                fontSize: "24px",
                                fontWeight: "bold"
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.backgroundColor = "#ff6b35";
                                e.target.style.color = "white";
                                e.target.style.transform = "translateY(-50%) scale(1.1)";
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = "white";
                                e.target.style.color = "#ff6b35";
                                e.target.style.transform = "translateY(-50%) scale(1)";
                            }}
                        >
                            ›
                        </button>
                    )}

                    <div
                        ref={scrollContainerRef}
                        style={{
                            overflowX: "auto",
                            scrollbarWidth: "thin",
                            scrollbarColor: "#ff6b35 #f0f0f0"
                        }}
                    >
                        <style>{`
                            div::-webkit-scrollbar {
                                height: 8px;
                            }
                            div::-webkit-scrollbar-track {
                                background: #f0f0f0;
                            }
                            div::-webkit-scrollbar-thumb {
                                background: #ff6b35;
                                border-radius: 4px;
                            }
                            div::-webkit-scrollbar-thumb:hover {
                                background: #e55a2b;
                            }
                        `}</style>
                        <table style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            tableLayout: "fixed"
                        }}>
                            <colgroup>
                                <col style={{ width: "200px" }} />
                                {products.map((_, idx) => (
                                    <col key={idx} style={{ width: "280px" }} />
                                ))}
                            </colgroup>

                            <thead>
                            <tr>
                                <th style={{
                                    backgroundColor: "#fafafa",
                                    padding: "20px",
                                    textAlign: "left",
                                    fontWeight: "600",
                                    fontSize: "14px",
                                    color: "#666",
                                    borderBottom: "2px solid #e0e0e0",
                                    borderRight: "2px solid #e0e0e0",
                                    height: "320px",
                                    verticalAlign: "middle",
                                    position: "sticky",
                                    left: 0,
                                    zIndex: 10
                                }}>
                                    Характеристика
                                </th>
                                {products.map((product, idx) => (
                                    <th key={product.id} style={{
                                        backgroundColor: "#fafafa",
                                        padding: "20px",
                                        textAlign: "center",
                                        borderBottom: "2px solid #e0e0e0",
                                        borderRight: idx < products.length - 1 ? "1px solid #e0e0e0" : "none",
                                        height: "320px",
                                        verticalAlign: "middle",
                                        position: "relative"
                                    }}>
                                        <div style={{ position: "relative" }}>
                                            <button
                                                onClick={() => handleRemoveDevice(product.id)}
                                                style={{
                                                    position: "absolute",
                                                    top: "-10px",
                                                    right: "-10px",
                                                    background: "transparent",
                                                    border: "none",
                                                    fontSize: "24px",
                                                    color: "#ff6b35",
                                                    cursor: "pointer",
                                                    padding: "5px",
                                                    lineHeight: 1,
                                                    transition: "transform 0.2s ease"
                                                }}
                                                onMouseEnter={(e) => e.target.style.transform = "scale(1.3)"}
                                                onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
                                            >
                                                ×
                                            </button>
                                            <img
                                                src={
                                                    product.images && product.images.length > 0
                                                        ? `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/${product.images[0]}`
                                                        : "https://via.placeholder.com/150x150?text=Device"
                                                }
                                                alt={product.name}
                                                style={{
                                                    width: "150px",
                                                    height: "150px",
                                                    objectFit: "contain",
                                                    marginBottom: "12px"
                                                }}
                                            />
                                            <div style={{
                                                fontSize: "15px",
                                                fontWeight: "600",
                                                color: "#333",
                                                marginBottom: "6px",
                                                textAlign: "center",
                                                lineHeight: "1.3"
                                            }}>
                                                {product.name}
                                            </div>
                                            {product.rating && (
                                                <div style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: "5px",
                                                    marginBottom: "10px"
                                                }}>
                                                    <span style={{ color: "#ff9800", fontSize: "14px" }}>★</span>
                                                    <span style={{ fontSize: "13px", fontWeight: "500" }}>{product.rating}</span>
                                                </div>
                                            )}
                                            <div style={{ fontSize: "22px", fontWeight: "700", color: "#333" }}>
                                                {product.price} ₴
                                            </div>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                            </thead>

                            <tbody>
                            {filteredCharacteristics.map((char, charIdx) => (
                                <tr key={char}>
                                    <td style={{
                                        padding: "18px 20px",
                                        fontWeight: "500",
                                        fontSize: "14px",
                                        color: "#333",
                                        borderBottom: "1px solid #e0e0e0",
                                        borderRight: "2px solid #e0e0e0",
                                        backgroundColor: charIdx % 2 === 0 ? "white" : "#fafafa",
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 5,
                                        verticalAlign: "middle"
                                    }}>
                                        {char}
                                    </td>
                                    {products.map((product, idx) => {
                                        const info = product.info?.find(i => i.title === char);
                                        const value = info?.description || "-";
                                        return (
                                            <td key={product.id} style={{
                                                padding: "18px 20px",
                                                textAlign: "center",
                                                fontSize: "14px",
                                                color: "#555",
                                                borderBottom: "1px solid #e0e0e0",
                                                borderRight: idx < products.length - 1 ? "1px solid #e0e0e0" : "none",
                                                backgroundColor: charIdx % 2 === 0 ? "white" : "#fafafa",
                                                wordBreak: "break-word",
                                                verticalAlign: "middle"
                                            }}>
                                                {value}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default CompareProductsPage;