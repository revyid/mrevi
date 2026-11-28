"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
}

export function Checkbox({
  className,
  checked = false,
  onCheckedChange,
  label,
  id,
  disabled,
  ...props
}: CheckboxProps) {
  const autoId = React.useId();
  const inputId = id ?? autoId;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        "inline-flex cursor-pointer items-start gap-3 select-none text-sm text-foreground",
        disabled && "pointer-events-none opacity-35",
        className
      )}
    >
      <span className="relative mt-0.5 inline-flex size-5 shrink-0 items-center justify-center">
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          className="peer sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            "flex size-5 items-center justify-center rounded-sm border border-input bg-transparent",
            "transition-[background-color,border-color] duration-[350ms] ease-hello",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-foreground",
            "peer-checked:border-foreground peer-checked:bg-foreground",
            "after:block after:h-2.5 after:w-1.5 after:-translate-y-[1px] after:rotate-45 after:border-r-[1.8px] after:border-b-[1.8px] after:border-background",
            "after:scale-0 after:opacity-0 after:transition-[transform,opacity] after:duration-[450ms] after:ease-hello",
            "peer-checked:after:scale-100 peer-checked:after:opacity-100"
          )}
        />
      </span>
      {label ? <span className="leading-snug text-muted-foreground">{label}</span> : null}
    </label>
  );
}
