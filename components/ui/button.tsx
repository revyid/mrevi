"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full border border-input bg-transparent text-xs uppercase tracking-[.14em] whitespace-nowrap select-none outline-none cursor-pointer transition-[background-color,color,border-color,transform] duration-[400ms] ease-hello active:scale-[.97] disabled:pointer-events-none disabled:opacity-35 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-foreground text-background border-foreground [@media(hover:hover)]:hover:bg-transparent [@media(hover:hover)]:hover:text-foreground",
        outline:
          "[@media(hover:hover)]:hover:bg-foreground [@media(hover:hover)]:hover:text-background [@media(hover:hover)]:hover:border-foreground",
        secondary:
          "bg-muted text-foreground border-border [@media(hover:hover)]:hover:border-input",
        ghost:
          "border-transparent [@media(hover:hover)]:hover:bg-muted",
        destructive:
          "border-destructive/40 text-destructive [@media(hover:hover)]:hover:bg-destructive [@media(hover:hover)]:hover:text-background [@media(hover:hover)]:hover:border-destructive",
        link:
          "tlink rounded-none border-0 px-0 py-0.5 normal-case tracking-normal text-[13px]",
      },
      size: {
        sm: "px-[18px] py-[9px] text-[11px]",
        default: "px-[26px] py-[13px]",
        lg: "px-[34px] py-[17px] text-[13px]",
        icon: "size-[46px] p-0",
        "icon-sm": "size-9 p-0",
        "icon-xs": "size-7 p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-[46px] p-0",
        xs: "px-3 py-1.5 text-[11px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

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
