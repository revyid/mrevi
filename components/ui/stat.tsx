"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface StatTileProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
  locale?: string;
}

export function StatTile({
  className,
  value,
  label,
  suffix = "",
  prefix = "",
  locale = "en",
  ...props
}: StatTileProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [display, setDisplay] = React.useState(0);
  const animatedRef = React.useRef(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || value === 0) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || animatedRef.current) return;
        animatedRef.current = true;
        observer.disconnect();
        const start = performance.now();
        const dur = 1800;
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplay(Math.round(value * eased));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  const formatted = React.useMemo(() => {
    try {
      return new Intl.NumberFormat(locale).format(display);
    } catch {
      return String(display);
    }
  }, [display, locale]);

  return (
    <div
      ref={ref}
      data-slot="stat-tile"
      className={cn(
        "rounded-[20px] border border-border bg-card p-[22px] transition-[border-color] duration-[400ms] ease-hello [@media(hover:hover)]:hover:border-input",
        className
      )}
      {...props}
    >
      <div className="serif text-[clamp(38px,6vw,58px)] leading-none text-foreground tabular-nums">
        {prefix}
        {formatted}
        {suffix}
      </div>
      <div className="cap mt-3">{label}</div>
    </div>
  );
}
