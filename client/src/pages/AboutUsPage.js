import React from "react";

const AboutUsPage = () => {
    return (
        <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", padding: "40px 20px" }}>
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
                <div style={{
                    backgroundColor: "white",
                    borderRadius: "12px",
                    padding: "60px 40px",
                    marginBottom: "30px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                    textAlign: "center"
                }}>
                    <h1 style={{
                        fontSize: "42px",
                        fontWeight: "700",
                        color: "#333",
                        marginBottom: "20px"
                    }}>
                        Про нас
                    </h1>
                    <p
                        style={{
                            fontSize: "18px",
                            color: "#666",
                            lineHeight: "1.8",
                            maxWidth: "800px",
                            margin: "0 auto"
                        }}
                    >
                        <strong>ReCharge</strong> — інтернет-магазин комп’ютерної техніки, створений для зручних і швидких покупок.
                        Платформа поєднує широкий вибір якісних пристроїв та інтелектуальну систему підбору — вбудований штучний інтелект допомагає знайти оптимальний товар, порівняти моделі та отримати персональні рекомендації.
                    </p>

                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                    gap: "30px",
                    marginBottom: "30px",
                    textAlign: "center"
                }}>
                    <div style={{
                        backgroundColor: "white",
                        borderRadius: "12px",
                        padding: "40px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                    }}>
                        <div style={{
                            fontSize: "48px",
                            marginBottom: "20px"
                        }}>🎯</div>
                        <h2 style={{
                            fontSize: "24px",
                            fontWeight: "600",
                            color: "#333",
                            marginBottom: "15px"
                        }}>
                            Наша місія
                        </h2>
                        <p style={{
                            fontSize: "16px",
                            color: "#666",
                            lineHeight: "1.6"
                        }}>
                            Робити передові технології доступними для кожного, забезпечуючи високу якість
                            обслуговування та конкурентні ціни на весь асортимент товарів.
                        </p>
                    </div>

                    <div style={{
                        backgroundColor: "white",
                        borderRadius: "12px",
                        padding: "40px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                    }}>
                        <div style={{
                            fontSize: "48px",
                            marginBottom: "20px"
                        }}>👁️</div>
                        <h2 style={{
                            fontSize: "24px",
                            fontWeight: "600",
                            color: "#333",
                            marginBottom: "15px",
                        }}>
                            Наше бачення
                        </h2>
                        <p style={{
                            fontSize: "16px",
                            color: "#666",
                            lineHeight: "1.6"
                        }}>
                            Стати провідним онлайн-магазином комп'ютерної техніки в Україні, де кожен клієнт
                            отримує персональний підхід та професійну консультацію.
                        </p>
                    </div>
                </div>

                <div style={{
                    backgroundColor: "white",
                    borderRadius: "12px",
                    padding: "40px",
                    marginBottom: "30px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                }}>
                    <h2 style={{
                        fontSize: "32px",
                        fontWeight: "600",
                        color: "#333",
                        marginBottom: "30px",
                        textAlign: "center"
                    }}>
                        Чому обирають нас?
                    </h2>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                        gap: "30px",
                        justifyContent: "center",
                        maxWidth: "900px",
                        margin: "0 auto"
                    }}>
                        {[
                            {
                                icon: "🚚",
                                title: "Швидка доставка",
                                text: "Доставка по всій Україні протягом 1-3 днів"
                            },
                            {
                                icon: "💎",
                                title: "Оригінальна продукція",
                                text: "Працюємо тільки з офіційними постачальниками"
                            },
                            {
                                icon: "🛡️",
                                title: "Гарантія якості",
                                text: "Офіційна гарантія на всі товари"
                            },
                            {
                                icon: "💬",
                                title: "Підтримка 24/7",
                                text: "Завжди готові відповісти на ваші питання"
                            },
                            {
                                icon: "💳",
                                title: "Зручна оплата",
                                text: "Готівка, картка, оплата частинами"
                            },
                            {
                                icon: "🎁",
                                title: "Знижки",
                                text: "Регулярні знижки та акційні пропозиції"
                            }
                        ].map((feature, idx) => (
                            <div key={idx} style={{
                                textAlign: "center",
                                padding: "20px"
                            }}>
                                <div style={{
                                    fontSize: "48px",
                                    marginBottom: "15px"
                                }}>
                                    {feature.icon}
                                </div>
                                <h3 style={{
                                    fontSize: "18px",
                                    fontWeight: "600",
                                    color: "#333",
                                    marginBottom: "10px"
                                }}>
                                    {feature.title}
                                </h3>
                                <p style={{
                                    fontSize: "14px",
                                    color: "#666",
                                    lineHeight: "1.6"
                                }}>
                                    {feature.text}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{
                    backgroundColor: "#00b50c",
                    borderRadius: "12px",
                    padding: "50px 40px",
                    textAlign: "center",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                }}>
                    <h2 style={{
                        fontSize: "32px",
                        fontWeight: "600",
                        color: "white",
                        marginBottom: "20px"
                    }}>
                        Готові зробити покупку?
                    </h2>
                    <p style={{
                        fontSize: "18px",
                        color: "white",
                        marginBottom: "30px",
                        opacity: 0.9
                    }}>
                        Переконайтеся в якості нашого сервісу самостійно!
                    </p>
                    <button style={{
                        backgroundColor: "white",
                        color: "#00b50c",
                        border: "none",
                        borderRadius: "8px",
                        padding: "15px 40px",
                        fontSize: "16px",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.3s ease"
                    }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = "scale(1.05)";
                                e.target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = "scale(1)";
                                e.target.style.boxShadow = "none";
                            }}>
                        Перейти до каталогу
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AboutUsPage;