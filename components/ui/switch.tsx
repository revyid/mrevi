"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function Switch({
  className,
  checked = false,
  onCheckedChange,
  disabled,
  type = "button",
  ...props
}: SwitchProps) {
  return (
    <button
      type={type}
      role="switch"
      aria-checked={checked}
      data-slot="switch"
      data-checked={checked ? "true" : "false"}
      disabled={disabled}
      onClick={() => !disabled && onCheckedChange?.(!checked)}
      className={cn(
        "relative inline-flex h-[26px] w-[44px] shrink-0 cursor-pointer items-center rounded-full border border-input bg-transparent outline-none",
        "transition-[background-color,border-color] duration-[400ms] ease-hello",
        checked && "border-foreground bg-foreground",
        "disabled:pointer-events-none disabled:opacity-35",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none block size-[18px] translate-x-[3px] rounded-full bg-foreground",
          "transition-[transform,background-color] duration-[500ms] ease-hello",
          checked && "translate-x-[21px] bg-background"
        )}
      />
    </button>
  );
}
