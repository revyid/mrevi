"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    }
  }

  return (
    <nav aria-label="Pagination" data-slot="pagination" className={cn("flex flex-wrap items-center justify-center gap-2", className)}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Previous page"
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-input text-foreground transition-[background-color,color,border-color,transform] duration-[350ms] ease-hello active:scale-[.96] disabled:pointer-events-none disabled:opacity-30 [@media(hover:hover)]:hover:border-foreground"
      >
        <ChevronLeft className="size-4" />
      </button>
      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const gap = prev && p - prev > 1;
        return (
          <React.Fragment key={p}>
            {gap ? <span className="px-1 text-xs text-subtle">…</span> : null}
            <button
              type="button"
              aria-current={p === page ? "page" : undefined}
              onClick={() => onPageChange(p)}
              className={cn(
                "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border text-xs tabular-nums transition-[background-color,color,border-color,transform] duration-[350ms] ease-hello active:scale-[.96]",
                p === page
                  ? "border-foreground bg-foreground text-background"
                  : "border-input text-foreground [@media(hover:hover)]:hover:border-foreground"
              )}
            >
              {p}
            </button>
          </React.Fragment>
        );
      })}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Next page"
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-input text-foreground transition-[background-color,color,border-color,transform] duration-[350ms] ease-hello active:scale-[.96] disabled:pointer-events-none disabled:opacity-30 [@media(hover:hover)]:hover:border-foreground"
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}
