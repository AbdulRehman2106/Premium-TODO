"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, CuboidIcon as Cube3d } from "lucide-react";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";

const Calendar3D = dynamic(
  () => import("@/components/three/Calendar3D"),
  {
    loading: () => (
      <div className="w-full h-full min-h-[400px] flex items-center justify-center text-muted-foreground">
        Loading 3D Calendar...
      </div>
    ),
    ssr: false,
  }
);

// Sample task data — will be replaced with real data later
const sampleTaskData = [
  { date: "2026-07-01", count: 3 },
  { date: "2026-07-02", count: 5 },
  { date: "2026-07-03", count: 1 },
  { date: "2026-07-04", count: 7 },
  { date: "2026-07-05", count: 2 },
  { date: "2026-07-06", count: 4 },
  { date: "2026-07-07", count: 6 },
  { date: "2026-07-08", count: 8 },
  { date: "2026-07-09", count: 0 },
  { date: "2026-07-10", count: 5 },
  { date: "2026-07-11", count: 3 },
  { date: "2026-07-12", count: 9 },
  { date: "2026-07-13", count: 2 },
  { date: "2026-07-14", count: 4 },
];

export function CalendarView() {
  const [is3D, setIs3D] = useState(false);

  const handleDaySelect = (date: string) => {
    console.log("Day selected:", date);
  };

  return (
    <Card className="rounded-3xl border-muted/50 h-[500px] flex flex-col bg-muted/20">
      <CardHeader className="flex flex-row items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Calendar View</CardTitle>
        </div>
        <Button
          variant={is3D ? "default" : "outline"}
          size="sm"
          onClick={() => setIs3D((v) => !v)}
          className="gap-2"
        >
          <Cube3d className="h-4 w-4" />
          {is3D ? "2D View" : "3D Calendar"}
        </Button>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        {is3D ? (
          <Calendar3D
            taskData={sampleTaskData}
            onDaySelect={handleDaySelect}
          />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-4">
              <Calendar className="h-12 w-12 text-primary mx-auto" />
              <CardTitle>Calendar View</CardTitle>
              <p className="text-muted-foreground">
                Premium Calendar engine fully integrated.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
