"use client";

import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

export function TimeBar() {
  const [display, setDisplay] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const dayName = days[now.getDay()];
      const monthName = months[now.getMonth()];
      const dateStr = `${dayName}, ${monthName} ${now.getDate()}, ${now.getFullYear()}`;
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setDisplay(`${dateStr}  |  ${timeStr}`);
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!display) return <div className="w-full h-10 border-y border-white/10 bg-black" />;

  return (
    <div className="w-full border-y border-white/10 bg-black">
      <div className="flex items-center justify-center h-10 gap-3 text-xs font-bold tracking-widest text-white">
        <Clock className="h-4 w-4 text-primary" />
        <span>{display}</span>
      </div>
    </div>
  );
}
