"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global App Error Boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-4 text-center text-zinc-50">
      <div className="space-y-4 max-w-sm">
        <h1 className="text-2xl font-bold tracking-tight">System Error Encountered</h1>
        <p className="text-xs text-zinc-400 font-mono bg-zinc-900 p-3 rounded border border-zinc-800">
          {error.message || "An unexpected error occurred."}
        </p>
        <Button onClick={() => reset()} size="sm" className="bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs">
          Try Again
        </Button>
      </div>
    </div>
  );
}
