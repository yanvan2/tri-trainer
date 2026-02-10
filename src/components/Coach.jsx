import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../config';
import { MessageSquare, Send, Zap, User, Bot, Sparkles, Activity, Calendar, CheckCircle } from 'lucide-react';

export default function Coach() {
    const { activities, goals, goalConfig } = useApp();
    const [messages, setMessages] = useState(() => {
        const saved = localStorage.getItem('chat_history');
        if (saved) return JSON.parse(saved);
        return [
            {
                id: 1,
                role: 'assistant',
                type: 'text',
                content: "I noticed your 'Aerobic Decoupling' was high on yesterday's 3-hour ride. You faded in the last 20 minutes. I’m adding a 45-minute endurance swim today to focus on breathing rhythm instead of the planned power intervals. Cool?"
            }
        ];
    });
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Save to LocalStorage whenever messages change
    useEffect(() => {
        localStorage.setItem('chat_history', JSON.stringify(messages));
        scrollToBottom();
    }, [messages, isTyping]);



    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), role: 'user', type: 'text', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            // Call Backend API
            const response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMsg.content,
                    context: {
                        userProfile: JSON.parse(localStorage.getItem('user_profile') || '{}'),
                        goals: goals,
                        goalConfig: goalConfig,
                        recentWorkouts: activities.slice(0, 5) // Increased history for better context
                    }
                })
            });

            if (!response.ok) throw new Error('Failed to get AI response');

            const aiResponse = await response.json();

            const aiMsg = {
                id: Date.now() + 1,
                role: 'assistant',
                ...aiResponse
            };
            setMessages(prev => [...prev, aiMsg]);
        } catch (error) {
            console.error('Chat Error:', error);
            // Fallback error message
            const errorMsg = {
                id: Date.now() + 1,
                role: 'assistant',
                type: 'text',
                content: "I'm having trouble connecting to the server. Please try again."
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleSync = (msgId) => {
        setMessages(prev => prev.map(msg => {
            if (msg.id === msgId) {
                return { ...msg, synced: true };
            }
            return msg;
        }));
    };

    const renderMessage = (msg) => {
        const isUser = msg.role === 'user';

        if (msg.type === 'text') {
            return (
                <div className={`
                    max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed shadow-lg
                    ${isUser
                        ? 'bg-primary text-black font-medium rounded-br-none ml-auto'
                        : 'bg-surface border border-white/10 text-gray-100 rounded-tl-none mr-auto'}
                `}>
                    {msg.content}
                </div>
            );
        }

        if (msg.type === 'card') {
            return (
                <div className="max-w-[85%] mr-auto bg-surface border border-white/10 rounded-2xl p-0 overflow-hidden shadow-lg rounded-tl-none">
                    {/* Card Header */}
                    <div className="bg-white/5 p-3 border-b border-white/5 flex items-center gap-2">
                        {msg.cardType === 'injury_mitigation' ? (
                            <Activity className="w-4 h-4 text-accent" />
                        ) : (
                            <Zap className="w-4 h-4 text-secondary" />
                        )}
                        <span className="text-xs font-bold uppercase tracking-wider text-muted">{msg.title}</span>
                    </div>

                    {/* Card Content */}
                    <div className="p-4">
                        <p className="text-sm text-gray-200 mb-4">{msg.content}</p>

                        {msg.cardType === 'injury_mitigation' && (
                            <div className="bg-black/40 rounded-lg p-3 mb-3 border-l-2 border-accent">
                                <div className="text-xs text-muted mb-1">Adjustments Applied:</div>
                                <div className="text-sm font-mono text-accent">{msg.data.swapped}</div>
                            </div>
                        )}

                        {msg.action && (
                            <button
                                onClick={() => msg.cardType === 'workout_sync' && !msg.synced && handleSync(msg.id)}
                                disabled={msg.synced}
                                className={`w-full py-2.5 rounded-lg text-sm font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all
                                    ${msg.synced
                                        ? 'bg-secondary/20 text-secondary cursor-default'
                                        : 'bg-white/10 hover:bg-white/20 text-white'}
                                `}
                            >
                                {msg.synced ? (
                                    <>
                                        <CheckCircle className="w-4 h-4" />
                                        Synced to Garmin
                                    </>
                                ) : (
                                    <>
                                        {msg.cardType === 'workout_sync' && <Zap className="w-4 h-4 fill-current" />}
                                        {msg.action}
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            );
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col pt-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 px-4">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                            <Bot className="w-7 h-7 text-black" />
                        </div>
                        <div className="absolute -bottom-0 -right-0 w-3.5 h-3.5 bg-primary border-2 border-background rounded-full animate-pulse"></div>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Coach Apex</h2>
                        <div className="flex items-center gap-2 text-xs text-primary/80 font-medium">
                            <Activity className="w-3 h-3" />
                            <span>Performance Lab Active</span>
                        </div>
                    </div>
                </div>
                <button className="p-2 hover:bg-white/5 rounded-full text-muted hover:text-white transition-colors">
                    <Calendar className="w-5 h-5" />
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto px-4 space-y-6 pb-6 scroll-smooth">
                {messages.map((msg) => (
                    <div key={msg.id} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                        {renderMessage(msg)}
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start animate-in fade-in duration-300">
                        <div className="bg-surface p-4 rounded-2xl rounded-tl-none border border-white/10 flex gap-1.5 self-start">
                            <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} className="h-4" />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-background/80 backdrop-blur-lg border-t border-white/5 sticky bottom-0">
                <form onSubmit={handleSend} className="relative max-w-4xl mx-auto">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message (e.g., 'My left calf feels tight')..."
                        className="w-full bg-surface border border-white/10 rounded-xl py-4 pl-5 pr-14 text-sm text-white placeholder:text-muted focus:outline-none focus:border-primary/50 transition-colors shadow-lg"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim()}
                        className="absolute right-2 top-2 p-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary rounded-lg text-black transition-all transform hover:scale-105 active:scale-95"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
}
