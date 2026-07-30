"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav className="flex items-center space-x-1.5 text-xs text-zinc-500 dark:text-zinc-400">
      <Link
        href="/dashboard"
        className="flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.map((segment, index) => {
        const url = `/${segments.slice(0, index + 1).join("/")}`;
        const isLast = index === segments.length - 1;
        const title = segment.replace(/-/g, " ");

        return (
          <div key={url} className="flex items-center space-x-1.5">
            <ChevronRight className="h-3 w-3 text-zinc-400" />
            {isLast ? (
              <span className="font-medium text-zinc-900 dark:text-zinc-100 capitalize">
                {title}
              </span>
            ) : (
              <Link
                href={url}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 capitalize transition-colors"
              >
                {title}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
