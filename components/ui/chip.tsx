"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
}

export function Chip({ className, pressed = false, type = "button", ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      data-slot="chip"
      className={cn(
        "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-input bg-transparent px-4 py-1.5 text-[13px] text-foreground select-none outline-none",
        "transition-[background-color,color,border-color,transform] duration-[400ms] ease-hello active:scale-[.96]",
        "[@media(hover:hover)]:hover:border-foreground",
        pressed && "border-foreground bg-foreground text-background",
        "disabled:pointer-events-none disabled:opacity-35",
        className
      )}
      {...props}
    />
  );
}
