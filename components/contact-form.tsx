"use client";

import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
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

  const budgetOptions = [
    { value: "under-3k", label: `< ${money(3000)}` },
    { value: "3k-5k", label: `${money(3000)} - ${money(5000)}` },
    { value: "5k-10k", label: `${money(5000)} - ${money(10000)}` },
    { value: "over-10k", label: `> ${money(10000)}` },
  ];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [budget, setBudget] = useState("");
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const ddRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setBudgetOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBudgetOpen(false);
    };
    document.addEventListener("click", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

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
      <div className="animate-panel-enter text-center py-12 space-y-4 rounded-[22px] border border-white/10 px-6" role="status">
        <p className="text-xl font-heading font-medium text-[#f3f1ec]">{t("thankYou")}</p>
        <p className="text-sm text-[#77756f]">{t("sentDesc")}</p>
        <button type="button" className="hello-btn" onClick={() => setSubmitted(false)}>
          <span className="hello-roll">
            <span className="l">{t("sendAnother")}</span>
            <span className="l2" aria-hidden="true">{t("sendAnother")}</span>
          </span>
        </button>
      </div>
    );
  }

  const selectedBudgetLabel = budgetOptions.find((o) => o.value === budget)?.label;

  return (
    <form className="space-y-7" onSubmit={handleSubmit} noValidate>
      {errors.server && (
        <p role="alert" className="animate-panel-enter text-sm text-red-400 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3">
          {errors.server}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <div className="hello-field">
            <input
              id="contact-name"
              name="name"
              autoComplete="name"
              placeholder=" "
              aria-invalid={!!errors.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <label htmlFor="contact-name">{t("nameLabel")} *</label>
          </div>
          {errors.name && <span className="block text-xs text-red-400 mt-1.5">{errors.name}</span>}
        </div>

        <div>
          <div className="hello-field">
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder=" "
              aria-invalid={!!errors.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="contact-email">{t("emailLabel")} *</label>
          </div>
          {errors.email && <span className="block text-xs text-red-400 mt-1.5">{errors.email}</span>}
        </div>
      </div>

      {/* Exact Hello UI Kit underline dropdown with frosted blur menu */}
      <div ref={ddRef} className="relative pt-5">
        <button
          type="button"
          id="contact-budget"
          aria-haspopup="listbox"
          aria-expanded={budgetOpen}
          onClick={() => setBudgetOpen((o) => !o)}
          className="w-full flex items-center justify-between border-b border-white/25 py-2.5 text-left text-[15px] transition-colors duration-300 ease-[var(--hello-out)] hover:border-white/50 focus-visible:outline-none focus-visible:border-[#f3f1ec]"
        >
          <span className={selectedBudgetLabel ? "text-[#f3f1ec]" : "text-[#77756f]"}>
            {selectedBudgetLabel || t("budget")}
          </span>
          <span
            aria-hidden="true"
            className={`text-xs text-[#77756f] transition-transform duration-400 ease-[var(--hello-out)] ${
              budgetOpen ? "rotate-180 text-[#f3f1ec]" : ""
            }`}
          >
            ▾
          </span>
        </button>

        <div
          role="listbox"
          className={`hello-menu absolute left-0 right-0 top-[calc(100%+10px)] z-40 origin-top ${
            budgetOpen
              ? "opacity-100 translate-y-0 scale-100 visible pointer-events-auto"
              : "opacity-0 -translate-y-2 scale-[0.98] invisible pointer-events-none"
          }`}
        >
          {budgetOptions.map((opt) => {
            const active = budget === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setBudget(opt.value);
                  setBudgetOpen(false);
                }}
                className="w-full flex items-center justify-between rounded-[10px] px-3 py-2.5 text-sm text-[#f3f1ec] transition-colors duration-200 hover:bg-white/[0.08]"
              >
                <span>{opt.label}</span>
                {active && <span className="text-xs text-[#f3f1ec]">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="hello-field">
          <textarea
            id="contact-message"
            name="message"
            placeholder=" "
            aria-invalid={!!errors.message}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={4}
          />
          <label htmlFor="contact-message">{t("messageLabel")} *</label>
        </div>
        {errors.message && <span className="block text-xs text-red-400 mt-1.5">{errors.message}</span>}
      </div>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" disabled={submitting} className="hello-btn hello-btn-primary w-full sm:w-auto min-w-[190px]">
        {submitting ? (
          <span className="inline-flex items-center gap-2">
            <Spinner aria-hidden="true" className="size-4" />
            {t("sending")}
          </span>
        ) : (
          <span className="hello-roll">
            <span className="l">{t("submit")}</span>
            <span className="l2" aria-hidden="true">{t("submit")}</span>
          </span>
        )}
      </button>
    </form>
  );
}
