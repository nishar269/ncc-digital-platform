import { useState, useEffect, useRef } from 'react';
import { aiService } from '../../services';
import { ChatMessage, SuggestionGroup } from '../../types';
import { useAppSelector } from '../../store/hooks';
import './AIBotPage.css';

// Icons
const SendIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="22" y1="2" x2="11" y2="13" />
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
);

const PlusIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);

const MicIcon = ({ active }: { active?: boolean }) => (
    <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        className={active ? "animate-pulse" : ""}
    >
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
);

interface LocalChatMessage extends ChatMessage {
    suggestedQuestions?: string[];
    confidence?: number;
}

export function AIBotPage() {
    const { user } = useAppSelector((state) => state.auth);
    const [messages, setMessages] = useState<LocalChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [suggestions, setSuggestions] = useState<SuggestionGroup[]>([]);
    const [rateLimitWarning, setRateLimitWarning] = useState<string | null>(null);
    const [isListening, setIsListening] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const autoSendTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Initialize Speech Recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                setInput(prev => prev + (prev ? ' ' : '') + transcript);
                setIsListening(false);
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);

                // Auto-send after 5 seconds
                if (autoSendTimerRef.current) clearTimeout(autoSendTimerRef.current);
                autoSendTimerRef.current = setTimeout(() => {
                    const sendBtn = document.querySelector('.send-btn') as HTMLButtonElement;
                    if (sendBtn && !sendBtn.disabled) {
                        sendBtn.click();
                    }
                }, 5000);
            };
        }

        return () => {
            if (autoSendTimerRef.current) clearTimeout(autoSendTimerRef.current);
        };
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert('Voice input is not supported in this browser.');
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
        } else {
            recognitionRef.current.start();
            setIsListening(true);
        }
    };

    useEffect(() => {
        loadSuggestions();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const loadSuggestions = async () => {
        try {
            const response = await aiService.getSuggestions();
            setSuggestions(response.suggestions);
        } catch (error) {
            console.error('Failed to load suggestions:', error);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async () => {
        if (!input.trim() || isTyping) return;

        const question = input.trim();
        setInput('');
        setRateLimitWarning(null);

        // Add user message
        const userMessage: LocalChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: question,
            timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, userMessage]);
        setIsTyping(true);

        try {
            const response = await aiService.askQuestion({
                question,
                conversationId: conversationId || undefined,
            });

            setConversationId(response.conversationId);

            // Add assistant message
            const assistantMessage: LocalChatMessage = {
                id: response.messageId,
                role: 'assistant',
                content: response.answer,
                timestamp: new Date().toISOString(),
                sources: response.sources,
                suggestedQuestions: response.suggestedQuestions,
                confidence: response.confidence,
            };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (error: any) {
            if (error.message?.includes('Rate limit')) {
                setRateLimitWarning('You have reached the rate limit (20 questions/hour). Please wait before asking more questions.');
            }
            // Add error message
            const errorMessage: LocalChatMessage = {
                id: Date.now().toString(),
                role: 'assistant',
                content: 'I apologize, but I encountered an error processing your request. Please try again.',
                timestamp: new Date().toISOString(),
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSuggestionClick = (question: string) => {
        setInput(question);
        // Optionally auto-send
        setTimeout(() => {
            const btn = document.querySelector('.send-btn') as HTMLButtonElement;
            if (btn) btn.click();
        }, 100);
    };

    const handleNewChat = () => {
        setMessages([]);
        setConversationId(null);
        setRateLimitWarning(null);
    };

    const getInitials = () => {
        if (!user) return 'U';
        return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U';
    };

    const getConfidenceClass = (confidence?: number) => {
        if (!confidence) return 'low';
        if (confidence >= 0.7) return 'high';
        if (confidence >= 0.5) return 'medium';
        return 'low';
    };

    const formatConfidence = (confidence?: number) => {
        if (!confidence) return 'Low';
        if (confidence >= 0.7) return 'High';
        if (confidence >= 0.5) return 'Medium';
        return 'Low';
    };

    // Parse markdown-like content
    const parseContent = (content: string) => {
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="ai-bot-page">
            {/* Header */}
            <div className="chat-header">
                <div className="chat-header-left">
                    <div className="bot-avatar">🤖</div>
                    <div className="chat-header-info">
                        <h1>Shaurya AI</h1>
                        <p><span className="online-dot"></span> Online - Ask me anything about NCC</p>
                    </div>
                </div>
                {messages.length > 0 && (
                    <button className="new-chat-btn" onClick={handleNewChat}>
                        <PlusIcon /> New Chat
                    </button>
                )}
            </div>

            {/* Messages */}
            <div className="messages-container">
                {messages.length === 0 ? (
                    <div className="welcome-screen">
                        <div className="welcome-icon">🎖️</div>
                        <h2>Namaste! I am Shaurya AI</h2>
                        <p>
                            I'm here to help you with questions about NCC - from ranks and camps to
                            certificates and drill commands. Ask me anything!
                        </p>

                        <div className="suggestions-grid">
                            {suggestions.map(group => (
                                <div key={group.category} className="suggestion-group">
                                    <h4>{group.category}</h4>
                                    {group.questions.map((question, idx) => (
                                        <button
                                            key={idx}
                                            className="suggestion-chip"
                                            onClick={() => handleSuggestionClick(question)}
                                        >
                                            {question}
                                        </button>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map(message => (
                            <div key={message.id} className={`message ${message.role}`}>
                                <div className="message-avatar">
                                    {message.role === 'user' ? getInitials() : '🤖'}
                                </div>
                                <div className="message-bubble">
                                    <div
                                        className="message-content"
                                        dangerouslySetInnerHTML={{ __html: parseContent(message.content) }}
                                    />

                                    {message.sources && message.sources.length > 0 && (
                                        <div className="message-sources">
                                            <div className="sources-label">Sources:</div>
                                            <div className="source-tags">
                                                {message.sources.map((source, idx) => (
                                                    <span key={idx} className="source-tag">{source}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {message.confidence !== undefined && (
                                        <div className="confidence-indicator">
                                            Confidence: {formatConfidence(message.confidence)}
                                            <div className="confidence-bar">
                                                <div
                                                    className={`confidence-fill ${getConfidenceClass(message.confidence)}`}
                                                    style={{ width: `${message.confidence * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {message.suggestedQuestions && message.suggestedQuestions.length > 0 && (
                                        <div className="suggested-questions">
                                            {message.suggestedQuestions.map((q, idx) => (
                                                <button
                                                    key={idx}
                                                    className="suggested-btn"
                                                    onClick={() => handleSuggestionClick(q)}
                                                >
                                                    {q}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="typing-indicator">
                                <div className="message-avatar" style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}>
                                    🤖
                                </div>
                                <div className="typing-dots">
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                </div>
                            </div>
                        )}
                    </>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="input-area">
                {rateLimitWarning && (
                    <div className="rate-limit-warning">
                        ⚠️ {rateLimitWarning}
                    </div>
                )}
                <div className="input-container">
                    <textarea
                        className="message-input"
                        value={input}
                        onChange={(e) => {
                            setInput(e.target.value);
                            // Cancel auto-send if user types
                            if (autoSendTimerRef.current) {
                                clearTimeout(autoSendTimerRef.current);
                                autoSendTimerRef.current = null;
                            }
                        }}
                        onKeyPress={handleKeyPress}
                        placeholder={isListening ? "Listening... (Auto-send in 5s)" : "Ask anything about NCC..."}
                        rows={1}
                        disabled={isTyping}
                    />
                    <button
                        className={`mic-btn ${isListening ? 'active' : ''}`}
                        onClick={toggleListening}
                        disabled={isTyping}
                        title="Voice Input"
                    >
                        <MicIcon active={isListening} />
                    </button>
                    <button
                        className="send-btn"
                        onClick={handleSend}
                        disabled={!input.trim() || isTyping}
                    >
                        <SendIcon />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AIBotPage;
