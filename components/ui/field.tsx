"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface FieldProps {
  id: string;
  label: string;
  error?: string;
  count?: number;
  maxLength?: number;
  className?: string;
  children: React.ReactElement;
}

export function Field({
  id,
  label,
  error,
  count,
  maxLength,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("w-full", className)}>
      <div className="field" data-invalid={error ? "true" : undefined}>
        {children}
        <label htmlFor={id}>{label}</label>
        {typeof count === "number" && typeof maxLength === "number" && (
          <span className="cnt">
            {count} / {maxLength}
          </span>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
