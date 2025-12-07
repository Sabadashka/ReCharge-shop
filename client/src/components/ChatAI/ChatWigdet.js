import React, { useState, useRef, useEffect, useContext } from "react";
import { FaUser, FaRobot } from "react-icons/fa";
import chatBotAI from "../../http/chatBotAI";
import "./ChatWidget.css";
import { Context } from "../../index";

const ChatWidget = () => {
    const { user } = useContext(Context);
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const chatBodyRef = useRef(null);

    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const newMessages = [...messages, { text: input, sender: "user" }];
        setMessages(newMessages);
        setInput("");

        try {
            const response = await chatBotAI.sendMessage(input);
            setMessages([...newMessages, { text: response, sender: "bot" }]);
        } catch (error) {
            console.error("Помилка під час відправки повідомлення:", error);
            setMessages([...newMessages, { text: "Помилка отримання відповіді", sender: "bot" }]);
        }
    };

    return (
        <div className="chat-widget">
            <button className="chat-button" onClick={() => setIsOpen(!isOpen)}>
                💬
            </button>
            {isOpen && (
                user.isAuth ? (
                    <div className="chat-window">
                        <div className="chat-header">
                            <div className="chat-header-left">
                                <FaRobot className="bot-icon placeholder-icon" />
                                <span className="chat-header-title">Чарджик — твій помічник!</span>
                            </div>
                            <button className="close-button" onClick={() => setIsOpen(false)}>
                                ✖
                            </button>
                        </div>

                        <div className="chat-body" ref={chatBodyRef}>
                            {messages.length ? (
                                messages.map((msg, index) => (
                                    <div key={index} className={`message ${msg.sender}`}>
                                        {msg.sender === "user" ? (
                                            <FaUser className="user-icon" />
                                        ) : (
                                            <FaRobot className="bot-icon" />
                                        )}
                                        <p>{msg.text}</p>
                                    </div>
                                ))
                            ) : (
                                <div className="empty-chat-placeholder">
                                    <FaRobot className="bot-icon placeholder-icon" />
                                    <p>Запитай у мене!</p>
                                    <p>Я тут, щоб допомогти тобі!</p>
                                </div>
                            )}
                        </div>
                        <div className="chat-footer">
                            <input
                                type="text"
                                placeholder="Напишіть повідомлення..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                            />
                            <button onClick={sendMessage}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                    <path
                                        d="M2 21L23 12L2 3V10L17 12L2 14V21Z"
                                        fill="currentColor"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="chat-window">
                        <div className="chat-header">
                            <div className="chat-header-left">
                                <FaRobot className="bot-icon placeholder-icon" />
                                <span className="chat-header-title">Чарджик — твій помічник!</span>
                            </div>
                            <button className="close-button" onClick={() => setIsOpen(false)}>
                                ✖
                            </button>
                        </div>

                        <div className="chat-body">
                            <div className="empty-chat-placeholder">
                                <FaRobot className="bot-icon placeholder-icon" />
                                <p>Чарджик - Ваш особистий помічник, готовий допомогти вам у виборі товарів, порівнянні різних варіантів і зробити найкращий вибір!</p>
                                <p>Будь ласка, авторизуйтесь для доступу!</p>
                            </div>
                        </div>
                    </div>
                )
            )}
        </div>
    );
};

export default ChatWidget;
