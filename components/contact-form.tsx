"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { submitContactForm } from "@/app/actions/content";
import { useLocale, useTranslations } from "next-intl";

type FieldErrors = Partial<Record<"name" | "email" | "message" | "server", string>>;

const LOCALE_CURRENCY: Record<string, string> = {
  en: "USD",
  id: "IDR",
  fr: "EUR",
  es: "EUR",
  de: "EUR",
};

export function ContactForm() {
  const t = useTranslations("contact");
  const locale = useLocale();
  const fmt = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: LOCALE_CURRENCY[locale] || "USD",
    maximumFractionDigits: 0,
  });
  const scale = locale === "id" ? 1500 : 1;
  const money = (n: number) => fmt.format(n * scale);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: FieldErrors = {};
    if (!name.trim()) next.name = t("errorRequired");
    if (!email.trim()) next.email = t("errorRequired");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t("emailInvalid");
    if (!message.trim()) next.message = t("errorRequired");
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const honeypot = new FormData(e.currentTarget).get("website");
    setSubmitting(true);
    const result = await submitContactForm({ name, email, budget, message, website: String(honeypot ?? "") });
    setSubmitting(false);
    if (result.success) {
      setSubmitted(true);
      setName("");
      setEmail("");
      setBudget("");
      setMessage("");
    } else {
      setErrors({ server: result.error || t("error") });
    }
  }

  if (submitted) {
    return (
      <div className="animate-panel-enter text-center py-12 space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] px-6" role="status">
        <svg viewBox="0 0 24 24" fill="none" stroke="#f46c38" strokeWidth="2" aria-hidden="true" className="size-12 mx-auto">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <p className="text-lg font-medium font-heading">{t("thankYou")}</p>
        <p className="text-sm text-muted-foreground">{t("sentDesc")}</p>
        <Button variant="outline" size="sm" className="rounded-xl px-5" onClick={() => setSubmitted(false)}>{t("sendAnother")}</Button>
      </div>
    );
  }

  const fieldClass =
    "h-12 w-full rounded-xl bg-white/[0.04] border border-white/10 px-4 text-sm text-foreground placeholder:text-muted-foreground/70 transition-[border-color,background-color] duration-300 ease-[var(--hello-out)] hover:border-white/20 focus-visible:bg-white/[0.06] focus-visible:border-[#f46c38] focus-visible:ring-0 focus-visible:outline-none";
  const labelClass = "block text-xs font-medium text-muted-foreground mb-2";

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      {errors.server && (
        <p role="alert" className="animate-panel-enter text-sm text-red-400 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3">
          {errors.server}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="contact-name">{t("nameLabel")} *</label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder={t("name")}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={fieldClass}
          />
          {errors.name && <span id="contact-name-error" className="block text-xs text-red-400 mt-1.5">{errors.name}</span>}
        </div>
        <div>
          <label className={labelClass} htmlFor="contact-email">{t("emailLabel")} *</label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={fieldClass}
          />
          {errors.email && <span id="contact-email-error" className="block text-xs text-red-400 mt-1.5">{errors.email}</span>}
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="contact-budget">{t("budget")}</label>
        <Select value={budget} onValueChange={(v) => setBudget(v || "")}>
          <SelectTrigger id="contact-budget" className={fieldClass}>
            <SelectValue placeholder="—" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} sideOffset={6}>
            <SelectItem value="under-3k">{`< ${money(3000)}`}</SelectItem>
            <SelectItem value="3k-5k">{`${money(3000)} - ${money(5000)}`}</SelectItem>
            <SelectItem value="5k-10k">{`${money(5000)} - ${money(10000)}`}</SelectItem>
            <SelectItem value="over-10k">{`> ${money(10000)}`}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className={labelClass} htmlFor="contact-message">{t("messageLabel")} *</label>
        <Textarea
          id="contact-message"
          name="message"
          placeholder={t("message")}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={5}
          className={`w-full rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 transition-[border-color,background-color] duration-300 ease-[var(--hello-out)] hover:border-white/20 focus-visible:bg-white/[0.06] focus-visible:border-[#f46c38] focus-visible:ring-0 focus-visible:outline-none resize-none ${errors.message ? "border-destructive/60" : ""}`}
        />
        {errors.message && <span id="contact-message-error" className="block text-xs text-red-400 mt-1.5">{errors.message}</span>}
      </div>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-full h-12 rounded-xl bg-[var(--accent-brand-strong)] text-white font-medium text-sm tracking-wide hover:bg-[#f46c38]"
      >
        {submitting && <Spinner aria-hidden="true" className="size-4 mr-2" />}
        {submitting ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
