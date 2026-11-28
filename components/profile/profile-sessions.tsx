"use client";

import * as React from "react";
import { LogOutIcon, MonitorIcon, SmartphoneIcon } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListRow } from "@/components/ui/list-row";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatDate } from "@/lib/utils";

interface Session {
  id: string;
  token: string;
  created_at: string;
  expires_at: string;
  user_agent: string;
  ip_address: string;
  is_current: boolean;
}

function parseDevice(ua: string) {
  if (!ua) return { browser: "Unknown", os: "Unknown", device: "desktop" };
  const isMobile = /mobile|android|iphone|ipad/i.test(ua);
  const isTablet = /ipad|tablet/i.test(ua);
  let browser = "Unknown";
  if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Edg/")) browser = "Edge";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Safari/")) browser = "Safari";
  let os = "Unknown";
  if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac OS")) os = "macOS";
  else if (ua.includes("Linux")) os = "Linux";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
  const device = isTablet ? "tablet" : isMobile ? "mobile" : "desktop";
  return { browser, os, device };
}

export function ProfileSessions() {
  const [sessions, setSessions] = React.useState<Session[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [logoutAllConfirm, setLogoutAllConfirm] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState<string | null>(null);

  const fetchSessions = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ sessions: Session[] }>("/api/auth/sessions");
      setSessions(data.sessions || []);
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  React.useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  async function handleLogoutSession(sessionId: string) {
    setLoggingOut(sessionId);
    try {
      await apiFetch("/api/auth/revoke", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      toast.success("Session logged out");
    } catch {
      toast.error("Failed to logout session");
    }
    setLoggingOut(null);
  }

  async function handleLogoutAll() {
    setLoggingOut("all");
    try {
      await apiFetch("/api/auth/revoke", {
        method: "POST",
        body: JSON.stringify({ revokeAll: true }),
      });
      toast.success("All other sessions logged out");
      fetchSessions();
    } catch {
      toast.error("Failed to logout all sessions");
    }
    setLoggingOut(null);
    setLogoutAllConfirm(false);
  }

  const otherCount = sessions.filter((s) => !s.is_current).length;

  return (
    <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
      <p className="cap md:pt-1">Active sessions</p>
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">
          Devices currently signed in to your account.
        </p>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : sessions.length === 0 ? (
          <EmptyState
            title={
              <>
                No active sessions<em>.</em>
              </>
            }
          />
        ) : (
          <div className="border-t border-border">
            {sessions.map((session) => {
              const device = parseDevice(session.user_agent);
              const Icon =
                device.device === "mobile" || device.device === "tablet"
                  ? SmartphoneIcon
                  : MonitorIcon;
              return (
                <ListRow key={session.id} compact>
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="size-4 shrink-0 text-subtle" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          {device.browser} on {device.os}
                        </p>
                        {session.is_current ? <Badge dot="ok">Current</Badge> : null}
                      </div>
                      <p className="text-xs text-subtle tabular-nums">
                        {formatDate(session.created_at)} · {session.ip_address || "Unknown IP"}
                      </p>
                    </div>
                  </div>
                  {!session.is_current ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Revoke session"
                      className="text-destructive"
                      loading={loggingOut === session.id}
                      onClick={() => handleLogoutSession(session.id)}
                    >
                      <LogOutIcon className="size-4" />
                    </Button>
                  ) : null}
                </ListRow>
              );
            })}
          </div>
        )}

        {otherCount > 0 ? (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setLogoutAllConfirm(true)}
          >
            <LogOutIcon className="size-3.5" />
            Logout all other devices
          </Button>
        ) : null}
      </div>

      <AlertDialog open={logoutAllConfirm} onOpenChange={(open) => setLogoutAllConfirm(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Logout all devices.</AlertDialogTitle>
            <AlertDialogDescription>
              All other sessions will be signed out. You will remain signed in on this device.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogoutAll} disabled={loggingOut === "all"}>
              Logout all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
