import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full border border-input bg-transparent text-xs uppercase tracking-[.14em] whitespace-nowrap select-none outline-none cursor-pointer transition-[background-color,color,border-color,transform] duration-[400ms] ease-hello active:scale-[.97] disabled:pointer-events-none disabled:opacity-35 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-foreground text-background border-foreground [@media(hover:hover)]:hover:bg-transparent [@media(hover:hover)]:hover:text-foreground",
        outline:
          "[@media(hover:hover)]:hover:bg-foreground [@media(hover:hover)]:hover:text-background [@media(hover:hover)]:hover:border-foreground",
        ghost: "border-transparent [@media(hover:hover)]:hover:bg-muted",
        destructive:
          "border-destructive/40 text-destructive [@media(hover:hover)]:hover:bg-destructive [@media(hover:hover)]:hover:text-background [@media(hover:hover)]:hover:border-destructive",
        secondary:
          "bg-secondary text-secondary-foreground border-border [@media(hover:hover)]:hover:bg-muted",
        link: "tlink rounded-none border-0 px-0 py-0.5 normal-case tracking-normal text-[13px]",
      },
      size: {
        xs: "px-3.5 py-1.5 text-[10px]",
        sm: "px-[18px] py-[9px] text-[11px]",
        default: "px-[26px] py-[13px]",
        lg: "px-[34px] py-[17px] text-[13px]",
        icon: "size-[46px] p-0",
        "icon-lg": "size-[46px] p-0",
        "icon-sm": "size-9 p-0",
        "icon-xs": "size-7 p-0 [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
