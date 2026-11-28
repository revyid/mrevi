import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ className, title, description, action, ...props }: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "rounded-3xl border border-dashed border-input px-5 py-[46px] text-center",
        className
      )}
      {...props}
    >
      <h4 className="serif text-[32px] leading-[1.1] text-foreground">{title}</h4>
      {description ? (
        <p className="mx-auto mt-3 max-w-[42ch] text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
