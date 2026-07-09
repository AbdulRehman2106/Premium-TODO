"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const activeUsers = [
  { id: 1, name: "John Doe", color: "bg-blue-500" },
  { id: 2, name: "Sarah Smith", color: "bg-emerald-500" },
];

export function UserPresence() {
  return (
    <div className="flex -space-x-2">
      {activeUsers.map((user) => (
        <Avatar key={user.id} className="border-2 border-background h-8 w-8">
          <AvatarFallback className={cn("text-white", user.color)}>
            {user.name[0]}
          </AvatarFallback>
        </Avatar>
      ))}
      <div className="h-8 w-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-bold text-muted-foreground">
        +3
      </div>
    </div>
  );
}
