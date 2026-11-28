import type { Metadata } from "next";
import { Inter_Tight, Instrument_Serif } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Navigation } from "@/components/navigation";
import { AppShell } from "@/components/AppShell";
import { ViewportLogger } from "@/components/viewport-logger";
import { Providers } from "@/components/providers";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Preloader } from "@/components/Preloader";
import { TrafficBeacon } from "@/components/TrafficBeacon";
import { ConsentBanner } from "@/components/consent-banner";
import { getSession } from "@/lib/auth";
import { getSettings, getNavigationLinks, getTheme } from "@/app/actions/content";
import type { ProfileCardSettings } from "@/components/profile-card";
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

  // Validate — notFound if not a supported locale
  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  // Must be called before any other next-intl server function
  setRequestLocale(locale);

  const [messages, user, rawSettings, navLinks, savedTheme] = await Promise.all([
    getMessages(),
    getSession(),
    getSettings(locale),
    getNavigationLinks(locale),
    getTheme(),
  ]);

  const profileSettings: ProfileCardSettings = {
    profile_name:     rawSettings.profile_name,
    profile_title:    rawSettings.profile_title,
    profile_bio:      rawSettings.profile_bio,
    profile_avatar:   rawSettings.profile_avatar,
    profile_roles:    rawSettings.profile_roles,
    social_facebook:  rawSettings.social_facebook,
    social_twitter:   rawSettings.social_twitter,
    social_instagram: rawSettings.social_instagram,
    social_email:     rawSettings.social_email,
    social_github:    rawSettings.social_github,
    social_linkedin:  rawSettings.social_linkedin,
  };

  return (
    <html
      lang={locale}
      className={`${sans.variable} ${serif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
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
            <SkipLink locale={locale} />
            <div className="fixed top-0 left-0 right-0 z-50 flex justify-center p-5 pointer-events-none">
              <div className="pointer-events-auto">
                <Navigation
                  user={user ? { id: user.id, name: user.name, role: user.role, avatar_url: user.avatar_url } : null}
                  locale={locale}
                  navLinks={navLinks}
                />
              </div>
            </div>
            <AppShell profileSettings={profileSettings} locale={locale}>
              {children}
            </AppShell>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

// First focusable element on the page: jumps to the main landmark (#content in AppShell).
async function SkipLink({ locale }: { locale: string }) {
  const t = await getTranslations("skip");
  return (
    <a href="#content" className="skip-link">
      {t("toContent")}
    </a>
  );
}

export default LocaleLayout;
