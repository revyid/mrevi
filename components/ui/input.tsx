import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 bg-transparent border-0 border-b border-input rounded-none px-0 pt-2 pb-2.5 text-base text-foreground placeholder:text-subtle outline-none transition-[border-color,color] duration-[400ms] ease-hello focus-visible:border-foreground disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  );
}

export { Input };
