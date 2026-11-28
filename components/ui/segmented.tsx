"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
}

export interface SegmentedProps<T extends string = string> {
  options: SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
  "aria-label"?: string;
}

export function Segmented<T extends string = string>({
  options,
  value,
  onValueChange,
  className,
  "aria-label": ariaLabel,
}: SegmentedProps<T>) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const btnRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const [ind, setInd] = React.useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const mountedRef = React.useRef(false);

  const measure = React.useCallback(() => {
    const activeBtn = btnRefs.current.get(value);
    if (!activeBtn) return;
    setInd({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: mountedRef.current,
    });
    if (!mountedRef.current) {
      requestAnimationFrame(() => {
        mountedRef.current = true;
      });
    }
  }, [value]);

  React.useLayoutEffect(() => {
    measure();
  }, [measure, options]);

  React.useEffect(() => {
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    return () => window.removeEventListener("resize", onResize);
  }, [measure]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      data-slot="segmented"
      className={cn(
        "relative inline-flex items-center rounded-full border border-border bg-background p-1",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-foreground",
          ind.ready && "transition-[transform,width] duration-[600ms] ease-hello"
        )}
        style={{
          width: ind.width ? `${ind.width}px` : undefined,
          transform: `translate3d(${ind.left}px, 0, 0)`,
          opacity: ind.width ? 1 : 0,
        }}
      />
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              if (el) btnRefs.current.set(opt.value, el);
              else btnRefs.current.delete(opt.value);
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              "relative z-10 min-h-8 cursor-pointer rounded-full px-4 py-1.5 text-[11px] uppercase tracking-[.14em] whitespace-nowrap outline-none",
              "transition-colors duration-[400ms] ease-hello",
              active ? "text-background" : "text-subtle [@media(hover:hover)]:hover:text-foreground"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
