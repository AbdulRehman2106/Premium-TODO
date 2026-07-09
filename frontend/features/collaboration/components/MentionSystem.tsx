"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function MentionSystem() {
  const [mention, setMention] = useState("");

  const handleMention = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMention(value);
    // Logic for @mention search would go here
  };

  return (
    <div className="space-y-4">
      <h4 className="font-semibold">Collaborate</h4>
      <Textarea 
        placeholder="Type @ to mention team members..." 
        className="h-20"
        value={mention}
        onChange={handleMention}
      />
      <div className="flex gap-2">
        <Button size="sm" className="rounded-full">Share with Team</Button>
      </div>
    </div>
  );
}
