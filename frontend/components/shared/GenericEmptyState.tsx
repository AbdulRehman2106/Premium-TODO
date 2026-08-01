"use client";
import { motion } from "framer-motion";
import { PackageOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GenericEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  fullPage?: boolean;
}

export function GenericEmptyState({ icon, title, description, actionLabel, onAction, fullPage }: GenericEmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex flex-col items-center justify-center ${fullPage ? "h-[500px]" : "h-[300px]"} border-2 border-dashed rounded-3xl bg-muted/10 border-muted/30`}
    >
      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
        {icon || <PackageOpen className="h-8 w-8 text-primary/50" />}
      </div>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="text-muted-foreground text-sm mt-1 mb-6 max-w-sm text-center">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="rounded-full shadow-lg gap-2">
          <Plus className="h-4 w-4" /> {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}
