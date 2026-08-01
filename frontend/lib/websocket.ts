"use client";

import { WS_URL } from "./config";
import { useAuthStore } from "@/stores/authStore";

type WSHandler = (data: Record<string, unknown>) => void;

class WSClient {
  private ws: WebSocket | null = null;
  private userId: string | null = null;
  private handlers: Map<string, WSHandler[]> = new Map();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isConnecting = false;

  connect(userId: string, token?: string) {
    if (this.ws?.readyState === WebSocket.OPEN && this.userId === userId) return;

    this.userId = userId;
    this.isConnecting = true;

    // Get token from authStore if not provided
    const jwt = token || useAuthStore.getState().token;
    const url = jwt ? `${WS_URL}/ws/${userId}?token=${encodeURIComponent(jwt)}` : `${WS_URL}/ws/${userId}`;

    try {
      this.ws = new WebSocket(url);
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.isConnecting = false;
      console.log("[WS] Connected");
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const type = data.type || "message";
        const handlers = this.handlers.get(type) || [];
        handlers.forEach((fn) => fn(data));
        const allHandlers = this.handlers.get("*") || [];
        allHandlers.forEach((fn) => fn(data));
      } catch {}
    };

    this.ws.onclose = () => {
      console.log("[WS] Disconnected");
      this.ws = null;
      if (this.userId) this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      this.ws?.close();
    };
  }

  disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.userId = null;
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
  }

  send(data: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  on(type: string, handler: WSHandler) {
    if (!this.handlers.has(type)) this.handlers.set(type, []);
    this.handlers.get(type)!.push(handler);
    return () => this.off(type, handler);
  }

  off(type: string, handler: WSHandler) {
    const h = this.handlers.get(type);
    if (h) this.handlers.set(type, h.filter((fn) => fn !== handler));
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.userId) {
        console.log("[WS] Reconnecting...");
        this.connect(this.userId);
      }
    }, 5000);
  }
}

export const wsClient = new WSClient();
