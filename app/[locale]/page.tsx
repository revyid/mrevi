import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContactForm } from "@/components/contact-form";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SoftSkillsAccordion, type SoftSkill } from "@/components/soft-skills-accordion";
import { HeroRolePill } from "@/components/hero-role-pill";
import { SocialLinks } from "@/components/social-links";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatTile } from "@/components/ui/stat";
import { ListRow } from "@/components/ui/list-row";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselSlide } from "@/components/ui/carousel";
import { EmptyState } from "@/components/ui/empty";
import { getSettings, getProjects, getExperiences, getTools, getBlogPosts } from "@/app/actions/content";
import { getShowcaseDemos } from "@/app/actions/biz";

const BASE_URL = "https://www.revy.my.id";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const settings = await getSettings(locale);
  const name = settings.profile_name || "M. Revi Ramadhan";
  const title = settings.profile_title || "Software Engineer";
  const bio = settings.profile_bio || "Self-taught developer and student at SMAN 1 Bungo, Indonesia.";

  return {
    title: `${name} — ${title}`,
    description: bio,
    authors: [{ name, url: BASE_URL }],
    keywords: [
      "M. Revi Ramadhan",
      "Revi",
      "Muhammad Revi Ramadhan",
      "software engineer",
      "web developer",
      "portfolio",
      "SMAN 1 Bungo",
      "Indonesia",
      "Next.js",
    ],
    openGraph: {
      type: "website",
      url: BASE_URL,
      title: `${name} — ${title}`,
      description: bio,
      siteName: name,
      images: [{ url: `${BASE_URL}/og`, width: 1200, height: 630, alt: `${name} — ${title}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — ${title}`,
      description: bio,
      images: [`${BASE_URL}/og`],
    },
    alternates: {
      canonical: BASE_URL,
      languages: { "x-default": BASE_URL },
    },
  };
}

function parseStatNumber(raw: string): { prefix: string; value: number; suffix: string } | null {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([^\d]*)(\d+(?:[.,]\d+)?)(.*)$/);
  if (!match) return null;
  const num = Number.parseFloat(match[2].replace(/,/g, ""));
  if (Number.isNaN(num)) return null;
  return { prefix: match[1], value: num, suffix: match[3] };
}

function SectionRow({
  id,
  secondaryId,
  caption,
  art,
  children,
}: {
  id: string;
  secondaryId?: string;
  caption: string;
  art?: { src: string; width: number; height: number; className?: string };
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-11 md:grid-cols-[150px_1fr]"
    >
      {secondaryId ? <span id={secondaryId} className="sr-only" aria-hidden="true" /> : null}
      <div className="md:sticky md:top-28 md:self-start">
        <p className="cap">{caption}</p>
        {art ? (
          <img
            src={art.src}
            alt=""
            aria-hidden="true"
            width={art.width}
            height={art.height}
            loading="lazy"
            className={`mt-6 hidden h-auto select-none pointer-events-none object-contain opacity-70 invert mix-blend-multiply dark:opacity-65 dark:invert-0 dark:mix-blend-screen md:block ${art.className ?? "w-28"}`}
          />
        ) : null}
      </div>
      <div className="min-w-0 space-y-6">{children}</div>
    </section>
  );
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("home");

  const [projects, experiences, tools, blogPosts, showcaseDemos, settings] = await Promise.all([
    getProjects(locale),
    getExperiences(locale),
    getTools(locale),
    getBlogPosts(locale),
    getShowcaseDemos(locale),
    getSettings(locale),
  ]);

  const name = settings.profile_name || "M. Revi Ramadhan";
  const title = settings.profile_title || "Software Engineer";
  const bio =
    settings.profile_bio ||
    settings.hero_description ||
    t("heroDescription");
  const avatar =
    settings.profile_avatar ||
    "https://res.cloudinary.com/dr95izqlg/image/upload/v1777198819/i85y5yann4nxdy38vpge.jpg";

  const roles = settings.profile_roles
    ? settings.profile_roles.split(",").map((r) => r.trim()).filter(Boolean)
    : undefined;

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();

  const nameParts = name.trim().split(/\s+/);
  const nameLead = nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : name;
  const nameTail = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";

  const stats = [
    { raw: settings.stat_1_num || "", label: (settings.stat_1_label || "").replace(/\n/g, " ") },
    { raw: settings.stat_2_num || "", label: (settings.stat_2_label || "").replace(/\n/g, " ") },
    { raw: settings.stat_3_num || "", label: (settings.stat_3_label || "").replace(/\n/g, " ") },
  ]
    .map((s) => ({ ...s, parsed: parseStatNumber(s.raw) }))
    .filter((s) => s.raw.trim() && s.parsed);

  const skillCards = [
    {
      text: settings.skill_card_1_text || "",
      href: settings.skill_card_1_href || "/journey",
    },
    {
      text: settings.skill_card_2_text || "",
      href: settings.skill_card_2_href || "/projects",
    },
  ].filter((c) => c.text.trim());

  const softSkillCount = Math.min(
    Math.max(Number.parseInt(settings.soft_skills_count || "5", 10) || 0, 0),
    12
  );
  const softSkills: SoftSkill[] = Array.from({ length: softSkillCount }, (_, i) => i + 1)
    .map((n) => ({
      title: settings[`soft_skill_${n}_title`] || "",
      short: settings[`soft_skill_${n}_short`] || "",
      long: settings[`soft_skill_${n}_long`] || "",
    }))
    .filter((s) => s.title.trim());

  const viewAllLabel = locale === "id" ? "Lihat semua" : "View all";

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    alternateName: "Revi",
    description: bio,
    url: BASE_URL,
    image: avatar,
    jobTitle: title,
    alumniOf: {
      "@type": "EducationalOrganization",
      name: "SMAN 1 Bungo",
      address: { "@type": "PostalAddress", addressCountry: "ID" },
    },
    address: { "@type": "PostalAddress", addressCountry: "ID" },
    sameAs: [
      settings.social_github || "",
      settings.social_twitter || "",
      settings.social_linkedin || "",
      settings.social_instagram || "",
    ].filter((s) => s && s !== "#"),
  };

  const featuredProjects = projects.slice(0, 3);
  const featuredJourney = experiences.slice(0, 3);
  const featuredPosts = blogPosts.slice(0, 3);

  let sectionIndex = 0;
  const nextCap = (label: string) => {
    sectionIndex += 1;
    return label;
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, "\\u003c") }}
      />

      <div className="w-full">
        {/* Hero Identity */}
        <section id="section-hero" className="relative overflow-hidden pb-14 pt-4">
          <img
            src="/art/10-cloud-fragment.webp"
            alt=""
            aria-hidden="true"
            width={960}
            height={440}
            className="pointer-events-none absolute -top-6 right-0 z-0 hidden h-auto w-[420px] select-none object-contain opacity-25 invert mix-blend-multiply dark:opacity-30 dark:invert-0 dark:mix-blend-screen md:block"
          />
          <div className="flex flex-wrap items-center gap-5">
            <Avatar className="size-24 border border-input">
              <AvatarImage src={avatar} alt={name} />
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <p className="cap">{title}</p>
              <HeroRolePill roles={roles} />
            </div>
          </div>

          <h1 className="serif mt-8 text-[clamp(52px,11vw,132px)] leading-[0.94] text-foreground">
            {nameLead}
            {nameTail ? (
              <>
                {" "}
                <em>{nameTail}.</em>
              </>
            ) : (
              <em>.</em>
            )}
          </h1>

          <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-muted-foreground whitespace-pre-line">
            {bio}
          </p>

          <SocialLinks settings={settings} className="mt-6" />

          {stats.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <StatTile
                  key={`${stat.raw}-${stat.label}`}
                  value={stat.parsed!.value}
                  prefix={stat.parsed!.prefix}
                  suffix={stat.parsed!.suffix}
                  label={stat.label}
                  locale={locale}
                />
              ))}
            </div>
          ) : null}
          {/* Classical Renaissance Ornament — Creation of Adam reaching hands */}
          <ScrollReveal delay={80}>
            <div className="mt-12 flex flex-col items-center">
              <div className="relative grid w-full max-w-[820px] grid-cols-2 items-center gap-2 sm:gap-4">
                <img
                  src="/art/02-pointing-hand.webp"
                  alt=""
                  aria-hidden="true"
                  width={760}
                  height={520}
                  className="pointer-events-none h-auto w-full select-none object-contain opacity-85 invert mix-blend-multiply dark:opacity-80 dark:invert-0 dark:mix-blend-screen"
                />
                <img
                  src="/art/03-reaching-hand.webp"
                  alt=""
                  aria-hidden="true"
                  width={760}
                  height={520}
                  className="pointer-events-none h-auto w-full select-none object-contain opacity-85 invert mix-blend-multiply dark:opacity-80 dark:invert-0 dark:mix-blend-screen"
                />
              </div>
              <div className="mt-2 flex items-center gap-4 text-[11px] uppercase tracking-[0.22em] text-subtle">
                <span className="h-px w-10 bg-border" aria-hidden="true" />
                <span className="serif text-xs tracking-[0.24em]">ARS ET CODEX</span>
                <span className="h-px w-10 bg-border" aria-hidden="true" />
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* 01 — Projects */}
        <ScrollReveal>
          <SectionRow id="section-projects" caption={nextCap("Projects")}>
            <div className="border-t border-border">
              {featuredProjects.length === 0 ? (
                <EmptyState
                  title={
                    <>
                      No projects yet<em>.</em>
                    </>
                  }
                  className="mt-4"
                />
              ) : (
                featuredProjects.map((p: Record<string, unknown>) => {
                  const row = (
                    <ListRow>
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        <div className="size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                          {(p.image as string) ? (
                            <img
                              src={p.image as string}
                              alt={p.title as string}
                              className="size-full object-cover"
                              loading="lazy"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-sans text-base font-medium text-foreground">
                            {p.title as string}
                          </h3>
                          {(p.subtitle as string) ? (
                            <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                              {p.subtitle as string}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <ArrowUpRight className="size-4 shrink-0 text-subtle transition-transform duration-[400ms] ease-hello group-hover/row:translate-x-1 group-hover/row:text-foreground" />
                    </ListRow>
                  );
                  return (p.href as string) ? (
                    <a
                      key={p.id as string}
                      href={p.href as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block outline-none"
                    >
                      {row}
                    </a>
                  ) : (
                    <div key={p.id as string}>{row}</div>
                  );
                })
              )}
            </div>
            <div>
              <Link href="/projects" className="tlink inline-flex items-center gap-1.5 text-sm text-foreground">
                {viewAllLabel} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </SectionRow>
        </ScrollReveal>

        {/* 02 — Journey */}
        <ScrollReveal>
          <SectionRow
            id="section-experience"
            secondaryId="section-journey"
            caption={nextCap("Journey")}
            art={{ src: "/art/04-broken-column.webp", width: 600, height: 860, className: "w-24" }}
          >
            <div className="border-t border-border">
              {featuredJourney.map((e: Record<string, unknown>) => (
                <ListRow
                  key={e.id as string}
                  interactive={false}
                  className="flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-6"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="font-sans text-base font-medium text-foreground">
                      {e.company as string}
                    </h3>
                    {(e.description as string) ? (
                      <p className="line-clamp-2 max-w-[54ch] text-sm text-muted-foreground">
                        {e.description as string}
                      </p>
                    ) : null}
                  </div>
                  {(e.period as string) ? (
                    <span className="shrink-0 text-xs text-subtle tabular-nums">
                      {e.period as string}
                    </span>
                  ) : null}
                </ListRow>
              ))}
            </div>
            <div>
              <Link href="/journey" className="tlink inline-flex items-center gap-1.5 text-sm text-foreground">
                {viewAllLabel} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </SectionRow>
        </ScrollReveal>

        {/* 03 — Capabilities */}
        {skillCards.length > 0 || softSkills.length > 0 ? (
          <ScrollReveal>
            <SectionRow id="section-soft-skills" caption={nextCap("Capabilities")}
              art={{ src: "/art/05-laurel-branch.webp", width: 840, height: 560, className: "w-32" }}>
              {skillCards.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {skillCards.map((card) => (
                    <Link
                      key={card.href}
                      href={card.href as never}
                      className="group flex flex-col justify-between gap-8 rounded-2xl border border-border bg-card p-[22px] transition-[border-color] duration-[400ms] ease-hello [@media(hover:hover)]:hover:border-input"
                    >
                      <p className="text-base font-medium leading-snug text-foreground">
                        {card.text}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[.14em] text-subtle transition-colors duration-[350ms] ease-hello group-hover:text-foreground">
                        Explore
                        <ArrowUpRight className="size-3.5 transition-transform duration-[400ms] ease-hello group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}

              {softSkills.length > 0 ? <SoftSkillsAccordion skills={softSkills} /> : null}
            </SectionRow>
          </ScrollReveal>
        ) : null}

        {/* 04 — Tools */}
        <ScrollReveal>
          <SectionRow id="section-tools" caption={nextCap("Tools")}>
            <div className="flex flex-wrap gap-2.5">
              {tools.map((tool: Record<string, unknown>) => {
                const chipInner = (
                  <>
                    {(tool.icon as string) ? (
                      <img
                        src={tool.icon as string}
                        alt={tool.name as string}
                        className="size-5 rounded-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                    <span className="text-sm text-foreground">{tool.name as string}</span>
                    {(tool.category as string) ? (
                      <span className="text-xs text-subtle">· {tool.category as string}</span>
                    ) : null}
                  </>
                );
                const cls =
                  "inline-flex min-h-10 items-center gap-2.5 rounded-full border border-border bg-card px-4 py-1.5 transition-[border-color,background-color] duration-[400ms] ease-hello [@media(hover:hover)]:hover:border-input [@media(hover:hover)]:hover:bg-muted";
                return (tool.href as string) ? (
                  <a
                    key={tool.id as string}
                    href={tool.href as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cls}
                  >
                    {chipInner}
                  </a>
                ) : (
                  <span key={tool.id as string} className={cls}>
                    {chipInner}
                  </span>
                );
              })}
            </div>
            <div>
              <Link href="/tools" className="tlink inline-flex items-center gap-1.5 text-sm text-foreground">
                {viewAllLabel} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </SectionRow>
        </ScrollReveal>

        {/* 05 — Thoughts */}
        <ScrollReveal>
          <SectionRow id="section-blog" caption={nextCap("Thoughts")}
            art={{ src: "/art/06-winged-messenger.webp", width: 680, height: 960, className: "w-28" }}>
            {featuredPosts.length === 0 ? (
              <EmptyState
                title={
                  <>
                    {t("noPosts")}
                    <em>.</em>
                  </>
                }
              />
            ) : (
              <div className="border-t border-border">
                {featuredPosts.map((p: Record<string, unknown>) => (
                  <Link
                    key={p.id as string}
                    href={`/blog/${p.slug as string}` as never}
                    className="block outline-none"
                  >
                    <ListRow className="items-start sm:items-center">
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="font-sans text-base font-medium text-foreground">
                          {p.title as string}
                        </h3>
                        {(p.excerpt as string) ? (
                          <p className="line-clamp-2 max-w-[54ch] text-sm text-muted-foreground">
                            {p.excerpt as string}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-4">
                        <div className="hidden text-right sm:block">
                          {(p.date as string) ? (
                            <p className="text-xs text-foreground tabular-nums">{p.date as string}</p>
                          ) : null}
                          {(p.read_time as string) ? (
                            <p className="mt-0.5 text-xs text-subtle">{p.read_time as string}</p>
                          ) : null}
                        </div>
                        <ArrowUpRight className="size-4 text-subtle transition-transform duration-[400ms] ease-hello group-hover/row:translate-x-1 group-hover/row:text-foreground" />
                      </div>
                    </ListRow>
                  </Link>
                ))}
              </div>
            )}
            <div>
              <Link href="/blog" className="tlink inline-flex items-center gap-1.5 text-sm text-foreground">
                {viewAllLabel} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </SectionRow>
        </ScrollReveal>

        {/* 06 — Showcase */}
        {showcaseDemos.length > 0 ? (
          <ScrollReveal>
            <SectionRow id="section-showcase" caption={nextCap("Showcase")}
              art={{ src: "/art/08-hand-holding-laurel.webp", width: 780, height: 520, className: "w-32" }}>
              <Carousel itemLabel="Showcase">
                {showcaseDemos.map((demo) => {
                  const slideInner = (
                    <div className="flex h-full flex-col justify-between gap-4">
                      {demo.image ? (
                        <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
                          <img
                            src={demo.image}
                            alt={demo.name}
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      ) : null}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-sans text-base font-medium text-foreground">
                            {demo.name}
                          </h3>
                          {demo.href ? <ArrowUpRight className="size-4 text-subtle" /> : null}
                        </div>
                        {demo.tag ? <Badge>{demo.tag}</Badge> : null}
                        {demo.desc ? (
                          <p className="line-clamp-2 text-sm text-muted-foreground">{demo.desc}</p>
                        ) : null}
                      </div>
                    </div>
                  );
                  return (
                    <CarouselSlide key={demo.id} className="w-[min(86vw,480px)] p-5 sm:p-6">
                      {demo.href ? (
                        <a
                          href={demo.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block h-full outline-none"
                        >
                          {slideInner}
                        </a>
                      ) : (
                        slideInner
                      )}
                    </CarouselSlide>
                  );
                })}
              </Carousel>
            </SectionRow>
          </ScrollReveal>
        ) : null}

        {/* 07 — Contact */}
        <ScrollReveal>
          <SectionRow id="section-contact" caption={nextCap("Contact")}>
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="max-w-[560px]">
                <ContactForm />
              </div>
              <div className="hidden lg:flex lg:flex-col lg:items-center lg:justify-center lg:pt-4">
                <img
                  src="/art/01-laurel-bust.webp"
                  alt=""
                  aria-hidden="true"
                  width={800}
                  height={600}
                  loading="lazy"
                  className="pointer-events-none h-auto w-full max-w-[280px] select-none object-contain opacity-75 invert mix-blend-multiply dark:opacity-70 dark:invert-0 dark:mix-blend-screen"
                  style={{
                    maskImage: "radial-gradient(ellipse 76% 76% at 50% 50%, black 42%, transparent 100%)",
                    WebkitMaskImage: "radial-gradient(ellipse 76% 76% at 50% 50%, black 42%, transparent 100%)",
                  }}
                />
              </div>
            </div>
          </SectionRow>
        </ScrollReveal>
      </div>
    </>
  );
}
