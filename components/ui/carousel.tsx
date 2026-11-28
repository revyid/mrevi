"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface CarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  itemLabel?: string;
}

export function Carousel({ className, children, itemLabel = "Carousel", ...props }: CarouselProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);

  const scrollBySlide = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div
      data-slot="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={itemLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") scrollBySlide(-1);
        if (e.key === "ArrowRight") scrollBySlide(1);
      }}
      className={cn("space-y-4 outline-none", className)}
      {...props}
    >
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" size="icon" onClick={() => scrollBySlide(-1)} aria-label="Previous">
          <ArrowLeft className="size-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={() => scrollBySlide(1)} aria-label="Next">
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function CarouselSlide({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="carousel-slide"
      className={cn(
        "w-[min(78%,320px)] shrink-0 snap-start rounded-3xl border border-border bg-card p-[26px]",
        "transition-[border-color] duration-[400ms] ease-hello [@media(hover:hover)]:hover:border-input",
        className
      )}
      {...props}
    />
  );
}
