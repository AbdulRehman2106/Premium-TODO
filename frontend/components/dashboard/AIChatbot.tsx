"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles, Bot, User, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/config";

interface Message {
  role: 'user' | 'ai' | 'error';
  text: string;
}

export const AIChatbot = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { token, isGuest, login } = useAuthStore();

  // Extract user name from token or state (simulated for now)
  const userName = "Abdul"; // In a real app, you'd decode the JWT or get from user store

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{ 
        role: 'ai', 
        text: `Systems online. Welcome back, ${userName}. I am your Neural Assistant. How can I optimize your momentum today?` 
      }]);
    }
  }, [userName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // Guest guard: show login modal instead of sending
    if (isGuest) {
      setShowLoginModal(true);
      setInput("");
      return;
    }

    const userMessage = input;
    const newMessages = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages as Message[]);
    setInput("");
    setIsLoading(true);

    try {
      // Auto-refresh token if expired before sending
      const store = useAuthStore.getState();
      const activeToken = store.token;

      // Check if token is expired and try refresh
      if (activeToken && store.refreshToken) {
        try {
          const payload = JSON.parse(atob(activeToken.split('.')[1]));
          if (payload.exp * 1000 < Date.now()) {
            const refreshed = await store.refreshAuth();
            if (!refreshed) throw new Error("Session expired");
          }
        } catch {}
      }

      const currentToken = useAuthStore.getState().token;
      if (!currentToken) {
        setShowLoginModal(true);
        return;
      }

      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${currentToken}`
        },
        body: JSON.stringify({ message: userMessage })
      });

      if (response.status === 401) {
        throw new Error("Session expired. Please log in again.");
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Neural link failed");
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'ai', text: data.response }]);
      
      // SYNC: Refresh task store after AI interaction to show any newly created tasks
      const { fetchTasks } = useTaskStore.getState();
      fetchTasks();
      
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Neural link failed";
      setMessages(prev => [...prev, {
        role: 'error',
        text: errorMsg
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100]">
      <motion.button
        data-tour-id="ai-assistant-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-black shadow-2xl shadow-primary/40 hover:scale-110 transition-all"
        whileHover={{ rotate: 15 }}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
            className="absolute bottom-20 right-0 w-[400px] h-[550px] glass p-0 rounded-[32px] border border-primary/20 shadow-[0_0_50px_rgba(0,238,255,0.15)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 bg-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Bot className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Neural Assistant</h3>
                <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest">Active Core</span>
                </div>
              </div>
              <Sparkles className="ml-auto w-4 h-4 text-primary/40" />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-2xl text-xs font-medium leading-relaxed ${
                    m.role === 'user' 
                      ? 'bg-primary text-black rounded-tr-none' 
                      : m.role === 'error'
                        ? 'bg-red-500/20 border border-red-500/40 text-red-200 rounded-tl-none'
                        : 'bg-white/5 border border-white/10 text-gray-300 rounded-tl-none'
                  }`}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-white/5 border border-white/10 text-gray-400 rounded-2xl rounded-tl-none p-4 flex items-center gap-3 text-xs italic">
                    <Loader2 className="w-3 h-3 animate-spin text-primary" />
                    Neural Engine processing...
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-6 bg-white/5 border-t border-white/10 flex gap-3">
              <Input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Synchronize request..."
                className="bg-black/20 border-white/5 rounded-xl h-12 text-xs focus-visible:ring-primary/20"
              />
              <Button 
                onClick={handleSend}
                size="icon" 
                className="h-12 w-12 rounded-xl bg-primary hover:bg-primary/80 text-black shrink-0 shadow-lg shadow-primary/20"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
