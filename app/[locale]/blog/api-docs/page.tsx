import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumb, BreadcrumbCurrent, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CodeBlock, DocsStickyToc, MultiLangExamples, type TocItem } from "@/components/api-docs-client";

const BASE_URL = "https://www.revy.my.id";

export const metadata: Metadata = {
  title: "API Documentation - M. Revi Ramadhan",
  description: "API documentation for GitHub API proxy and code playground endpoints.",
  openGraph: {
    type: "website",
    url: `${BASE_URL}/en/blog/api-docs`,
    title: "API Documentation - M. Revi Ramadhan",
    description: "API documentation for GitHub API proxy and code playground.",
    images: [
      { url: `${BASE_URL}/og`, width: 1200, height: 630, alt: "API Documentation - M. Revi Ramadhan" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "API Documentation - M. Revi Ramadhan",
    description: "API documentation for GitHub API proxy and code playground.",
    images: [`${BASE_URL}/og`],
  },
  alternates: { canonical: `${BASE_URL}/en/blog/api-docs` },
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.revy.my.id";

export default async function ApiDocsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tNav] = await Promise.all([getTranslations("apiDocs"), getTranslations("nav")]);

  const tocItems: TocItem[] = [
    { id: "section-authentication", label: t("authTitle") },
    { id: "section-base-url", label: t("baseUrlTitle") },
    { id: "section-github-api-proxy", label: t("proxyTitle") },
    { id: "section-code-playground", label: t("playgroundTitle") },
    { id: "section-sandbox-features", label: t("sandboxTitle") },
    { id: "section-error-responses", label: t("errorsTitle") },
    { id: "section-rate-limits", label: t("rateLimitsTitle") },
    { id: "section-support", label: t("supportTitle") },
  ];

  const proxyMultiLang = [
    {
      value: "curl",
      label: "cURL",
      code: `curl -H "x-api-key: YOUR_KEY" \\\n  "${API_BASE_URL}/api/github?path=user/repos&per_page=10"`,
    },
    {
      value: "js",
      label: "JavaScript",
      code: `const res = await fetch("${API_BASE_URL}/api/github?path=user/repos&per_page=10", {\n  headers: { "x-api-key": "YOUR_KEY" }\n});\nconst data = await res.json();`,
    },
    {
      value: "python",
      label: "Python",
      code: `import requests\n\nres = requests.get(\n    "${API_BASE_URL}/api/github?path=user/repos&per_page=10",\n    headers={"x-api-key": "YOUR_KEY"},\n    timeout=10,\n)\nprint(res.json())`,
    },
  ];

  const playgroundMultiLang = [
    {
      value: "curl",
      label: "cURL",
      code: `curl -X POST ${API_BASE_URL}/api/playground \\\n  -H "Content-Type: application/json" \\\n  -H "x-api-key: your_api_key_here" \\\n  -d '{"lang":"go","code":"package main\\nimport \\"fmt\\"\\nfunc main() { fmt.Println(\\"Hello from Go!\\") }"}'`,
    },
    {
      value: "js",
      label: "JavaScript",
      code: `const res = await fetch("${API_BASE_URL}/api/playground", {\n  method: "POST",\n  headers: {\n    "Content-Type": "application/json",\n    "x-api-key": "your_api_key_here",\n  },\n  body: JSON.stringify({\n    lang: "go",\n    code: 'package main\\nimport "fmt"\\nfunc main() { fmt.Println("Hello from Go!") }',\n  }),\n});\nconsole.log(await res.json());`,
    },
    {
      value: "python",
      label: "Python",
      code: `import requests\n\nres = requests.post(\n    "${API_BASE_URL}/api/playground",\n    headers={"x-api-key": "your_api_key_here"},\n    json={\n        "lang": "go",\n        "code": 'package main\\nimport "fmt"\\nfunc main() { fmt.Println("Hello from Go!") }',\n    },\n)\nprint(res.json())`,
    },
  ];

  const allowedPathExamples = [
    { path: "user", desc: t("exUser"), cmd: `GET ${API_BASE_URL}/api/github?path=user` },
    { path: "users/{username}", desc: t("exPublicUser"), cmd: `GET ${API_BASE_URL}/api/github?path=user/revyfachryza` },
    { path: "user/repos", desc: t("exRepos"), cmd: `GET ${API_BASE_URL}/api/github?path=user/repos&per_page=10` },
    { path: "users/{username}/repos", desc: t("exUserRepos"), cmd: `GET ${API_BASE_URL}/api/github?path=user/revyfachryza/repos&sort=updated&per_page=5` },
    { path: "search/repositories", desc: t("exSearchRepos"), cmd: `GET ${API_BASE_URL}/api/github?path=search/repositories&q=nextjs+typescript&sort=stars&per_page=10` },
    { path: "search/users", desc: t("exSearchUsers"), cmd: `GET ${API_BASE_URL}/api/github?path=search/users&q=revy` },
    { path: "user/orgs", desc: t("exOrgs"), cmd: `GET ${API_BASE_URL}/api/github?path=user/orgs` },
    { path: "users/{username}/gists", desc: t("exGists"), cmd: `GET ${API_BASE_URL}/api/github?path=user/revyfachryza/gists&per_page=5` },
    { path: "rate_limit", desc: t("exRateLimit"), cmd: `GET ${API_BASE_URL}/api/github?path=rate_limit` },
  ];

  return (
    <div className="min-w-0 space-y-12 pt-4">
      <div className="space-y-6">
        <Breadcrumb>
          <Link href="/" className="transition-colors duration-[300ms] ease-hello hover:text-foreground">
            {tNav("home")}
          </Link>
          <BreadcrumbSeparator />
          <Link href="/blog" className="transition-colors duration-[300ms] ease-hello hover:text-foreground">
            {tNav("thoughts")}
          </Link>
          <BreadcrumbSeparator />
          <BreadcrumbCurrent>{t("title")}</BreadcrumbCurrent>
        </Breadcrumb>

        <header id="section-api-docs-intro" className="space-y-4">
          <p className="cap">Reference</p>
          <h1 className="serif text-[clamp(44px,8vw,84px)] leading-[0.98] text-foreground break-words">
            {t("title")}<em>.</em>
          </h1>
          <p className="max-w-[52ch] text-base leading-relaxed text-muted-foreground">
            {t("subtitle")}
          </p>
        </header>
      </div>

      <div className="grid grid-cols-1 gap-12 border-t border-border pt-10 lg:grid-cols-[190px_1fr]">
        <DocsStickyToc items={tocItems} />

        <div className="min-w-0 space-y-14">
          {/* Authentication */}
          <section id="section-authentication" className="space-y-4">
            <h2 className="serif text-[34px] leading-[1.08]">{t("authTitle")}</h2>
            <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
              {t("authDesc")}
            </p>
            <CodeBlock label="Header" code="x-api-key: your_api_key_here" />
            <Card className="space-y-3">
              <p className="cap">{t("authHowTitle")}</p>
              <ol className="list-decimal list-inside space-y-1.5 text-sm text-muted-foreground">
                <li>
                  {t("authStep1")}{" "}
                  <Link href="/profile" className="tlink text-foreground">
                    revy.my.id/profile
                  </Link>
                </li>
                <li>{t("authStep2")}</li>
                <li>{t("authStep3")}</li>
                <li>{t("authStep4")}</li>
              </ol>
            </Card>
          </section>

          {/* Base URL */}
          <section id="section-base-url" className="space-y-4 border-t border-border pt-10">
            <h2 className="serif text-[34px] leading-[1.08]">{t("baseUrlTitle")}</h2>
            <CodeBlock label="Endpoint" code={API_BASE_URL} />
          </section>

          {/* GitHub API Proxy */}
          <section id="section-github-api-proxy" className="space-y-6 border-t border-border pt-10">
            <div className="space-y-3">
              <h2 className="serif text-[34px] leading-[1.08]">{t("proxyTitle")}</h2>
              <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                {t("proxyDesc")}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Badge dot="ok">GET</Badge>
                <code className="font-mono text-sm text-foreground">/api/github</code>
              </div>
            </div>

            <div className="space-y-3">
              <p className="cap">{t("paramsTitle")}</p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("paramParam")}</TableHead>
                    <TableHead>{t("paramRequired")}</TableHead>
                    <TableHead>{t("paramDescription")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono">path</TableCell>
                    <TableCell>{t("yes")}</TableCell>
                    <TableCell className="text-muted-foreground">{t("paramPathDesc")}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">q</TableCell>
                    <TableCell>{t("no")}</TableCell>
                    <TableCell className="text-muted-foreground">{t("paramQDesc")}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">sort</TableCell>
                    <TableCell>{t("no")}</TableCell>
                    <TableCell className="text-muted-foreground">{t("paramSortDesc")}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono">per_page</TableCell>
                    <TableCell>{t("no")}</TableCell>
                    <TableCell className="text-muted-foreground">{t("paramPerPageDesc")}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="space-y-3">
              <p className="cap">Quickstart</p>
              <MultiLangExamples examples={proxyMultiLang} />
            </div>

            <div className="space-y-3">
              <p className="cap">Allowed paths</p>
              <div className="space-y-3">
                {allowedPathExamples.map((item) => (
                  <CodeBlock key={item.path} label={`${item.path} — ${item.desc}`} code={item.cmd} />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="cap">{t("responseFormatTitle")}</p>
              <CodeBlock
                label="JSON"
                code={`{\n  "status": "ok",\n  "data": { ... },\n  "meta": {\n    "path": "user/repos",\n    "authenticated": true,\n    "rateLimit": "59",\n    "rateLimitReset": "1711929600"\n  }\n}`}
              />
            </div>
          </section>

          {/* Code Playground */}
          <section id="section-code-playground" className="space-y-6 border-t border-border pt-10">
            <div className="space-y-3">
              <h2 className="serif text-[34px] leading-[1.08]">{t("playgroundTitle")}</h2>
              <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                {t("playgroundDesc")}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Badge dot="info">POST</Badge>
                <code className="font-mono text-sm text-foreground">/api/playground</code>
              </div>
            </div>

            <div className="space-y-2">
              <p className="cap">{t("supportedLanguages")}</p>
              <div className="flex flex-wrap gap-2">
                <Badge>go</Badge>
                <Badge>rust</Badge>
                <Badge>php</Badge>
              </div>
            </div>

            <div className="space-y-3">
              <p className="cap">{t("requestBody")}</p>
              <CodeBlock
                label="JSON"
                code={`{\n  "lang": "go",\n  "code": "package main\\nimport \\"fmt\\"\\nfunc main() { fmt.Println(\\"Hello!\\") }"\n}`}
              />
            </div>

            <div className="space-y-3">
              <p className="cap">{t("example")}</p>
              <MultiLangExamples examples={playgroundMultiLang} />
            </div>

            <div className="space-y-3">
              <p className="cap">{t("response")}</p>
              <CodeBlock
                label="JSON"
                code={`{\n  "error": false,\n  "output": "Hello from Go!"\n}`}
              />
            </div>
          </section>

          {/* Sandbox Features */}
          <section id="section-sandbox-features" className="space-y-5 border-t border-border pt-10">
            <h2 className="serif text-[34px] leading-[1.08]">{t("sandboxTitle")}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { name: "JavaScript", desc: t("featJsDesc") },
                { name: "Python", desc: t("featPyDesc") },
                { name: "TypeScript", desc: t("featTsDesc") },
                { name: "cURL", desc: t("featCurlDesc") },
                { name: t("goRustPhpTitle"), desc: t("featGoDesc") },
                { name: t("persistenceTitle"), desc: t("featPersistenceDesc") },
              ].map((feat) => (
                <Card key={feat.name} className="space-y-2">
                  <h3 className="font-sans text-base font-medium text-foreground">{feat.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{feat.desc}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Error Responses */}
          <section id="section-error-responses" className="space-y-5 border-t border-border pt-10">
            <h2 className="serif text-[34px] leading-[1.08]">{t("errorsTitle")}</h2>
            <div className="space-y-4">
              <CodeBlock
                label="401 Unauthorized"
                code={`{ "error": "API key required" }\n{ "error": "Invalid API key" }\n{ "error": "API key is inactive" }\n{ "error": "API key expired" }`}
              />
              <CodeBlock label="403 Forbidden" code={`{ "error": "Forbidden" }`} />
              <CodeBlock label="429 Too Many Requests" code={`{ "error": "Rate limit exceeded" }`} />
            </div>
          </section>

          {/* Rate Limits */}
          <section id="section-rate-limits" className="space-y-3 border-t border-border pt-10">
            <h2 className="serif text-[34px] leading-[1.08]">{t("rateLimitsTitle")}</h2>
            <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
              {t("rateLimitsDesc")}
            </p>
          </section>

          {/* Support */}
          <section id="section-support" className="space-y-3 border-t border-border pt-10">
            <h2 className="serif text-[34px] leading-[1.08]">{t("supportTitle")}</h2>
            <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
              {t("supportQuestions")}{" "}
              <Link href="/contact" className="tlink text-foreground">
                {t("supportContact")}
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
