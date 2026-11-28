import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "w-full min-w-0 min-h-[76px] resize-none bg-transparent border-0 border-b border-input rounded-none px-0 pt-2 pb-2.5 text-base text-foreground placeholder:text-subtle outline-none transition-[border-color,color] duration-[400ms] ease-hello focus-visible:border-foreground disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
