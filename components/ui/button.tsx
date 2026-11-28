"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { type VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";


export interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  roll?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  roll,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const isIcon = size === "icon" || size === "icon-sm" || size === "icon-xs" || size === "icon-lg";
  const shouldRoll = roll ?? (!isIcon && variant !== "link" && typeof children === "string");

  return (
    <ButtonPrimitive
      data-slot="button"
      data-roll={shouldRoll ? "" : undefined}
      data-busy={loading ? "true" : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {shouldRoll ? (
        <>
          <span className="btn-l">{children}</span>
          <span className="btn-l2" aria-hidden="true">
            {children}
          </span>
        </>
      ) : (
        <span className={loading ? "btn-l" : "inline-flex items-center gap-2"}>{children}</span>
      )}
      {loading && (
        <svg className="spin btn-sp" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
        </svg>
      )}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
