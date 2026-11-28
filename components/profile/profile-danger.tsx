"use client";

import * as React from "react";
import { TrashIcon } from "lucide-react";
import { toast } from "sonner";
import { deleteAccount } from "@/app/actions/auth";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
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

export function ProfileDanger({ provider }: { provider: string }) {
  const { logout } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [deletePassword, setDeletePassword] = React.useState("");
  const [deleteConfirmText, setDeleteConfirmText] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);

  async function handleDeleteAccount() {
    if (provider === "credentials" && deletePassword.length < 1) {
      toast.error("Please enter your password");
      return;
    }
    if (deleteConfirmText !== "DELETE") {
      toast.error("Please type DELETE to confirm");
      return;
    }
    setDeleting(true);
    const result = await deleteAccount(deletePassword);
    if (result.success) {
      toast.success("Account deleted successfully");
      await logout();
    } else {
      toast.error(result.error || "Failed to delete account");
    }
    setDeleting(false);
  }

  return (
    <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
      <p className="cap text-destructive md:pt-1">Danger zone</p>
      <div className="space-y-4">
        <p className="max-w-[48ch] text-sm text-muted-foreground">
          Permanently delete your account and all associated profile data. This action cannot be undone.
        </p>
        <Button variant="destructive" size="sm" onClick={() => setShowDeleteConfirm(true)}>
          <TrashIcon className="size-3.5" />
          Delete Account
        </Button>
      </div>

      <AlertDialog
        open={showDeleteConfirm}
        onOpenChange={(open) => {
          setShowDeleteConfirm(open);
          if (!open) {
            setDeletePassword("");
            setDeleteConfirmText("");
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete account.</AlertDialogTitle>
            <AlertDialogDescription>
              All your data will be permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col gap-5 py-2">
            {provider === "credentials" ? (
              <Field id="delete-account-password" label="Password">
                <input
                  id="delete-account-password"
                  type="password"
                  placeholder=" "
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                />
              </Field>
            ) : null}
            <Field id="delete-account-confirm" label="Type DELETE to confirm">
              <input
                id="delete-account-confirm"
                placeholder=" "
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
              />
            </Field>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={deleteConfirmText !== "DELETE" || deleting}
            >
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
