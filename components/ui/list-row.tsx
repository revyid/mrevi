import * as React from "react";
import { cn } from "@/lib/utils";

export interface ListRowProps extends React.HTMLAttributes<HTMLDivElement> {
  compact?: boolean;
  interactive?: boolean;
}

export function ListRow({
  className,
  compact = false,
  interactive = true,
  children,
  ...props
}: ListRowProps) {
  return (
    <div
      data-slot="list-row"
      className={cn(
        "group/row flex items-center justify-between gap-4 border-b border-border px-2.5",
        compact ? "py-3.5" : "py-4",
        "transition-[background-color,padding-left] duration-[400ms] ease-hello",
        interactive && "[@media(hover:hover)]:hover:bg-muted",
        interactive && !compact && "[@media(hover:hover)]:hover:pl-5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
