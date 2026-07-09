"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUIStore } from "@/stores/uiStore";
import { useTaskStore, Task } from "@/stores/taskStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MarkdownEditor } from "./MarkdownEditor";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { VoiceInput } from "./VoiceInput";
import { FileUpload } from "./FileUpload";

export function NewTaskModal() {
  const { newTaskModalOpen, setNewTaskModalOpen, editingTaskId, setEditingTaskId } = useUIStore();
  const { addTask, editTask, tasks } = useTaskStore();
  
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    priority: Task["priority"];
    date: string;
    time: string;
    recurrence: string;
    reminderTime: number;
    tags: string[];
    attachments: string[];
  }>({
    title: "",
    description: "",
    priority: "medium",
    date: "",
    time: "",
    recurrence: "none",
    reminderTime: 5,
    tags: [],
    attachments: []
  });

  const [tagInput, setTagInput] = useState("");

  const handleVoiceResult = useCallback((transcript: string) => {
    setFormData((prev) => ({ ...prev, title: transcript }));
  }, []);

  const addTag = (tag: string) => {
    const trimmed = tag.trim().toLowerCase();
    if (trimmed && !formData.tags.includes(trimmed)) {
      setFormData({ ...formData, tags: [...formData.tags, trimmed] });
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) });
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
    if (e.key === "Backspace" && !tagInput && formData.tags.length > 0) {
      removeTag(formData.tags[formData.tags.length - 1]);
    }
  };

  useEffect(() => {
    if (editingTaskId) {
      const task = tasks.find(t => t.id === editingTaskId);
      if (task) {
        setFormData({
          title: task.title,
          description: task.description,
          priority: task.priority,
          date: task.date,
          time: task.time,
          recurrence: task.recurrence || "none",
          reminderTime: task.reminderTime || 5,
          tags: task.tags || [],
          attachments: task.attachments || []
        });
      }
    } else {
      setFormData({ title: "", description: "", priority: "medium", date: "", time: "", recurrence: "none", reminderTime: 5, tags: [], attachments: [] });
    }
  }, [editingTaskId, tasks, newTaskModalOpen]);

  const handleSubmit = () => {
    if (editingTaskId) {
      editTask(editingTaskId, formData);
    } else {
      addTask({ ...formData, status: "todo" });
    }
    handleClose();
  };

  const handleClose = () => {
    setNewTaskModalOpen(false);
    setEditingTaskId(null);
  };

  return (
    <Dialog open={newTaskModalOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[500px] md:max-w-[600px] max-h-[90vh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 glass border-white/5 shadow-2xl">
        <DialogTitle className="text-lg sm:text-xl md:text-2xl font-bold chrome-text uppercase italic tracking-tighter">
          {editingTaskId ? "Edit Task" : "Create New Task"}
        </DialogTitle>

        <div className="space-y-4 sm:space-y-5 md:space-y-6 pt-3 sm:pt-4">
          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="title" className="text-[10px] font-bold uppercase tracking-widest opacity-50">Task Title</Label>
            <div className="flex items-center gap-2">
              <Input
                id="title"
                placeholder="What needs to be done?"
                className="h-11 sm:h-12 md:h-14 bg-white/5 border-white/10 rounded-xl text-base sm:text-lg font-medium flex-1"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
              <VoiceInput onResult={handleVoiceResult} />
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="description" className="text-[10px] font-bold uppercase tracking-widest opacity-50">Description</Label>
            <div className="max-h-[200px] sm:max-h-[300px] overflow-y-auto">
              <MarkdownEditor
                value={formData.description}
                onChange={(value) => setFormData({...formData, description: value})}
                placeholder="Add details, context, or subtasks using markdown..."
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Attachments</Label>
            <FileUpload
              attachments={formData.attachments}
              onAttachmentsChange={(urls) => setFormData({...formData, attachments: urls})}
            />
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Tags</Label>
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
              {formData.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1 text-[10px] sm:text-xs">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-destructive transition-colors">
                    <X className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <Input
              placeholder="Type a tag and press Enter or comma..."
              className="h-9 sm:h-10 bg-white/5 border-white/10 rounded-xl text-xs sm:text-sm"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              onBlur={() => { if (tagInput) addTag(tagInput); }}
            />
          </div>

          <div className="flex flex-wrap gap-3 sm:gap-6">
            <div className="flex-1 min-w-[140px] sm:min-w-0 space-y-1.5 sm:space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Priority</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value as any})}>
                <SelectTrigger className="h-10 sm:h-12 bg-white/5 border-white/10 rounded-xl"><SelectValue placeholder="Priority" /></SelectTrigger>
                <SelectContent className="glass border-white/10 rounded-xl">
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[140px] sm:min-w-0 space-y-1.5 sm:space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Recurrence</Label>
              <Select value={formData.recurrence} onValueChange={(value) => setFormData({...formData, recurrence: value})}>
                <SelectTrigger className="h-10 sm:h-12 bg-white/5 border-white/10 rounded-xl"><SelectValue placeholder="Recurrence" /></SelectTrigger>
                <SelectContent className="glass border-white/10 rounded-xl">
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="15days">15 Days</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 sm:gap-6">
            <div className="flex-1 min-w-[140px] sm:min-w-0 space-y-1.5 sm:space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Due Date</Label>
              <Input type="date" className="h-10 sm:h-12 bg-white/5 border-white/10 rounded-xl" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
            </div>
            <div className="flex-1 min-w-[140px] sm:min-w-0 space-y-1.5 sm:space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Time</Label>
              <Input type="time" className="h-10 sm:h-12 bg-white/5 border-white/10 rounded-xl" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} />
            </div>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest opacity-50">Reminder</Label>
            <Select value={formData.reminderTime.toString()} onValueChange={(value) => setFormData({...formData, reminderTime: parseInt(value)})}>
              <SelectTrigger className="h-10 sm:h-12 bg-white/5 border-white/10 rounded-xl"><SelectValue placeholder="Reminder" /></SelectTrigger>
              <SelectContent className="glass border-white/10 rounded-xl">
                <SelectItem value="1">1 min before</SelectItem>
                <SelectItem value="5">5 mins before</SelectItem>
                <SelectItem value="15">15 mins before</SelectItem>
                <SelectItem value="60">1 hour before</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="w-full rounded-full h-12 sm:h-14 text-xs sm:text-sm font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] mt-3 sm:mt-4 shadow-xl shadow-primary/20 bg-gradient-to-r from-primary to-accent border-none" onClick={handleSubmit}>
            {editingTaskId ? "Update Momentum" : "Save Momentum"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
