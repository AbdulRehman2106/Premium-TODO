"use client";

import React, { Suspense, useState, useEffect, useCallback } from 'react';
import { Tile } from "./Tile";
import { useTaskStore } from "@/stores/taskStore";
import { useAuthStore } from "@/stores/authStore";
import { Sparkles, RefreshCw, AlertCircle } from "lucide-react";
import { API_URL } from "@/lib/config";
import dynamic from 'next/dynamic';

const AINetwork3D = dynamic(() => import('@/components/three/AINetwork3D'), { ssr: false });

export const NeuralIntelligenceTile = () => {
  const { tasks } = useTaskStore();
  const token = useAuthStore.getState().token;
  const [insight, setInsight] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAIInsights = useCallback(async () => {
    if (!token) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/ai/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ tasks: tasks })
      });
      
      if (!response.ok) {
        throw new Error("Neural synchronization failed");
      }
      
      const data = await response.json();
      setInsight(data.analysis);
    } catch (err) {
      console.error("AI Insight Error:", err);
      setError("Sync failed. Check connection.");
    } finally {
      setIsLoading(false);
    }
  }, [tasks, token]);

  useEffect(() => {
    if (token) {
      fetchAIInsights();
    }
  }, [fetchAIInsights, token]);

  return (
    <Tile className="col-span-1 row-span-1 bg-white/50 backdrop-blur-sm rounded-3xl p-6 border border-white/20 shadow-lg relative group overflow-hidden">
      {/* 3D Neural Network Background */}
      <div className="absolute inset-0 w-full h-48 pointer-events-none opacity-60">
        <Suspense fallback={null}>
          <AINetwork3D isProcessing={isLoading} insightCount={tasks.length} />
        </Suspense>
      </div>

      {/* Background Pulse Effect when loading */}
      {isLoading && (
        <div className="absolute inset-0 bg-primary/5 animate-pulse transition-all duration-500" />
      )}

      <div className="flex justify-between items-center mb-4 relative z-10">
        <h3 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-pulse text-primary' : 'text-primary'}`} />
            Neural Intel
        </h3>
        <button 
          onClick={fetchAIInsights} 
          disabled={isLoading}
          className="p-1.5 hover:bg-white/10 rounded-lg transition-all disabled:opacity-50"
          title="Refresh Insights"
        >
          <RefreshCw className={`w-4 h-4 text-muted-foreground ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      <div className="relative z-10">
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-3 bg-primary/10 rounded w-full animate-pulse" />
            <div className="h-3 bg-primary/10 rounded w-[90%] animate-pulse delay-75" />
            <div className="h-3 bg-primary/10 rounded w-[75%] animate-pulse delay-150" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <AlertCircle className="w-8 h-8 text-destructive/50 mb-2" />
            <p className="text-xs text-destructive/80 font-medium">{error}</p>
            <button 
              onClick={fetchAIInsights}
              className="mt-2 text-[10px] underline text-muted-foreground hover:text-primary transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="text-sm opacity-80 leading-relaxed max-h-[140px] overflow-y-auto pr-1 custom-scrollbar">
            {insight ? (
              <p className="text-xs font-medium tracking-tight text-foreground/90 whitespace-pre-wrap">
                {insight}
              </p>
            ) : (
              <p className="text-xs italic opacity-60">
                {tasks.length > 0 ? "Analyzing patterns to optimize your flow..." : "No active tasks detected. Systems nominal."}
              </p>
            )}
          </div>
        )}
      </div>
      
      {/* Decorative gradient corner */}
      <div className="absolute -bottom-6 -right-6 w-12 h-12 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all duration-500" />
    </Tile>
  );
};
