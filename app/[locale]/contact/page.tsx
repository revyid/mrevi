import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact-form";
import { SocialLinks } from "@/components/social-links";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getSettings } from "@/app/actions/content";

const BASE_URL = "https://www.revy.my.id";

export const metadata: Metadata = {
  title: "Contact — M. Revi Ramadhan",
  description: "Get in touch with M. Revi Ramadhan for project inquiries, collaborations, or just to say hello.",
  openGraph: {
    type: "website",
    url: `${BASE_URL}/en/contact`,
    title: "Contact — M. Revi Ramadhan",
    description: "Get in touch with M. Revi Ramadhan.",
    images: [{ url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "Contact — M. Revi Ramadhan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact — M. Revi Ramadhan",
    description: "Get in touch with M. Revi Ramadhan.",
    images: [`${BASE_URL}/og`],
  },
  alternates: { canonical: `${BASE_URL}/en/contact` },
};

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [t, settings] = await Promise.all([getTranslations("contact"), getSettings(locale)]);

  const directEmail =
    settings.social_email &&
    settings.social_email.trim() &&
    settings.social_email.trim() !== "#" &&
    settings.social_email.trim().toLowerCase() !== "your@email.com"
      ? settings.social_email.trim()
      : "revy8k@gmail.com";

  return (
    <div className="space-y-12 pt-4">
      <ScrollReveal>
        <section id="section-contact-intro" className="space-y-4">
          <p className="cap">Say hello</p>
          <h1 className="serif text-[clamp(48px,9vw,96px)] leading-[0.96] text-foreground">
            {locale === "id" ? (
              <>
                Mari bekerja <em>sama.</em>
              </>
            ) : (
              <>
                Let&apos;s work <em>together.</em>
              </>
            )}
          </h1>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section
          id="section-contact-form"
          className="grid grid-cols-1 gap-12 border-t border-border pt-10 lg:grid-cols-[1fr_300px]"
        >
          <div className="max-w-[560px]">
            <ContactForm />
          </div>

          <aside className="space-y-8 lg:border-l lg:border-border lg:pl-10">
            <div className="space-y-2">
              <p className="cap">{t("emailLabel")}</p>
              <a href={`mailto:${directEmail}`} className="tlink inline-block text-base text-foreground">
                {directEmail}
              </a>
            </div>

            <div className="space-y-2">
              <p className="cap">Location</p>
              <p className="text-sm text-muted-foreground">Bungo, Jambi, Indonesia</p>
            </div>

            <div className="space-y-3">
              <p className="cap">Elsewhere</p>
              <SocialLinks settings={settings} />
            </div>
          </aside>
        </section>
      </ScrollReveal>
    </div>
  );
}
