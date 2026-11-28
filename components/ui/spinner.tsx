import * as React from "react";
import { cn } from "@/lib/utils";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      className={cn("spin", className)}
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

export { Spinner };
