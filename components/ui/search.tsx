"use client";

import * as React from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onValueChange: (value: string) => void;
  shortcut?: string;
  enableSlashShortcut?: boolean;
}

export function SearchInput({
  className,
  value,
  onValueChange,
  placeholder = "Search...",
  shortcut = "/",
  enableSlashShortcut = true,
  ...props
}: SearchInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!enableSlashShortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement | null)?.isContentEditable) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableSlashShortcut]);

  return (
    <div data-slot="search" className={cn("relative flex items-center", className)}>
      <SearchIcon className="pointer-events-none absolute left-5 size-[18px] text-foreground opacity-50" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-full border border-input bg-transparent py-[13px] pl-[54px] pr-12 text-[15px] text-foreground placeholder:text-subtle outline-none",
          "transition-[border-color] duration-[400ms] ease-hello focus:border-foreground"
        )}
        {...props}
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onValueChange("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-3.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-subtle transition-colors duration-[300ms] ease-hello hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      ) : shortcut ? (
        <kbd className="pointer-events-none absolute right-4 rounded-[6px] border border-input px-1.5 py-0.5 text-[11px] text-subtle">
          {shortcut}
        </kbd>
      ) : null}
    </div>
  );
}
