"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleChips } from "@/components/shell/locale-chips";
import type { ShellUser } from "@/components/shell/account-menu";
import { cn } from "@/lib/utils";

export interface ResolvedNavItem {
  href: string;
  label: string;
  external?: boolean;
  active?: boolean;
}

export function MobileMenu({
  items,
  brand = "revy",
  initialUser,
  cta,
  showProfileLink = true,
}: {
  items: ResolvedNavItem[];
  brand?: string;
  initialUser?: ShellUser | null;
  cta?: { label: string; href: string; external?: boolean };
  showProfileLink?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations("nav");
  const { user: authUser, logout } = useAuth();
  const user = authUser ?? initialUser ?? null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="sm" className="md:hidden min-h-9 px-3" aria-label="Open menu">
            <Menu className="size-4" />
            <span>Menu</span>
          </Button>
        }
      />
      <SheetContent side="right" className="flex flex-col justify-between gap-8 overflow-y-auto">
        <div>
          <SheetHeader className="mb-8 text-left">
            <SheetTitle className="serif text-[28px] leading-none text-foreground">
              {brand}
              <em className="fade">.</em>
            </SheetTitle>
          </SheetHeader>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {items.map((item, idx) => {
              const cls = cn(
                "serif block py-1 text-[38px] leading-[1.15] text-foreground transition-opacity duration-[350ms] ease-hello",
                "animate-[hello-item-in_550ms_var(--hello-out)_both]",
                item.active ? "opacity-100" : "opacity-65 hover:opacity-100"
              );
              const style = { animationDelay: `${220 + idx * 70}ms` };
              if (item.external) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className={cls}
                    style={style}
                  >
                    {item.label} <span className="text-[22px] opacity-50">↗</span>
                  </a>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={item.active ? "page" : undefined}
                  className={cls}
                  style={style}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {cta ? (
            <div className="mt-8">
              {cta.external ? (
                <a
                  href={cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className={cn(buttonVariants({ variant: "default", size: "default" }), "w-full")}
                >
                  {cta.label}
                </a>
              ) : (
                <Link
                  href={cta.href}
                  onClick={() => setOpen(false)}
                  className={cn(buttonVariants({ variant: "default", size: "default" }), "w-full")}
                >
                  {cta.label}
                </Link>
              )}
            </div>
          ) : null}
        </div>

        <div className="space-y-5 border-t border-border pt-6">
          <div>
            <p className="cap mb-2.5">Language</p>
            <LocaleChips onSelect={() => setOpen(false)} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <ThemeToggle />
            {!user ? (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t.has("login") ? t("login") : "Login"}
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                {showProfileLink ? (
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    {t.has("profile") ? t("profile") : "Profile"}
                  </Link>
                ) : null}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                >
                  {t.has("logout") ? t("logout") : "Sign out"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
