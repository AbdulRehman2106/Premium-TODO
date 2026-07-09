import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DashboardNotFound() {
  return (
    <div className="flex h-[400px] flex-col items-center justify-center p-6 text-center">
      <h2 className="text-2xl font-bold">404 - Page not found</h2>
      <Button asChild className="mt-4 rounded-full">
        <Link href="/dashboard">Return to Dashboard</Link>
      </Button>
    </div>
  );
}
