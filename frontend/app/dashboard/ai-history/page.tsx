"use client";

import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Bot, MessageSquare, Clock, Sparkles, History } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { formatDistanceToNow } from "date-fns";
import { API_URL } from "@/lib/config";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GenericEmptyState } from "@/components/shared/GenericEmptyState";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";

type Session = {
  id: string;
  title: string;
  created_at: string;
  lastQuery?: string;
  lastResponse?: string;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

export default function AIHistoryPage() {
  const token = useAuthStore((s) => s.token);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/ai/sessions/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (res.ok) {
          const sessionsData = await res.json();
          
          // Fetch messages for each session to get latest query/response for preview
          // We limit to first 10 sessions to avoid excessive requests
          const recentSessions = sessionsData.slice(0, 10);
          
          const sessionsWithMessages = await Promise.all(
            recentSessions.map(async (s: Session) => {
              try {
                const msgRes = await fetch(`${API_URL}/ai/sessions/${s.id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                if (msgRes.ok) {
                  const messages: Message[] = await msgRes.json();
                  // Find last user query and assistant response
                  const lastUserMsg = [...messages].reverse().find(m => m.role === "user");
                  const lastAssistantMsg = [...messages].reverse().find(m => m.role === "assistant");
                  
                  return {
                    ...s,
                    lastQuery: lastUserMsg?.content || "No query found",
                    lastResponse: lastAssistantMsg?.content || "No response found",
                  };
                }
              } catch (err) {
                console.error(`Failed to fetch messages for session ${s.id}:`, err);
              }
              return {
                ...s,
                lastQuery: "Error loading query",
                lastResponse: "Error loading response",
              };
            })
          );
          
          setSessions(sessionsWithMessages);
        }
      } catch (err) {
        console.error("Failed to fetch AI history:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [token]);

  return (
    <ErrorBoundary>
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter chrome-text">Neural Assistant</h2>
          <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">Intelligence History & Audit</p>
        </div>
        {sessions.length > 0 && (
          <div className="text-[10px] font-bold uppercase tracking-widest text-primary/60 bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
            {sessions.length} Recent Interactions
          </div>
        )}
      </div>

      <div className="space-y-6 max-w-4xl">
        {loading ? (
          <DashboardSkeleton count={3} />
        ) : sessions.length === 0 ? (
          <GenericEmptyState
            icon={<History className="h-8 w-8 text-primary/50" />}
            title="No chat history"
            description="Start a conversation with the AI assistant to see history here."
            fullPage
          />
        ) : (
          sessions.map((item) => (
            <Card key={item.id} className="rounded-3xl p-8 glass-panel border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Bot className="w-24 h-24 text-primary" />
              </div>
              
              <div className="flex items-start gap-6 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 shadow-lg shadow-primary/10">
                      <MessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <div className="space-y-4 flex-1">
                      <div className="flex justify-between items-center gap-4">
                          <h4 className="text-white font-bold tracking-tight line-clamp-1">Query: {item.lastQuery}</h4>
                          <div className="flex items-center gap-2 text-gray-500 shrink-0">
                              <Clock className="w-3 h-3" />
                              <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                                {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                              </span>
                          </div>
                      </div>
                      
                      <div className="p-5 rounded-2xl bg-black/40 border border-white/5">
                          <div className="flex items-center gap-2 mb-2">
                               <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                               <span className="text-[8px] font-black text-primary uppercase tracking-[0.3em]">Neural Insight</span>
                          </div>
                          <p className="text-sm text-gray-300 leading-relaxed italic">
                              &ldquo;{item.lastResponse}&rdquo;
                          </p>
                      </div>
                  </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
    </ErrorBoundary>
  );
}
