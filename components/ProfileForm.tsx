"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { updateProfile } from "@/app/actions/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ProfileIdentity,
  type ProfileIdentityValues,
} from "@/components/profile/profile-identity";
import { ProfileSecurity } from "@/components/profile/profile-security";
import { ProfileSessions } from "@/components/profile/profile-sessions";
import { ProfileDanger } from "@/components/profile/profile-danger";
import { formatDate, getInitials } from "@/lib/utils";

interface ProfileFormProps {
  profile: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar_url: string;
    provider: string;
    created_at: string;
    bio?: string;
    website?: string;
    dob?: string;
    username?: string;
    github_readme_url?: string;
  };
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const t = useTranslations("profile");
  const tCommon = useTranslations("common");
  const tLocale = useLocale();
  const locale =
    tLocale ||
    (typeof window !== "undefined" && window.location.pathname.startsWith("/id") ? "id" : "en");

  const initialValues: ProfileIdentityValues = React.useMemo(
    () => ({
      name: profile.name || "",
      avatarUrl: profile.avatar_url || "",
      bio: profile.bio || "",
      website: profile.website || "",
      dob: profile.dob || "",
      username: profile.username || "",
      githubReadmeUrl: profile.github_readme_url || "",
    }),
    [profile]
  );

  const [savedValues, setSavedValues] = React.useState<ProfileIdentityValues>(initialValues);
  const [values, setValues] = React.useState<ProfileIdentityValues>(initialValues);
  const [saving, setSaving] = React.useState(false);

  const isDirty =
    values.name !== savedValues.name ||
    values.avatarUrl !== savedValues.avatarUrl ||
    values.bio !== savedValues.bio ||
    values.website !== savedValues.website ||
    values.dob !== savedValues.dob ||
    values.username !== savedValues.username ||
    values.githubReadmeUrl !== savedValues.githubReadmeUrl;

  function handleFieldChange<K extends keyof ProfileIdentityValues>(
    key: K,
    value: ProfileIdentityValues[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleReset() {
    setValues(savedValues);
  }

  async function handleSaveProfile() {
    setSaving(true);
    const result = await updateProfile({
      name: values.name,
      avatarUrl: values.avatarUrl,
      bio: values.bio,
      website: values.website,
      dob: values.dob,
      username: values.username,
      githubReadmeUrl: values.githubReadmeUrl,
    });
    if (result.success) {
      setSavedValues(values);
      toast.success(t("updateSuccess"));
    } else {
      toast.error(result.error || t("updateError"));
    }
    setSaving(false);
  }

  return (
    <div className="space-y-10 pt-4 pb-20">
      {/* Identity Header */}
      <header className="flex flex-wrap items-center gap-6">
        <Avatar className="size-20 border border-input">
          <AvatarImage src={values.avatarUrl} alt={values.name} />
          <AvatarFallback className="text-xl">{getInitials(values.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="serif text-[clamp(36px,6vw,56px)] leading-[1.0] text-foreground">
              {values.name || t("title")}
              <em>.</em>
            </h1>
            <Badge dot={profile.role === "admin" ? "info" : "ok"}>{profile.role}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {profile.email} · Member since {formatDate(profile.created_at)}
          </p>
        </div>
      </header>

      {/* Settings Tabs */}
      <Tabs defaultValue="identity">
        <TabsList>
          <TabsTrigger value="identity">{locale === "id" ? "Profil" : t("title")}</TabsTrigger>
          <TabsTrigger value="security">{locale === "id" ? "Keamanan" : t("security")}</TabsTrigger>
          <TabsTrigger value="sessions">{locale === "id" ? "Sesi" : t("activeSessions")}</TabsTrigger>
          <TabsTrigger value="danger">{locale === "id" ? "Zona bahaya" : t("dangerZone")}</TabsTrigger>
        </TabsList>

        <TabsContent value="identity">
          <ProfileIdentity
            email={profile.email}
            locale={locale}
            values={values}
            onChange={handleFieldChange}
          />
        </TabsContent>

        <TabsContent value="security">
          <ProfileSecurity provider={profile.provider} />
        </TabsContent>

        <TabsContent value="sessions">
          <ProfileSessions />
        </TabsContent>

        <TabsContent value="danger">
          <ProfileDanger provider={profile.provider} />
        </TabsContent>
      </Tabs>

      {/* Sticky bottom-center unsaved changes pill */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4"
      >
        {isDirty ? (
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-input bg-background py-2 pl-5 pr-2 shadow-[0_12px_40px_-12px_rgba(0,0,0,.45)] animate-[hello-item-in_450ms_var(--hello-out)_both]">
            <span className="text-xs text-muted-foreground">
              {locale === "id" ? "Perubahan belum disimpan" : "Unsaved changes"}
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={handleReset} disabled={saving}>
              {tCommon("cancel")}
            </Button>
            <Button type="button" size="sm" onClick={handleSaveProfile} loading={saving}>
              {tCommon("save")}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
