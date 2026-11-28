"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { LocaleDropdown } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

const defaultNavLinks = [
  { href: "/", label: "Home", tkey: "home", icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10", is_visible: true },
  { href: "/projects", label: "Projects", tkey: "projects", icon: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z", is_visible: true },
  { href: "/journey", label: "Journey", tkey: "experience", icon: "M2 7h20v14H2z M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16", is_visible: true },
  { href: "/tools", label: "Tools", tkey: "tools", icon: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z", is_visible: true },
  { href: "/blog", label: "Thoughts", tkey: "thoughts", icon: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z", is_visible: true },
];

const HREF_TKEYS: Record<string, string> = {
  "/": "home",
  "/projects": "projects",
  "/journey": "experience",
  "/tools": "tools",
  "/blog": "thoughts",
  "#section-projects": "projects",
  "#section-journey": "experience",
  "#section-experience": "experience",
  "#section-tools": "tools",
  "#section-blog": "thoughts",
  "/#section-projects": "projects",
  "/#section-journey": "experience",
  "/#section-experience": "experience",
  "/#section-tools": "tools",
  "/#section-blog": "thoughts",
};

interface User {
  id: string;
  name: string;
  role: string;
  avatar_url: string;
}

interface NavLinkItem {
  href: string;
  label: string;
  tkey?: string;
  icon: string;
  is_visible?: boolean;
}

function getInitials(name: string) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function isExternalUrl(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function getHashId(href: string): string | null {
  const idx = href.indexOf("#");
  return idx >= 0 ? href.slice(idx + 1) : null;
}

export function Navigation({ user, locale, navLinks }: { user?: User | null; locale: string; navLinks?: NavLinkItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");
  const { logout } = useAuth();

  const links = useMemo(
    () => (navLinks && navLinks.length > 0 ? navLinks : defaultNavLinks).filter((l) => l.is_visible !== false),
    [navLinks]
  );

  const barePathname = pathname.replace(/^\/(en|id|fr|es|de)(?=\/|$)/, "") || "/";

  const [activeHash, setActiveHash] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlRef = useRef<HTMLSpanElement>(null);

  // Scroll-spy for section hash links on homepage
  useEffect(() => {
    if (barePathname !== "/") {
      setActiveHash("");
      return;
    }

    const hashIds = links.map((l) => getHashId(l.href)).filter((id): id is string => Boolean(id));
    if (hashIds.length === 0) return;

    const syncFromHash = () => {
      const h = window.location.hash.replace(/^#/, "");
      setActiveHash(hashIds.includes(h) ? h : "");
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);

    const onScrollTop = () => {
      if (window.scrollY < 140) setActiveHash("");
    };
    window.addEventListener("scroll", onScrollTop, { passive: true });

    const els = hashIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (els.length === 0) {
      return () => {
        window.removeEventListener("hashchange", syncFromHash);
        window.removeEventListener("scroll", onScrollTop);
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 140) {
          setActiveHash("");
          return;
        }
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveHash(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -58% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("scroll", onScrollTop);
    };
  }, [barePathname, links]);

  const isLinkActive = useCallback(
    (href: string) => {
      if (isExternalUrl(href)) return false;
      const hashId = getHashId(href);
      if (hashId) {
        return barePathname === "/" && activeHash === hashId;
      }
      if (href === "/") {
        return barePathname === "/" && !activeHash;
      }
      return barePathname === href || barePathname.startsWith(`${href}/`);
    },
    [barePathname, activeHash]
  );

  const placeHighlightOn = useCallback((target: HTMLElement | null) => {
    const hl = hlRef.current;
    if (!hl) return;
    if (!target) {
      hl.style.opacity = "0";
      return;
    }
    const hidden = hl.style.opacity !== "1";
    if (hidden) hl.style.transition = "opacity 350ms var(--hello-out)";
    hl.style.width = `${target.offsetWidth}px`;
    hl.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
    void hl.offsetWidth;
    hl.style.opacity = "1";
    if (hidden) {
      requestAnimationFrame(() => {
        if (hl) hl.style.transition = "";
      });
    }
  }, []);

  const syncToActive = useCallback(() => {
    const activeEl = containerRef.current?.querySelector<HTMLElement>('[data-active="true"]') ?? null;
    placeHighlightOn(activeEl);
  }, [placeHighlightOn]);

  useEffect(() => {
    syncToActive();
    window.addEventListener("resize", syncToActive);
    return () => window.removeEventListener("resize", syncToActive);
  }, [syncToActive, barePathname, activeHash, locale]);

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
  }

  return (
    <nav
      aria-label="Primary"
      className="flex items-center gap-2 rounded-full border border-border bg-background px-2 py-2 pl-5 max-w-[calc(100vw-1.5rem)]"
    >
      <Link
        href="/"
        onClick={() => setActiveHash("")}
        className="serif text-[26px] leading-none text-foreground shrink-0 pr-2"
      >
        revy<em className="fade">.</em>
      </Link>

      {/* Desktop links with gliding hover pill */}
      <div
        ref={containerRef}
        className="relative hidden sm:flex items-center gap-0.5"
        onMouseLeave={syncToActive}
      >
        <span
          ref={hlRef}
          aria-hidden="true"
          style={{
            opacity: 0,
            transition:
              "transform 550ms var(--hello-out), width 550ms var(--hello-out), opacity 350ms var(--hello-out)",
          }}
          className="hl pointer-events-none absolute inset-y-0 left-0 rounded-full bg-muted"
        />
        {links.map((link) => {
          const isActive = isLinkActive(link.href);
          const hashId = getHashId(link.href);
          const tkey = link.tkey || HREF_TKEYS[link.href];
          const label = tkey ? t(tkey) : link.label;
          const linkClass = cn(
            "relative z-10 inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] whitespace-nowrap transition-colors duration-[400ms] ease-hello",
            isActive ? "text-foreground" : "text-subtle [@media(hover:hover)]:hover:text-foreground"
          );

          return isExternalUrl(link.href) ? (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={(e) => placeHighlightOn(e.currentTarget)}
              onFocus={(e) => placeHighlightOn(e.currentTarget)}
              className={linkClass}
            >
              {label}
            </a>
          ) : (
            <Link
              key={link.href}
              href={link.href as any}
              aria-current={isActive ? "page" : undefined}
              data-active={isActive ? "true" : "false"}
              onClick={() => {
                if (hashId) setActiveHash(hashId);
                else if (link.href === "/") setActiveHash("");
              }}
              onMouseEnter={(e) => placeHighlightOn(e.currentTarget)}
              onFocus={(e) => placeHighlightOn(e.currentTarget)}
              className={linkClass}
            >
              {label}
            </Link>
          );
        })}
      </div>

      <div className="hidden sm:block h-4 w-px shrink-0 bg-border mx-0.5" />

      {/* Desktop utilities */}
      <div className="hidden sm:flex items-center gap-1">
        <LocaleDropdown />
        <ThemeToggle />

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={user.name}
              className="flex items-center gap-1.5 p-1 rounded-full [@media(hover:hover)]:hover:bg-muted transition-colors duration-[400ms] ease-hello outline-none shrink-0 cursor-pointer"
            >
              <Avatar className="size-8">
                <AvatarImage src={user.avatar_url} alt={user.name} />
                <AvatarFallback className="bg-muted text-foreground text-xs font-medium">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5 text-subtle">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-3 py-2">
                <p className="text-sm font-medium text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {user.role === "admin" ? t("administrator") : t("user")}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/profile")}>
                {t("profile")}
              </DropdownMenuItem>
              {user.role === "admin" && (
                <DropdownMenuItem onClick={() => (window.location.href = "https://admin.revy.my.id")}>
                  {t("admin")}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} variant="destructive">
                {t("logout")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "default", size: "sm" }))}
          >
            {t("login")}
          </Link>
        )}
      </div>

      {/* Mobile controls (< 640px) */}
      <div className="flex sm:hidden items-center gap-1 ml-auto">
        <ThemeToggle />
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Menu"
              />
            }
          >
            <Menu className="size-4" />
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>
                revy<em className="fade">.</em>
              </SheetTitle>
            </SheetHeader>

            <div className="flex flex-col gap-1 mt-2">
              {links.map((link) => {
                const isActive = isLinkActive(link.href);
                const hashId = getHashId(link.href);
                const tkey = link.tkey || HREF_TKEYS[link.href];
                const label = tkey ? t(tkey) : link.label;
                const itemClass = cn(
                  "flex items-center justify-between border-b border-border py-3.5 text-base transition-colors duration-[400ms] ease-hello",
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                );

                return isExternalUrl(link.href) ? (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className={itemClass}
                  >
                    <span>{label}</span>
                    <span className="text-xs text-subtle">↗</span>
                  </a>
                ) : (
                  <SheetClose key={link.href} render={<Link href={link.href as any} />}>
                    <span
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => {
                        if (hashId) setActiveHash(hashId);
                        else if (link.href === "/") setActiveHash("");
                      }}
                      className={itemClass}
                    >
                      <span>{label}</span>
                      {isActive && <span className="size-1.5 rounded-full bg-foreground" />}
                    </span>
                  </SheetClose>
                );
              })}
            </div>

            <div className="mt-auto pt-6 border-t border-border flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <LocaleDropdown />
                <ThemeToggle />
              </div>

              {user ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 py-1">
                    <Avatar className="size-9">
                      <AvatarImage src={user.avatar_url} alt={user.name} />
                      <AvatarFallback className="bg-muted text-foreground text-xs font-medium">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.role === "admin" ? t("administrator") : t("user")}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setMobileOpen(false);
                        router.push("/profile");
                      }}
                    >
                      {t("profile")}
                    </Button>
                    {user.role === "admin" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => (window.location.href = "https://admin.revy.my.id")}
                      >
                        {t("admin")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={handleLogout}
                    >
                      {t("logout")}
                    </Button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "default", size: "default" }), "w-full")}
                >
                  {t("login")}
                </Link>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
