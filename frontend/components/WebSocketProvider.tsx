"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useTaskStore } from "@/stores/taskStore";
import { wsClient } from "@/lib/websocket";

export const WebSocketProvider = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);

  useEffect(() => {
    if (token && user?.id) {
      const userId = String(user.id);
      wsClient.connect(userId, token);

      const unsub1 = wsClient.on("task:created", () => fetchTasks());
      const unsub2 = wsClient.on("task:updated", () => fetchTasks());
      const unsub3 = wsClient.on("task:deleted", () => fetchTasks());

      return () => {
        unsub1();
        unsub2();
        unsub3();
        wsClient.disconnect();
      };
    } else {
      wsClient.disconnect();
    }
  }, [token, user?.id]);

  return <>{children}</>;
};
