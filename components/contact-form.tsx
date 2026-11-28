"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitContactForm } from "@/app/actions/content";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const budgetOptions = [
    { value: "under-3k", label: `< ${money(3000)}` },
    { value: "3k-5k", label: `${money(3000)} - ${money(5000)}` },
    { value: "5k-10k", label: `${money(5000)} - ${money(10000)}` },
    { value: "over-10k", label: `> ${money(10000)}` },
  ];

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
      <div
        className="text-center py-12 space-y-4 rounded-3xl border border-border bg-card px-6"
        role="status"
      >
        <p className="serif text-[32px] leading-[1.1] text-foreground">{t("thankYou")}</p>
        <p className="text-sm text-muted-foreground">{t("sentDesc")}</p>
        <Button type="button" variant="outline" onClick={() => setSubmitted(false)}>
          {t("sendAnother")}
        </Button>
      </div>
    );
  }

  const selectedBudgetLabel = budgetOptions.find((o) => o.value === budget)?.label;

  return (
    <form className="space-y-7" onSubmit={handleSubmit} noValidate>
      {errors.server && (
        <Alert variant="destructive">
          <AlertDescription>{errors.server}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Field id="contact-name" label={`${t("nameLabel")} *`} error={errors.name}>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder=" "
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </Field>

        <Field id="contact-email" label={`${t("emailLabel")} *`} error={errors.email}>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder=" "
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
      </div>

      <div className="pt-2">
        <Select value={budget} onValueChange={(v) => setBudget(v ?? "")}>
          <SelectTrigger
            id="contact-budget"
            aria-label={t("budget")}
            className="w-full rounded-none border-0 border-b border-input px-0 py-2.5 text-base"
          >
            <SelectValue placeholder={t("budget")}>
              {selectedBudgetLabel || t("budget")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {budgetOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Field id="contact-message" label={`${t("messageLabel")} *`} error={errors.message}>
        <textarea
          id="contact-message"
          name="message"
          placeholder=" "
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={4}
        />
      </Field>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Button type="submit" variant="default" loading={submitting} className="w-full sm:w-auto min-w-[190px]">
        {t("submit")}
      </Button>
    </form>
  );
}
