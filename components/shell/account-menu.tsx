"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/auth/AuthProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface ShellUser {
  id: string;
  name: string;
  role: string;
  avatar_url?: string;
}

function getInitials(name: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AccountMenu({
  initialUser,
  showProfileLink = true,
}: {
  initialUser?: ShellUser | null;
  showProfileLink?: boolean;
}) {
  const t = useTranslations("nav");
  const { user: authUser, logout } = useAuth();
  const user: ShellUser | null = initialUser
    ? { ...initialUser, ...(authUser ? { id: authUser.id, role: authUser.role } : {}) }
    : authUser
      ? { id: authUser.id, role: authUser.role, name: authUser.role === "admin" ? "Admin" : "Account" }
      : null;

  if (!user) {
    return (
      <Link
        href="/login"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "min-h-9 px-3.5")}
      >
        {t.has("login") ? t("login") : "Login"}
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={user.name}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-input bg-muted outline-none transition-[border-color,transform] duration-[350ms] ease-hello active:scale-[.96] [@media(hover:hover)]:hover:border-foreground"
      >
        <Avatar className="size-8">
          <AvatarImage src={user.avatar_url || undefined} alt={user.name} />
          <AvatarFallback className="bg-muted text-[11px] font-medium text-foreground">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[200px]">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
          <p className="cap mt-0.5">{user.role}</p>
        </div>
        <DropdownMenuSeparator />
        {showProfileLink ? (
          <DropdownMenuItem render={<Link href="/profile" />}>
            {t.has("profile") ? t("profile") : "Profile"}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          render={<a href="https://api.revy.my.id/account" target="_blank" rel="noopener noreferrer" />}
        >
          {t.has("accountSecurity") ? t("accountSecurity") : "Account security ↗"}
        </DropdownMenuItem>
        {user.role === "admin" ? (
          <DropdownMenuItem
            render={<a href="https://admin.revy.my.id" target="_blank" rel="noopener noreferrer" />}
          >
            {t.has("admin") ? t("admin") : "Admin ↗"}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => logout()}>
          {t.has("logout") ? t("logout") : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
