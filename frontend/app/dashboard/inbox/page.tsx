"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/authStore";
import { Bell, Mail, MailOpen, Trash2, CheckCheck, Loader2, Info, AlertTriangle, CheckCircle, XCircle, Inbox } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { API_URL } from "@/lib/config";
import { apiFetch } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GenericEmptyState } from "@/components/shared/GenericEmptyState";
import { TableSkeleton } from "@/components/shared/DashboardSkeleton";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  read: boolean;
  created_at: string;
};

const typeIcons = { info: Info, warning: AlertTriangle, success: CheckCircle, error: XCircle };
const typeColors = { info: "text-blue-400", warning: "text-yellow-400", success: "text-green-400", error: "text-red-400" };

const NOTIFS_PER_PAGE = 50;

export default function InboxPage() {
  const token = useAuthStore((s) => s.token);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(NOTIFS_PER_PAGE);

  const fetchNotifs = async () => {
    try {
      const res = await apiFetch("/notifications/");
      if (res.ok) setNotifs(await res.json());
    } catch {} finally { setLoading(false); }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchNotifs(); }, []);

  const markRead = async (id: string) => {
    await apiFetch(`/notifications/${id}/read`, { method: "PATCH" });
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = async () => {
    await apiFetch("/notifications/read-all", { method: "POST" });
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotif = async (id: string) => {
    await apiFetch(`/notifications/${id}`, { method: "DELETE" });
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadCount = notifs.filter((n) => !n.read).length;
  const visibleNotifs = notifs.slice(0, visibleCount);
  const hasMore = notifs.length > visibleCount;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black italic uppercase tracking-tighter text-chrome">Inbox</h2>
          <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "All caught up"}
          </p>
          {notifs.length > NOTIFS_PER_PAGE && (
            <p className="text-[10px] text-muted-foreground/50 font-bold tracking-widest mt-1">
              Showing {Math.min(visibleCount, notifs.length)} of {notifs.length} notifications
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button onClick={markAllRead} className="rounded-full text-[10px] font-bold uppercase tracking-widest">
            <CheckCheck className="w-4 h-4 mr-2" /> Mark All Read
          </Button>
        )}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : notifs.length === 0 ? (
        <GenericEmptyState
          icon={<Inbox className="h-8 w-8 text-primary/50" />}
          title="All caught up"
          description="You have no notifications at this time."
          fullPage
        />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {visibleNotifs.map((n) => {
              const Icon = typeIcons[n.type] || Info;
              return (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 100 }}
                >
                  <Card
                    className={`rounded-2xl border border-white/10 p-5 transition-all cursor-pointer hover:from-white/10 hover:to-white/[0.04] ${
                      !n.read ? "bg-gradient-to-br from-primary/5 via-secondary/[0.02] to-transparent border-primary/20" : "bg-gradient-to-br from-white/5 to-white/[0.02]"
                    }`}
                    onClick={() => !n.read && markRead(n.id)}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`mt-1 ${typeColors[n.type]}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm">{n.title}</p>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                        <p className="text-[10px] text-muted-foreground/50 mt-2">
                          {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                        </p>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); deleteNotif(n.id); }} className="p-1.5 hover:bg-red-500/20 rounded-lg text-red-400 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Delete notification">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {hasMore && (
            <div className="flex justify-center pt-4">
              <Button
                onClick={() => setVisibleCount((c) => c + NOTIFS_PER_PAGE)}
                className="rounded-full px-8 h-12 font-bold uppercase text-[10px] tracking-widest bg-white/5 border border-white/10 hover:bg-white/10"
              >
                Load More ({notifs.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
