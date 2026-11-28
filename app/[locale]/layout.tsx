import type { Metadata } from "next";
import { Inter_Tight, Instrument_Serif } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/shell/site-header";
import { SiteFooter } from "@/components/shell/site-footer";
import { HashScroller } from "@/components/shell/hash-scroller";
import { ViewportLogger } from "@/components/viewport-logger";
import { Providers } from "@/components/providers";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Preloader } from "@/components/Preloader";
import { TrafficBeacon } from "@/components/TrafficBeacon";
import { ConsentBanner } from "@/components/consent-banner";
import { getSession } from "@/lib/auth";
import { getSettings, getNavigationLinks, getTheme } from "@/app/actions/content";
import "../globals.css";

// The shared layout reads cookies and Supabase on every request; prerendering it without env fails.
export const dynamic = "force-dynamic";

const sans = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const serif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);

  return {
    title: {
      default: "M. Revi Ramadhan — Software Engineer",
      template: "%s — M. Revi Ramadhan",
    },
    description: "Self-taught developer and student at SMAN 1 Bungo, Indonesia.",
    metadataBase: new URL("https://www.revy.my.id"),
    openGraph: {
      type: "website",
      siteName: "M. Revi Ramadhan",
      locale,
      images: [
        {
          url: "https://www.revy.my.id/og",
          width: 1200,
          height: 630,
          alt: "M. Revi Ramadhan — Software Engineer",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: ["https://www.revy.my.id/og"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

const NO_FLASH_SCRIPT = `try{var t=localStorage.getItem('hello-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}try{if(sessionStorage.getItem('revy_hello_preloader_v2_shown')==='1')document.documentElement.setAttribute('data-hello-seen','');}catch(e){}`;

export async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const [messages, user, rawSettings, navLinks, savedTheme, tLegal] = await Promise.all([
    getMessages(),
    getSession(),
    getSettings(locale),
    getNavigationLinks(locale),
    getTheme(),
    getTranslations("legal").catch(() => null),
  ]);

  const safeLegal = (key: string, fallback: string) => {
    try {
      return tLegal && tLegal.has(key) ? tLegal(key) : fallback;
    } catch {
      return fallback;
    }
  };

  const shellUser = user
    ? { id: user.id, name: user.name, role: user.role, avatar_url: user.avatar_url }
    : null;

  const tagline =
    rawSettings.profile_bio ||
    "Self-taught developer and student at SMAN 1 Bungo, Indonesia.";

  const legalLinks = [
    { href: "/privacy", label: safeLegal("privacyLabel", locale === "id" ? "Kebijakan Privasi" : "Privacy Policy") },
    { href: "/terms", label: safeLegal("termsLabel", locale === "id" ? "Syarat & Ketentuan" : "Terms of Service") },
  ];

  return (
    <html
      lang={locale}
      className={`${sans.variable} ${serif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#f3f1ec" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0c0c0d" media="(prefers-color-scheme: dark)" />
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background text-foreground font-sans">
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <ThemeProvider theme={savedTheme} />
            <Preloader label="M. REVI RAMADHAN" />
            <TrafficBeacon site="porto" />
            <ViewportLogger />
            <ConsentBanner />
            <SkipLink />
            <SiteHeader brand="revy" links={navLinks} initialUser={shellUser} />
            <HashScroller />
            <main
              id="content"
              className="mx-auto w-full max-w-[980px] px-[clamp(24px,5vw,56px)] pt-28 pb-12"
            >
              {children}
            </main>
            <SiteFooter brand="revy" tagline={tagline} legalLinks={legalLinks} />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

async function SkipLink() {
  let label = "Skip to content";
  try {
    const t = await getTranslations("skip");
    if (t.has("toContent")) label = t("toContent");
  } catch {
    // fallback if DB translations table does not yet have skip.toContent
  }
  return (
    <a href="#content" className="skip-link">
      {label}
    </a>
  );
}

export default LocaleLayout;
