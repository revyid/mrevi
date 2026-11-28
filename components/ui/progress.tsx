import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  showLabel?: boolean;
}

export function Progress({ className, value, showLabel = false, ...props }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      data-slot="progress"
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      <div className="relative h-px flex-1 overflow-hidden bg-input">
        <div
          className="h-full w-full origin-left bg-foreground transition-transform duration-300 ease-linear"
          style={{ transform: `scaleX(${clamped / 100})` }}
        />
      </div>
      {showLabel ? (
        <span className="text-xs text-subtle tabular-nums">{Math.round(clamped)}%</span>
      ) : null}
    </div>
  );
}
