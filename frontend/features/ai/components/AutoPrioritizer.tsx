"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap } from "lucide-react";

export function AutoPrioritizer() {
  return (
    <Card className="rounded-3xl border-primary/20 bg-primary/5">
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-primary">AI Priority Engine</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          AI has automatically prioritized your tasks based on deadlines and effort.
        </p>
      </CardContent>
    </Card>
  );
}
