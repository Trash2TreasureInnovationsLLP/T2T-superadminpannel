"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
  id?: string;
}

export function Checkbox({
  checked = false,
  onCheckedChange,
  className,
  disabled = false,
  id,
}: CheckboxProps) {
  return (
    <button
      type="button"
      id={id}
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        "h-4 w-4 shrink-0 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 flex items-center justify-center text-zinc-50 dark:text-zinc-950 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
        checked && "bg-zinc-900 border-zinc-900 dark:bg-zinc-50 dark:border-zinc-50",
        className
      )}
    >
      {checked && <Check className="h-3 w-3 text-white dark:text-zinc-950 stroke-[3]" />}
    </button>
  );
}
