import React, { useState } from "react";
import {FaFacebook, FaInstagram, FaTiktok} from "react-icons/fa";
import {BsTwitterX} from "react-icons/bs";

const ContactPage = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        message: ""
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        alert("Дякуємо за ваше повідомлення! Ми зв'яжемося з вами найближчим часом.");
        setFormData({ name: "", email: "", phone: "", message: "" });
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", padding: "40px 20px" }}>
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
                <div style={{
                    backgroundColor: "white",
                    borderRadius: "12px",
                    padding: "50px 40px",
                    marginBottom: "30px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                    textAlign: "center"
                }}>
                    <h1 style={{
                        fontSize: "42px",
                        fontWeight: "700",
                        color: "#333",
                        marginBottom: "15px"
                    }}>
                        Контакти
                    </h1>
                    <p style={{
                        fontSize: "18px",
                        color: "#666",
                        lineHeight: "1.6"
                    }}>
                        Зв'яжіться з нами зручним для вас способом
                    </p>
                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                    gap: "30px",
                    marginBottom: "30px"
                }}>
                    <div style={{
                        backgroundColor: "white",
                        borderRadius: "12px",
                        padding: "40px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                        textAlign: "center"
                    }}>
                        <div style={{
                            fontSize: "48px",
                            marginBottom: "20px"
                        }}>📞</div>
                        <h3 style={{
                            fontSize: "20px",
                            fontWeight: "600",
                            color: "#333",
                            marginBottom: "15px"
                        }}>
                            Телефон
                        </h3>
                        <p style={{
                            fontSize: "16px",
                            color: "#666",
                            marginBottom: "8px"
                        }}>
                            <a style={{
                                color: "#ff6b35",
                                textDecoration: "none"
                            }}>
                                +380 (73) 899 91 81
                            </a>
                        </p>
                        <p style={{
                            fontSize: "14px",
                            color: "#999"
                        }}>
                            Пн-Пт: 9:00 - 18:00
                        </p>
                    </div>

                    <div style={{
                        backgroundColor: "white",
                        borderRadius: "12px",
                        padding: "40px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                        textAlign: "center"
                    }}>
                        <div style={{
                            fontSize: "48px",
                            marginBottom: "20px"
                        }}>📧</div>
                        <h3 style={{
                            fontSize: "20px",
                            fontWeight: "600",
                            color: "#333",
                            marginBottom: "15px"
                        }}>
                            Email
                        </h3>
                        <p style={{
                            fontSize: "16px",
                            color: "#666",
                            marginBottom: "8px"
                        }}>
                            <a href="mailto:support@recharge.com" style={{
                                color: "#ff6b35",
                                textDecoration: "none"
                            }}>
                                support@recharge.com
                            </a>
                        </p>
                        <p style={{
                            fontSize: "14px",
                            color: "#999"
                        }}>
                            Відповідаємо протягом 24 годин
                        </p>
                    </div>

                    <div
                        style={{
                            backgroundColor: "white",
                            borderRadius: "12px",
                            padding: "40px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                            textAlign: "center"
                        }}
                    >
                        <div
                            style={{
                                fontSize: "48px",
                                marginBottom: "20px"
                            }}
                        >
                            📍
                        </div>

                        <h3
                            style={{
                                fontSize: "20px",
                                fontWeight: "600",
                                color: "#333",
                                marginBottom: "15px"
                            }}
                        >
                            Адреса
                        </h3>

                        <p
                            style={{
                                fontSize: "16px",
                                color: "#666",
                                marginBottom: "8px"
                            }}
                        >
                            м. Львів, вул. Січових Стрільців, 10
                        </p>

                        <p
                            style={{
                                fontSize: "14px",
                                color: "#999"
                            }}
                        >
                            Офіс №7
                        </p>
                    </div>

                </div>

                <div
                    style={{
                        backgroundColor: "white",
                        borderRadius: "12px",
                        padding: "40px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                        textAlign: "center"
                    }}
                >
                    <h2
                        style={{
                            fontSize: "28px",
                            fontWeight: "600",
                            color: "#333",
                            marginBottom: "25px"
                        }}
                    >
                        Ми в соціальних мережах
                    </h2>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            gap: "20px",
                            flexWrap: "wrap"
                        }}
                    >
                        {[
                            {
                                icon: FaFacebook,
                                name: "Facebook",
                                color: "#1877F2",
                                link: "https://facebook.com"
                            },
                            {
                                icon: FaInstagram,
                                name: "Instagram",
                                color: "#E4405F",
                                link: "https://instagram.com"
                            },
                            {
                                icon: BsTwitterX,
                                name: "X",
                                color: "#1DA1F2",
                                link: "https://twitter.com"
                            },
                            {
                                icon: FaTiktok,
                                name: "TikTok",
                                color: "#000000",
                                link: "https://tiktok.com"
                            }
                        ].map((social, idx) => {
                            const Icon = social.icon;
                            return (
                                <a
                                    key={idx}
                                    href={social.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        padding: "12px 25px",
                                        backgroundColor: "#f5f5f5",
                                        borderRadius: "8px",
                                        cursor: "pointer",
                                        transition: "all 0.3s ease",
                                        color: "inherit",
                                        textDecoration: "none"
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = social.color;
                                        e.currentTarget.style.color = "white";
                                        e.currentTarget.style.transform = "translateY(-3px)";
                                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = "#f5f5f5";
                                        e.currentTarget.style.color = "inherit";
                                        e.currentTarget.style.transform = "translateY(0)";
                                        e.currentTarget.style.boxShadow = "none";
                                    }}
                                >
                                    <Icon size={24} />
                                    <span style={{ fontSize: "16px", fontWeight: "500" }}>
                        {social.name}
                    </span>
                                </a>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;