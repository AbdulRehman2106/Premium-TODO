"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  id: string | number;
  user: { name: string };
  action: string;
  target?: string;
  timestamp: Date | string;
}

interface ActivityFeedProps {
  activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  if (!activities.length) {
    return (
      <div className="text-sm text-muted-foreground text-center py-6">
        No recent activity.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {activities.map((a) => (
        <div key={a.id} className="flex gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback>{a.user.name[0]}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-sm">
              <span className="font-semibold">{a.user.name}</span>{" "}
              {a.action}
              {a.target && (
                <>
                  {" "}
                  <span className="font-medium text-primary">{a.target}</span>
                </>
              )}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(a.timestamp))} ago
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
