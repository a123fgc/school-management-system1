import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';
import FormError from '../ui/FormError';

const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Assalam-o-Alaikum! I am your School AI Assistant. How can I help you today?", sender: 'bot' }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const validationSchema = Yup.object().shape({
        message: Yup.string().trim().required('Enter a value')
    });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (values, { resetForm }) => {
        if (isLoading) return;
        const userMessage = values.message.trim();
        setMessages(prev => [...prev, { id: Date.now(), text: userMessage, sender: 'user' }]);
        setIsLoading(true);

        try {
            const response = await api.post('/chat', { message: userMessage });
            setMessages(prev => [...prev, { id: Date.now() + 1, text: response.data.reply, sender: 'bot' }]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, { 
                id: Date.now() + 1, 
                text: error.response?.data?.error || "Error! Could not connect to AI.", 
                sender: 'bot',
                isError: true
            }]);
        } finally {
            setIsLoading(false);
            resetForm();
        }
    };

    async function sendMessageToServer(message) {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message }),
        });
        return res.json();
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-4 w-80 sm:w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
                    {/* Header */}
                    <div className="bg-indigo-600 px-5 py-4 flex items-center justify-between text-white">
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <Bot size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">School AI Assistant</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <span className="text-[10px] font-medium text-indigo-100 uppercase tracking-wider">Online</span>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={() => setIsOpen(false)}
                            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                        {messages.map((msg) => (
                            <div 
                                key={msg.id} 
                                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex gap-2 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                    <div className={`mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                        msg.sender === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-white text-slate-600 shadow-sm'
                                    }`}>
                                        {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
                                    </div>
                                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                        msg.sender === 'user' 
                                            ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-200' 
                                            : msg.isError 
                                                ? 'bg-rose-50 text-rose-600 border border-rose-100 rounded-tl-none'
                                                : 'bg-white text-slate-700 shadow-sm border border-slate-100 rounded-tl-none'
                                    }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="flex gap-2 items-center bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100 italic text-slate-400 text-xs text-shimmer">
                                    <Loader2 size={14} className="animate-spin" />
                                    AI Thinking...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <Formik
                        initialValues={{ message: '' }}
                        validationSchema={validationSchema}
                        onSubmit={handleSend}
                    >
                        {({ isValid, isSubmitting }) => (
                            <Form className="p-4 bg-white border-t border-slate-100">
                                <div className="flex gap-2">
                                    <Field
                                        name="message"
                                        type="text"
                                        placeholder="Ask your question..."
                                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="submit"
                                        disabled={!isValid || isLoading || isSubmitting}
                                        className={`p-2.5 rounded-xl transition-all active:scale-95 ${
                                            !isValid || isLoading || isSubmitting
                                                ? 'bg-slate-100 text-slate-300'
                                                : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700'
                                        }`}
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                                <ErrorMessage name="message">
                                    {(msg) => <FormError message={msg} />}
                                </ErrorMessage>
                            </Form>
                        )}
                    </Formik>
                </div>
            )}

            {/* Floating Bubble */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 active:scale-90 group ${
                    isOpen ? 'bg-slate-800 text-white hover:bg-slate-900' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
            >
                {isOpen ? <X size={24} /> : (
                    <>
                        <MessageSquare size={24} className="group-hover:scale-110 transition-transform" />
                        {!isOpen && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
                        )}
                    </>
                )}
            </button>
        </div>
    );
};

export default ChatBot;
