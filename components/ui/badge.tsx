import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-full border border-border px-3 py-[5px] text-[11px] uppercase tracking-[.14em] whitespace-nowrap transition-[border-color,color,background-color] duration-[350ms] ease-hello",
  {
    variants: {
      variant: {
        default: "bg-foreground text-background border-foreground",
        secondary: "bg-muted text-foreground border-border",
        outline: "bg-transparent text-subtle border-border",
        destructive: "bg-transparent text-destructive border-destructive/40",
      },
    },
    defaultVariants: {
      variant: "outline",
    },
  }
);

function Badge({
  className,
  variant = "outline",
  dot,
  children,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    dot?: "ok" | "info" | "destructive" | "subtle";
  }) {
  const dotClass =
    dot === "ok"
      ? "bg-ok"
      : dot === "info"
        ? "bg-info"
        : dot === "destructive"
          ? "bg-destructive"
          : dot === "subtle"
            ? "bg-subtle"
            : null;

  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props}>
      {dotClass && <i className={cn("size-1.5 rounded-full shrink-0", dotClass)} aria-hidden="true" />}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
