"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-[400px] flex-col items-center justify-center p-6 text-center">
      <h2 className="text-xl font-bold">Dashboard error!</h2>
      <Button className="mt-4 rounded-full" onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}
