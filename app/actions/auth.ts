"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import {
  deleteSession,
  deleteAccount as authDeleteAccount,
  getCurrentSessionToken,
  hashPassword,
  comparePassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

const DEBUG = process.env.NODE_ENV !== "production" || process.env.AUTH_DEBUG === "true";

function serverAuthError(label: string, err: unknown) {
  console.error(`[Auth Server Error] ${label}`, err);
  if (DEBUG && err instanceof Error) {
    console.error("  message:", err.message);
    console.error("  stack:", err.stack);
  }
}

function isAllowedHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true; // allow clearing the field
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function logoutAction() {
  await deleteSession();
}

// ============================================================
// SSO callback — token issued by mrevi-api, stored in the
// httpOnly `session` cookie so server components keep working.
// ============================================================

export async function setSessionCookie(token: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!token) return { success: false, error: "No token provided" };

    const { verifyToken } = await import("@/lib/auth");
    const payload = await verifyToken(token);
    if (!payload?.userId || !payload?.token) {
      return { success: false, error: "Invalid token" };
    }

    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    cookieStore.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return { success: true };
  } catch (e) {
    serverAuthError("setSessionCookie exception", e);
    return { success: false, error: e instanceof Error ? e.message : "Failed to set session" };
  }
}

export async function clearSessionCookie(): Promise<{ success: boolean }> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.delete("session");
  return { success: true };
}

export async function updateProfile(
  data: { name?: string; avatarUrl?: string; bio?: string; website?: string; dob?: string; username?: string; githubReadmeUrl?: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    const { getSession } = await import("@/lib/auth");
    const currentUser = await getSession();
    if (!currentUser) return { success: false, error: "Not authenticated" };
    const userId = currentUser.id;
    const db = getDb();
    const updateData: Record<string, string> = {};

    if (data.name !== undefined) {
      const name = data.name.trim();
      if (name.length > 100) {
        return { success: false, error: "Name must be 100 characters or fewer" };
      }
      updateData.name = name;
    }

    if (data.bio !== undefined) {
      if (data.bio.length > 2000) {
        return { success: false, error: "Bio must be 2000 characters or fewer" };
      }
      updateData.bio = data.bio;
    }

    if (data.avatarUrl !== undefined) {
      if (!isAllowedHttpUrl(data.avatarUrl)) {
        return { success: false, error: "Avatar URL must use http:// or https://" };
      }
      updateData.avatar_url = data.avatarUrl.trim();
    }

    if (data.website !== undefined) {
      if (!isAllowedHttpUrl(data.website)) {
        return { success: false, error: "Website URL must use http:// or https://" };
      }
      updateData.website = data.website.trim();
    }

    if (data.githubReadmeUrl !== undefined) {
      if (!isAllowedHttpUrl(data.githubReadmeUrl)) {
        return { success: false, error: "GitHub README URL must use http:// or https://" };
      }
      updateData.github_readme_url = data.githubReadmeUrl.trim();
    }

    if (data.dob !== undefined) updateData.dob = data.dob;

    if (data.username !== undefined) {
      const username = data.username.trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9_-]{2,29}$/.test(username)) {
        return { success: false, error: "Username: 3-30 chars, lowercase letters, numbers, - or _" };
      }
      const { data: taken } = await db
        .from("users")
        .select("id")
        .eq("username", username)
        .neq("id", userId)
        .maybeSingle();
      if (taken) return { success: false, error: "Username already taken" };
      updateData.username = username;
    }

    let { error } = await db.from("users").update(updateData).eq("id", userId);
    if (error && /github_readme_url/.test(error.message)) {
      // Column migration (008) not run yet: save everything else, drop README URL.
      delete updateData.github_readme_url;
      ({ error } = await db.from("users").update(updateData).eq("id", userId));
      if (!error) return { success: true };
    }
    if (error) return { success: false, error: error.message };

    revalidatePath("/", "layout");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update profile" };
  }
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { getSession } = await import("@/lib/auth");
    const user = await getSession();
    if (!user) return { success: false, error: "Not authenticated" };

    if (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 72) {
      return { success: false, error: "New password must be between 8 and 72 characters" };
    }

    const db = getDb();
    const { data: userData, error: fetchError } = await db
      .from("users")
      .select("password_hash")
      .eq("id", user.id)
      .single();

    if (fetchError || !userData) return { success: false, error: "User not found" };

    if (userData.password_hash) {
      const isValid = await comparePassword(currentPassword, userData.password_hash);
      if (!isValid) return { success: false, error: "Current password is incorrect" };
    }

    const newHash = await hashPassword(newPassword);
    const { error } = await db.from("users").update({ password_hash: newHash }).eq("id", user.id);
    if (error) return { success: false, error: error.message };

    // Revoke all other active sessions for this user after password change
    const currentToken = await getCurrentSessionToken();
    if (currentToken) {
      await db.from("sessions").delete().eq("user_id", user.id).neq("token", currentToken);
    } else {
      await db.from("sessions").delete().eq("user_id", user.id);
    }

    return { success: true };
  } catch {
    return { success: false, error: "Failed to change password" };
  }
}

export async function deleteAccount(
  password: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { getSession } = await import("@/lib/auth");
    const user = await getSession();
    if (!user) return { success: false, error: "Not authenticated" };
    return await authDeleteAccount(user.id, password);
  } catch {
    return { success: false, error: "Failed to delete account" };
  }
}

export async function getOrCreateApiKeyAction(): Promise<{
  success: boolean;
  error?: string;
  key?: string;
  id?: string;
  keyPrefix?: string;
  rateLimit?: number;
  isActive?: boolean;
  createdAt?: string;
  lastUsedAt?: string | null;
  usageCount?: number;
}> {
  try {
    const { getSession } = await import("@/lib/auth");
    const user = await getSession();
    if (!user) return { success: false, error: "Not authenticated" };

    const db = getDb();
    
    const { data: existingKey, error: fetchError } = await db
      .from("api_keys")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError) {
      if (fetchError.message.includes("does not exist")) {
        return {
          success: false,
          error: "API Keys table does not exist. Please run migration 003_add_api_keys.sql in Supabase SQL editor first."
        };
      }
      return { success: false, error: fetchError.message };
    }

    if (existingKey) {
      // Count usage in last hour
      const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
      const { count } = await db
        .from("api_key_usage")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("used_at", oneHourAgo);

      return {
        success: true,
        id: existingKey.id,
        keyPrefix: existingKey.key_prefix,
        rateLimit: existingKey.rate_limit,
        isActive: existingKey.is_active,
        createdAt: existingKey.created_at,
        lastUsedAt: existingKey.last_used_at,
        usageCount: count || 0,
      };
    }

    const rawKey = "rv_" + crypto.randomBytes(24).toString("hex");
    const keyPrefix = rawKey.substring(0, 11);
    const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

    const { data: newKey, error: insertError } = await db
      .from("api_keys")
      .insert({
        user_id: user.id,
        name: "Default Key",
        key_hash: keyHash,
        key_prefix: keyPrefix,
        rate_limit: 100,
        is_active: true,
      })
      .select()
      .single();

    if (insertError) return { success: false, error: insertError.message };

    return {
      success: true,
      key: rawKey,
      id: newKey.id,
      keyPrefix: newKey.key_prefix,
      rateLimit: newKey.rate_limit,
      isActive: newKey.is_active,
      createdAt: newKey.created_at,
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to get or create API key" };
  }
}

export async function regenerateApiKeyAction(): Promise<{
  success: boolean;
  error?: string;
  key?: string;
  id?: string;
  keyPrefix?: string;
  rateLimit?: number;
  isActive?: boolean;
  createdAt?: string;
}> {
  try {
    const { getSession } = await import("@/lib/auth");
    const user = await getSession();
    if (!user) return { success: false, error: "Not authenticated" };

    const db = getDb();

    const { error: deleteError } = await db
      .from("api_keys")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) {
      if (deleteError.message.includes("does not exist")) {
        return {
          success: false,
          error: "API Keys table does not exist. Please run migration 003_add_api_keys.sql in Supabase SQL editor first."
        };
      }
      return { success: false, error: deleteError.message };
    }

    const rawKey = "rv_" + crypto.randomBytes(24).toString("hex");
    const keyPrefix = rawKey.substring(0, 11);
    const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

    const { data: newKey, error: insertError } = await db
      .from("api_keys")
      .insert({
        user_id: user.id,
        name: "Default Key",
        key_hash: keyHash,
        key_prefix: keyPrefix,
        rate_limit: 100,
        is_active: true,
      })
      .select()
      .single();

    if (insertError) return { success: false, error: insertError.message };

    return {
      success: true,
      key: rawKey,
      id: newKey.id,
      keyPrefix: newKey.key_prefix,
      rateLimit: newKey.rate_limit,
      isActive: newKey.is_active,
      createdAt: newKey.created_at,
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to regenerate API key" };
  }
}
