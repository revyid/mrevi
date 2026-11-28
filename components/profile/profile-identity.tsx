"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/components/ui/field";
import { ImageUpload } from "@/components/ImageUpload";
import { renderMarkdown } from "@/lib/markdown";

export interface ProfileIdentityValues {
  name: string;
  avatarUrl: string;
  bio: string;
  website: string;
  dob: string;
  username: string;
  githubReadmeUrl: string;
}

export interface ProfileIdentityProps {
  email: string;
  locale: string;
  values: ProfileIdentityValues;
  onChange: <K extends keyof ProfileIdentityValues>(key: K, value: ProfileIdentityValues[K]) => void;
}

export function ProfileIdentity({ email, locale, values, onChange }: ProfileIdentityProps) {
  const t = useTranslations("profile");

  return (
    <div className="space-y-10">
      {/* Avatar section */}
      <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
        <p className="cap md:pt-2">{t("changeAvatar")}</p>
        <div className="max-w-[560px]">
          <ImageUpload
            onUpload={(url) => onChange("avatarUrl", url)}
            currentImage={values.avatarUrl}
          />
        </div>
      </section>

      {/* Basic Info */}
      <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
        <p className="cap md:pt-2">{t("profileInformation")}</p>
        <div className="max-w-[560px] space-y-7">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field id="profile-name" label={t("displayName")}>
              <input
                id="profile-name"
                autoComplete="name"
                placeholder=" "
                value={values.name}
                onChange={(e) => onChange("name", e.target.value)}
              />
            </Field>
            <Field id="profile-email" label="Email">
              <input
                id="profile-email"
                autoComplete="email"
                placeholder=" "
                value={email}
                disabled
                className="opacity-55 cursor-not-allowed"
              />
            </Field>
          </div>

          <div className="space-y-2">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Field id="profile-username" label="Username">
                  <input
                    id="profile-username"
                    placeholder=" "
                    value={values.username}
                    onChange={(e) => onChange("username", e.target.value)}
                    className="font-mono"
                  />
                </Field>
              </div>
              {values.username ? (
                <a
                  href={`/${locale}/user/${values.username}`}
                  className="tlink shrink-0 pb-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  /user/{values.username}
                </a>
              ) : null}
            </div>
          </div>

          <div className="space-y-3">
            <Field id="profile-bio" label={t("bio")}>
              <textarea
                id="profile-bio"
                placeholder=" "
                value={values.bio}
                onChange={(e) => onChange("bio", e.target.value)}
                rows={3}
                aria-describedby="profile-bio-hint"
              />
            </Field>
            <p id="profile-bio-hint" className="text-xs text-subtle">
              {t("bioMarkdownHint")}
            </p>
            {values.bio.trim() ? (
              <div
                aria-hidden="true"
                className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground space-y-2 [&_h1]:text-lg [&_h2]:text-base [&_h3]:text-sm [&_h1]:font-medium [&_h2]:font-medium [&_h3]:font-medium [&_ul]:list-disc [&_ul]:pl-5 [&_blockquote]:border-l [&_blockquote]:border-input [&_blockquote]:pl-3 [&_a]:tlink [&_a]:text-foreground [&_code]:font-mono [&_code]:text-xs"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(values.bio) }}
              />
            ) : null}
          </div>
        </div>
      </section>

      {/* Links & Details */}
      <section className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-8 md:grid-cols-[150px_1fr]">
        <p className="cap md:pt-2">{t("website")}</p>
        <div className="max-w-[560px] space-y-7">
          <Field id="profile-website" label={t("website")}>
            <input
              id="profile-website"
              type="url"
              autoComplete="url"
              placeholder=" "
              value={values.website}
              onChange={(e) => onChange("website", e.target.value)}
            />
          </Field>

          <div className="space-y-2">
            <Field id="profile-readme" label="GitHub README.md URL">
              <input
                id="profile-readme"
                type="url"
                autoComplete="url"
                placeholder=" "
                value={values.githubReadmeUrl}
                onChange={(e) => onChange("githubReadmeUrl", e.target.value)}
              />
            </Field>
            <p className="text-xs text-subtle">
              {locale === "id"
                ? "Link repo GitHub — README.md repo itu otomatis muncul di profil publik"
                : "GitHub repo link — its README.md auto-shows on your public profile"}
            </p>
          </div>

          <Field id="profile-dob" label={t("dateOfBirth")}>
            <input
              id="profile-dob"
              type="date"
              placeholder=" "
              value={values.dob}
              onChange={(e) => onChange("dob", e.target.value)}
            />
          </Field>
        </div>
      </section>
    </div>
  );
}
