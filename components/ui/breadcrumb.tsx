import * as React from "react";
import { cn } from "@/lib/utils";

export function Breadcrumb({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumb" className={cn("flex flex-wrap items-center gap-2 text-[13px] text-subtle", className)} {...props}>
      {children}
    </nav>
  );
}

export function BreadcrumbSeparator() {
  return (
    <span aria-hidden="true" className="opacity-40 select-none">
      /
    </span>
  );
}

export function BreadcrumbCurrent({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span aria-current="page" className={cn("text-foreground", className)} {...props} />;
}
