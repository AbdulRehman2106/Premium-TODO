"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Comment {
  id: string | number;
  user: { name: string };
  text: string;
}

interface CommentSectionProps {
  comments: Comment[];
  onAddComment: (text: string) => void;
}

export function CommentSection({ comments, onAddComment }: CommentSectionProps) {
  const [newComment, setNewComment] = useState("");

  const handlePost = () => {
    const trimmed = newComment.trim();
    if (!trimmed) return;
    onAddComment(trimmed);
    setNewComment("");
  };

  return (
    <div className="space-y-4">
      <h4 className="font-semibold">Comments</h4>
      {!comments.length && (
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      )}
      {comments.map((c) => (
        <div key={c.id} className="flex gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback>{c.user.name[0]}</AvatarFallback>
          </Avatar>
          <div className="bg-muted p-3 rounded-2xl rounded-tl-none text-sm">
            {c.text}
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <Textarea
          placeholder="Write a comment..."
          className="h-10"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <Button size="sm" className="rounded-full" onClick={handlePost}>
          Post
        </Button>
      </div>
    </div>
  );
}
