import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-4 text-center text-zinc-50">
      <div className="space-y-4 max-w-sm">
        <h1 className="text-4xl font-extrabold font-mono tracking-tight">404</h1>
        <h2 className="text-base font-semibold">Page Not Found</h2>
        <p className="text-xs text-zinc-400">
          The requested administration resource or route does not exist.
        </p>
        <Button asChild size="sm" className="bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs">
          <Link href="/dashboard">Return to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
