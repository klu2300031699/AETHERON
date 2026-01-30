import React, { useState, useRef, useEffect } from 'react';
import './ChatWidget.css';
import { generateResponse } from '../services/api';

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! I'm your AI assistant. Ask me anything!", sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);

    // HARDCODED GROQ KEY
    // API Key from Environment Variable (Secure)
    const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

    const messagesEndRef = useRef(null);

    const toggleChat = () => setIsOpen(!isOpen);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen, isTyping]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const userText = inputText;
        const newUserMsg = { id: Date.now(), text: userText, sender: 'user' };
        setMessages(prev => [...prev, newUserMsg]);
        setInputText('');
        setIsTyping(true);

        try {
            // DIRECT API CALL - NO LOCAL FILTERING
            const apiResponse = await generateResponse(userText, GROQ_API_KEY);

            setIsTyping(false);
            if (apiResponse) {
                setMessages(prev => [...prev, { id: Date.now() + 1, text: apiResponse, sender: 'bot' }]);
            } else {
                setMessages(prev => [...prev, { id: Date.now() + 1, text: "I'm checking my connection... please try again.", sender: 'bot' }]);
            }
        } catch (err) {
            setIsTyping(false);
            setMessages(prev => [...prev, { id: Date.now() + 1, text: "Network error. Please try again.", sender: 'bot' }]);
        }
    };

    const clearChat = () => {
        setMessages([
            { id: 1, text: "Chat cleared. fresh start! 🚀", sender: 'bot' }
        ]);
    };

    return (
        <div className="tt-chat-widget-container">
            {isOpen && (
                <div className="tt-chat-window">
                    {/* Header */}
                    <div className="tt-chat-header">
                        <div className="tt-bot-avatar">🤖</div>
                        <div className="tt-chat-header-info">
                            <h3>TeachyTechie AI</h3>
                            <p>Online</p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', position: 'absolute', right: '1rem' }}>
                            <button className="tt-header-icon-btn" onClick={clearChat} title="Clear Chat">
                                Trash 🗑️
                            </button>
                            <button className="tt-header-icon-btn" onClick={toggleChat} title="Close">
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="tt-chat-body">
                        {messages.map(msg => (
                            <div key={msg.id} className={`tt-message-wrapper ${msg.sender}`}>
                                <div className={`tt-message ${msg.sender}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="tt-message bot typing">
                                <span></span><span></span><span></span>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Footer */}
                    <form className="tt-chat-footer" onSubmit={handleSendMessage}>
                        <input
                            type="text"
                            className="tt-chat-input"
                            placeholder="Ask anything..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                        />
                        <button type="submit" className="tt-send-btn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                        </button>
                    </form>

                    <div className="tt-branding">
                        <span>⚡ Powered by Groq</span>
                    </div>
                </div>
            )}

            {/* Launcher Button */}
            <button className={`tt-chat-launcher ${isOpen ? 'open' : ''}`} onClick={toggleChat}>
                <svg className="chat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <svg className="close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        </div>
    );
};

export default ChatWidget;
