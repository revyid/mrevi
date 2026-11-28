"use client";

import * as React from "react";
import { Check, Copy, KeyIcon, TrashIcon } from "lucide-react";
import { toast } from "sonner";
import { changePassword, getOrCreateApiKeyAction, regenerateApiKeyAction } from "@/app/actions/auth";
import { apiFetch } from "@/lib/api-client";
import { TotpPanel } from "@/components/totp-panel";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { ListRow } from "@/components/ui/list-row";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

interface Passkey {
  id: string;
  name: string;
  device_type: string;
  created_at: string;
  last_used_at: string | null;
}

interface ApiKeyMeta {
  id: string;
  keyPrefix: string;
  rateLimit: number;
  isActive: boolean;
  createdAt: string;
  lastUsedAt?: string | null;
  usageCount?: number;
}

export function ProfileSecurity({ provider }: { provider: string }) {
  // Password
  const [showPasswordModal, setShowPasswordModal] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [changingPassword, setChangingPassword] = React.useState(false);

  // Passkeys
  const [passkeys, setPasskeys] = React.useState<Passkey[]>([]);
  const [loadingPasskeys, setLoadingPasskeys] = React.useState(true);
  const [deletePasskeyId, setDeletePasskeyId] = React.useState<string | null>(null);

  // API Key
  const [apiKeyMeta, setApiKeyMeta] = React.useState<ApiKeyMeta | null>(null);
  const [loadingApiKey, setLoadingApiKey] = React.useState(true);
  const [regenConfirm, setRegenConfirm] = React.useState(false);
  const [regeningKey, setRegeningKey] = React.useState(false);
  const [copiedApiKey, setCopiedApiKey] = React.useState(false);
  const [storedKey, setStoredKey] = React.useState<string>("");

  const fetchPasskeys = React.useCallback(async () => {
    setLoadingPasskeys(true);
    try {
      const data = await apiFetch<{ passkeys: Passkey[] }>("/api/auth/passkey/list");
      setPasskeys(data.passkeys || []);
    } catch {
      /* ignore */
    }
    setLoadingPasskeys(false);
  }, []);

  const fetchApiKey = React.useCallback(async () => {
    setLoadingApiKey(true);
    try {
      const result = await getOrCreateApiKeyAction();
      if (result.success && result.id) {
        setApiKeyMeta({
          id: result.id,
          keyPrefix: result.keyPrefix!,
          rateLimit: result.rateLimit!,
          isActive: result.isActive!,
          createdAt: result.createdAt!,
          lastUsedAt: result.lastUsedAt,
          usageCount: result.usageCount,
        });
        if (result.key) {
          try {
            localStorage.setItem(`mrevi_api_key_${result.id}`, result.key);
          } catch {
            /* ignore */
          }
          setStoredKey(result.key);
        } else {
          try {
            setStoredKey(localStorage.getItem(`mrevi_api_key_${result.id}`) || "");
          } catch {
            /* ignore */
          }
        }
      }
    } catch {
      /* ignore */
    }
    setLoadingApiKey(false);
  }, []);

  React.useEffect(() => {
    fetchPasskeys();
    fetchApiKey();
  }, [fetchPasskeys, fetchApiKey]);

  async function handleChangePassword() {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setChangingPassword(true);
    const result = await changePassword(
      provider === "credentials" ? currentPassword : "",
      newPassword
    );
    if (result.success) {
      toast.success("Password saved — you can now sign in with email & password");
      setShowPasswordModal(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      toast.error(result.error || "Failed to change password");
    }
    setChangingPassword(false);
  }

  function handleAddPasskey() {
    const authBase = process.env.NEXT_PUBLIC_AUTH_URL || "https://api.revy.my.id";
    window.location.href = `${authBase}/account?tab=passkeys`;
  }

  async function handleDeletePasskey() {
    if (!deletePasskeyId) return;
    try {
      await apiFetch(`/api/auth/passkey/${deletePasskeyId}`, { method: "DELETE" });
      setPasskeys((prev) => prev.filter((p) => p.id !== deletePasskeyId));
      toast.success("Passkey deleted");
    } catch {
      toast.error("Failed to delete passkey");
    }
    setDeletePasskeyId(null);
  }

  async function handleRegenApiKey() {
    setRegeningKey(true);
    const result = await regenerateApiKeyAction();
    if (result.success && result.id) {
      setApiKeyMeta({
        id: result.id,
        keyPrefix: result.keyPrefix!,
        rateLimit: result.rateLimit!,
        isActive: result.isActive!,
        createdAt: result.createdAt!,
      });
      if (result.key) {
        try {
          localStorage.setItem(`mrevi_api_key_${result.id}`, result.key);
        } catch {
          /* ignore */
        }
        setStoredKey(result.key);
      }
      toast.success("API key regenerated");
    } else {
      toast.error(result.error || "Failed to regenerate API key");
    }
    setRegenConfirm(false);
    setRegeningKey(false);
  }

  function copyApiKey() {
    if (!storedKey) {
      toast.error("Full key not available — regenerate to reveal it");
      return;
    }
    navigator.clipboard.writeText(storedKey);
    setCopiedApiKey(true);
    toast.success("API key copied");
    setTimeout(() => setCopiedApiKey(false), 2000);
  }

  return (
    <div className="space-y-10">
      {/* Password */}
      <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
        <p className="cap md:pt-1">Password</p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-[44ch] text-sm text-muted-foreground">
            {provider === "credentials"
              ? "Update the password used to sign in with your email."
              : "No password yet — set one to sign in with email & password."}
          </p>
          <Button variant="outline" size="sm" onClick={() => setShowPasswordModal(true)}>
            {provider === "credentials" ? "Change Password" : "Set Password"}
          </Button>
        </div>
      </section>

      {/* Two-Factor Authentication (TOTP) */}
      <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
        <p className="cap md:pt-1">Authenticator</p>
        <div className="min-w-0">
          <TotpPanel />
        </div>
      </section>

      {/* Passkeys */}
      <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
        <p className="cap md:pt-1">Passkeys</p>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Sign in without a password using fingerprint, Face ID, or a security key.
          </p>

          {loadingPasskeys ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : passkeys.length === 0 ? (
            <p className="text-sm text-subtle">No passkeys registered yet.</p>
          ) : (
            <div className="border-t border-border">
              {passkeys.map((pk) => (
                <ListRow key={pk.id} compact>
                  <div className="flex min-w-0 items-center gap-3">
                    <KeyIcon className="size-4 shrink-0 text-subtle" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{pk.name}</p>
                      <p className="text-xs text-subtle">
                        {pk.device_type === "multiDevice" ? "Multi-device" : "Single-device"} · Created{" "}
                        {formatDate(pk.created_at)}
                        {pk.last_used_at ? ` · Last used ${formatDate(pk.last_used_at)}` : ""}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${pk.name}`}
                    className="text-destructive"
                    onClick={() => setDeletePasskeyId(pk.id)}
                  >
                    <TrashIcon className="size-4" />
                  </Button>
                </ListRow>
              ))}
            </div>
          )}

          <Button variant="outline" size="sm" onClick={handleAddPasskey}>
            <KeyIcon className="size-3.5" />
            Add Passkey
          </Button>
        </div>
      </section>

      {/* API Key */}
      <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
        <p className="cap md:pt-1">API Key</p>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Use this key to access the portfolio API programmatically.
          </p>

          {loadingApiKey ? (
            <Skeleton className="h-12 w-full rounded-xl" />
          ) : !apiKeyMeta ? (
            <p className="text-sm text-subtle">No API key found.</p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <code className="flex-1 break-all select-all rounded-2xl border border-border bg-card px-4 py-3 font-mono text-xs text-foreground">
                  {storedKey || `${apiKeyMeta.keyPrefix}${"•".repeat(30)}`}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyApiKey}
                  disabled={!storedKey}
                  className="shrink-0"
                >
                  {copiedApiKey ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedApiKey ? "Copied" : "Copy"}
                </Button>
              </div>

              {!storedKey ? (
                <p className="text-xs text-subtle">
                  Full key is hidden for security. Regenerate below to reveal a new key.
                </p>
              ) : null}

              <div className="space-y-1 text-xs text-muted-foreground tabular-nums">
                <p>
                  Rate limit: {apiKeyMeta.rateLimit} requests / hour
                  {apiKeyMeta.usageCount !== undefined ? (
                    <span
                      className={
                        apiKeyMeta.usageCount >= apiKeyMeta.rateLimit
                          ? "ml-2 text-destructive"
                          : "ml-2 text-ok-text"
                      }
                    >
                      ({apiKeyMeta.usageCount} used this hour)
                    </span>
                  ) : null}
                </p>
                {apiKeyMeta.lastUsedAt ? <p>Last used: {formatDate(apiKeyMeta.lastUsedAt)}</p> : null}
                <p>Created: {formatDate(apiKeyMeta.createdAt)}</p>
              </div>

              <Button variant="outline" size="sm" onClick={() => setRegenConfirm(true)}>
                Regenerate Key
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Change / Set Password Dialog */}
      <Dialog open={showPasswordModal} onOpenChange={(open) => setShowPasswordModal(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {provider === "credentials" ? "Change password." : "Set password."}
            </DialogTitle>
            <DialogDescription>
              {provider === "credentials"
                ? "Enter your current password and choose a new one."
                : "Create a password to sign in with email & password on any device."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-5 py-2">
            {provider === "credentials" ? (
              <Field id="profile-current-password" label="Current Password">
                <input
                  id="profile-current-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder=" "
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </Field>
            ) : null}
            <Field id="profile-new-password" label="New Password (min 6 chars)">
              <input
                id="profile-new-password"
                type="password"
                autoComplete="new-password"
                placeholder=" "
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </Field>
            <Field id="profile-confirm-password" label="Confirm New Password">
              <input
                id="profile-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder=" "
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setShowPasswordModal(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleChangePassword} loading={changingPassword}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Passkey Confirm */}
      <AlertDialog open={Boolean(deletePasskeyId)} onOpenChange={(open) => !open && setDeletePasskeyId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete passkey.</AlertDialogTitle>
            <AlertDialogDescription>
              This passkey will be permanently removed from your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePasskey}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Regenerate API Key Confirm */}
      <AlertDialog open={regenConfirm} onOpenChange={(open) => setRegenConfirm(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Regenerate API key.</AlertDialogTitle>
            <AlertDialogDescription>
              Any existing scripts using your old API key will stop working immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRegenApiKey} disabled={regeningKey}>
              Regenerate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
