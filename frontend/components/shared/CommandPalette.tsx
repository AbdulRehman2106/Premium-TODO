"use client";

import * as React from "react";
import {
  Calendar,
  Settings,
  Smile,
  User,
  Sparkles
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useUIStore } from "@/stores/uiStore";
import { useTaskStore } from "@/stores/taskStore";

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const { addTask } = useTaskStore();
  const [inputValue, setInputValue] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleCommand = async (value: string) => {
    const lower = value.toLowerCase().trim();

    if (lower.startsWith("add task")) {
      const title = value.replace(/^add task\s+/i, "").trim();
      if (title) {
        const today = new Date().toISOString().split("T")[0];
        await addTask({
          title,
          description: "",
          status: "todo" as const,
          priority: "medium" as const,
          date: today,
          time: "12:00",
          recurrence: "none",
          reminderTime: 5,
          tags: [],
          attachments: [],
        });
        setFeedback(`Task created: "${title}"`);
        setTimeout(() => setFeedback(null), 2000);
        setInputValue("");
        setCommandPaletteOpen(false);
      }
    } else if (lower.startsWith("urgent")) {
      const title = value.replace(/^urgent\s+/i, "").trim();
      if (title) {
        const today = new Date().toISOString().split("T")[0];
        await addTask({
          title,
          description: "",
          status: "todo" as const,
          priority: "urgent" as const,
          date: today,
          time: "12:00",
          recurrence: "none",
          reminderTime: 5,
          tags: [],
          attachments: [],
        });
        setFeedback(`Urgent task created: "${title}"`);
        setTimeout(() => setFeedback(null), 2000);
        setInputValue("");
        setCommandPaletteOpen(false);
      }
    } else {
      setFeedback("Try: 'add task <title>' or 'urgent <title>'");
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  return (
    <CommandDialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <CommandInput
        placeholder={"Try 'add task design hero' or 'urgent fix bug'"}
        value={inputValue}
        onValueChange={setInputValue}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === "Enter") handleCommand(inputValue);
        }}
      />
      <CommandList>
        {feedback ? (
          <div className="px-4 py-3 text-sm text-center text-muted-foreground">
            {feedback}
          </div>
        ) : (
          <CommandEmpty>{'Try "add task <title>" or "urgent <title>"'}</CommandEmpty>
        )}
        <CommandGroup heading="Quick Actions">
          <CommandItem onSelect={() => handleCommand(inputValue || "add task ")}>
            <Sparkles className="mr-2 h-4 w-4 text-yellow-500" />
            <span>Create Task via AI</span>
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <Calendar className="mr-2 h-4 w-4" />
            <span>Calendar</span>
          </CommandItem>
          <CommandItem>
            <Smile className="mr-2 h-4 w-4" />
            <span>Search Emoji</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem>
            <User className="mr-2 h-4 w-4" />
            <span>Profile</span>
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
