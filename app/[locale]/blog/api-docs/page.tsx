import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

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
  twitter: { card: "summary_large_image", title: "API Documentation - M. Revi Ramadhan", description: "API documentation for GitHub API proxy and code playground.", images: [`${BASE_URL}/og`] },
  alternates: { canonical: `${BASE_URL}/en/blog/api-docs` },
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.revy.my.id";

export default async function ApiDocsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("apiDocs");
  const tBlog = await getTranslations("blog");

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12 px-4 sm:px-6 min-w-0 overflow-x-hidden">
      <section id="section-api-docs-intro" className="section-api-docs-intro">
        <Link href="/blog">
          <button className="text-sm text-muted-foreground hover:text-foreground mb-6 flex items-center gap-2">
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5 M12 19l-7-7 7-7" />
            </svg>
            {tBlog("backToBlog")}
          </button>
        </Link>

        <h1 className="text-3xl sm:text-6xl font-bold tracking-tight font-heading mb-4 break-words">
          {t("title")}
        </h1>
        <p className="text-lg text-muted-foreground">
          {t("subtitle")}
        </p>
      </section>

      {/* Auth */}
      <section id="section-authentication" className="section-authentication space-y-4">
        <h2 className="text-3xl font-bold font-heading">{t("authTitle")}</h2>
        <p className="text-muted-foreground">
          {t("authDesc")}
        </p>
        <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm">
          <pre className="overflow-x-auto">{"x-api-key: your_api_key_here"}</pre>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <p className="text-sm text-blue-200">
            <strong>{t("authHowTitle")}</strong>
          </p>
          <ol className="text-sm text-blue-200/80 mt-2 list-decimal list-inside space-y-1">
            <li>{t("authStep1")} <Link href="/profile" className="underline">revy.my.id/profile</Link></li>
            <li>{t("authStep2")}</li>
            <li>{t("authStep3")}</li>
            <li>{t("authStep4")}</li>
          </ol>
        </div>
      </section>

      {/* Base URL */}
      <section id="section-base-url" className="section-base-url space-y-4">
        <h2 className="text-3xl font-bold font-heading">{t("baseUrlTitle")}</h2>
        <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm">
          <pre>{API_BASE_URL}</pre>
        </div>
      </section>

      {/* GitHub API Proxy */}
      <section id="section-github-api-proxy" className="section-github-api-proxy space-y-6">
        <h2 className="text-3xl font-bold font-heading">{t("proxyTitle")}</h2>
        <p className="text-muted-foreground">
          {t("proxyDesc")}
        </p>

        <div className="border border-border rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded text-sm font-mono">GET</span>
            <code className="text-lg font-mono">/api/github</code>
          </div>
          <p className="text-muted-foreground">
            Pass <code className="bg-secondary px-1.5 py-0.5 rounded">path</code> param to target a GitHub API endpoint.
          </p>

          {/* Params table */}
          <div className="space-y-2">
            <h4 className="font-semibold">{t("paramsTitle")}</h4>
            <div className="bg-secondary/50 rounded-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-2 font-semibold">{t("paramParam")}</th>
                    <th className="text-left px-4 py-2 font-semibold">{t("paramRequired")}</th>
                    <th className="text-left px-4 py-2 font-semibold">{t("paramDescription")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2 font-mono">path</td>
                    <td className="px-4 py-2">{t("yes")}</td>
                    <td className="px-4 py-2 text-muted-foreground">{t("paramPathDesc")}</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2 font-mono">q</td>
                    <td className="px-4 py-2">{t("no")}</td>
                    <td className="px-4 py-2 text-muted-foreground">{t("paramQDesc")}</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2 font-mono">sort</td>
                    <td className="px-4 py-2">{t("no")}</td>
                    <td className="px-4 py-2 text-muted-foreground">{t("paramSortDesc")}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-mono">per_page</td>
                    <td className="px-4 py-2">{t("no")}</td>
                    <td className="px-4 py-2 text-muted-foreground">{t("paramPerPageDesc")}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Examples */}
          <div className="space-y-4">
            <h4 className="font-semibold">Allowed Paths &amp; Examples</h4>

            <div className="space-y-3">
              {/* Authenticated user */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>user</code> - {t("exUser")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=user

curl -H "x-api-key: YOUR_KEY" \\
  "${API_BASE_URL}/api/github?path=user"`}</pre>
                </div>
              </div>

              {/* Public user */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>users/{'{username}'}</code> - {t("exPublicUser")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=user/revyfachryza

curl -H "x-api-key: YOUR_KEY" \\
  "${API_BASE_URL}/api/github?path=user/revyfachryza"`}</pre>
                </div>
              </div>

              {/* Repos */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>user/repos</code> - {t("exRepos")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=user/repos&per_page=10

curl -H "x-api-key: YOUR_KEY" \\
  "${API_BASE_URL}/api/github?path=user/repos&per_page=10"`}</pre>
                </div>
              </div>

              {/* User repos */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>users/{'{username}'}/repos</code> - {t("exUserRepos")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=user/revyfachryza/repos&sort=updated&per_page=5`}</pre>
                </div>
              </div>

              {/* Search repos */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>search/repositories</code> - {t("exSearchRepos")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=search/repositories&q=nextjs+typescript&sort=stars&per_page=10

curl -H "x-api-key: YOUR_KEY" \\
  "${API_BASE_URL}/api/github?path=search/repositories&q=nextjs&sort=stars"`}</pre>
                </div>
              </div>

              {/* Search users */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>search/users</code> - {t("exSearchUsers")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=search/users&q=revy`}</pre>
                </div>
              </div>

              {/* Orgs */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>user/orgs</code> - {t("exOrgs")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=user/orgs`}</pre>
                </div>
              </div>

              {/* Gists */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>users/{'{username}'}/gists</code> - {t("exGists")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=user/revyfachryza/gists&per_page=5`}</pre>
                </div>
              </div>

              {/* Rate limit */}
              <div className="bg-secondary/30 rounded-lg p-4">
                <p className="font-mono text-sm mb-2"><code>rate_limit</code> - {t("exRateLimit")}</p>
                <div className="bg-secondary/50 rounded p-3 font-mono text-xs overflow-x-auto">
                  <pre>{`GET ${API_BASE_URL}/api/github?path=rate_limit`}</pre>
                </div>
              </div>
            </div>
          </div>

          {/* Response */}
          <div className="space-y-2">
            <h4 className="font-semibold">{t("responseFormatTitle")}</h4>
            <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm overflow-x-auto">
              <pre>
{`{
  "status": "ok",
  "data": { ... },
  "meta": {
    "path": "user/repos",
    "authenticated": true,
    "rateLimit": "59",
    "rateLimitReset": "1711929600"
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Playground */}
      <section id="section-code-playground" className="section-code-playground space-y-6">
        <h2 className="text-3xl font-bold font-heading">{t("playgroundTitle")}</h2>
        <p className="text-muted-foreground">
          {t("playgroundDesc")}
        </p>

        <div className="border border-border rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded text-sm font-mono">POST</span>
            <code className="text-lg font-mono">/api/playground</code>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold">{t("supportedLanguages")}</h4>
            <div className="flex gap-2">
              <span className="bg-secondary/50 px-3 py-1 rounded text-sm font-mono">go</span>
              <span className="bg-secondary/50 px-3 py-1 rounded text-sm font-mono">rust</span>
              <span className="bg-secondary/50 px-3 py-1 rounded text-sm font-mono">php</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold">{t("requestBody")}</h4>
            <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm overflow-x-auto">
              <pre>
{`{
  "lang": "go",
  "code": "package main\\nimport \\"fmt\\"\\nfunc main() { fmt.Println(\\"Hello!\\") }"
}`}
              </pre>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold">{t("example")}</h4>
            <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm overflow-x-auto">
              <pre>
{`curl -X POST ${API_BASE_URL}/api/playground \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: your_api_key_here" \\
  -d '{"lang":"go","code":"package main\\nimport \\"fmt\\"\\nfunc main() { fmt.Println(\\"Hello from Go!\\") }"}'`}
              </pre>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold">{t("response")}</h4>
            <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm overflow-x-auto">
              <pre>
{`{
  "error": false,
  "output": "Hello from Go!"
}`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Sandbox Features */}
      <section id="section-sandbox-features" className="section-sandbox-features space-y-4">
        <h2 className="text-3xl font-bold font-heading">{t("sandboxTitle")}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-2">JavaScript</h3>
            <p className="text-sm text-muted-foreground">{t("featJsDesc")}</p>
          </div>
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Python</h3>
            <p className="text-sm text-muted-foreground">{t("featPyDesc")}</p>
          </div>
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-2">TypeScript</h3>
            <p className="text-sm text-muted-foreground">{t("featTsDesc")}</p>
          </div>
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-2">cURL</h3>
            <p className="text-sm text-muted-foreground">{t("featCurlDesc")}</p>
          </div>
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-2">{t("goRustPhpTitle")}</h3>
            <p className="text-sm text-muted-foreground">{t("featGoDesc")}</p>
          </div>
          <div className="border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-2">{t("persistenceTitle")}</h3>
            <p className="text-sm text-muted-foreground">{t("featPersistenceDesc")}</p>
          </div>
        </div>
      </section>

      {/* Errors */}
      <section id="section-error-responses" className="section-error-responses space-y-4">
        <h2 className="text-3xl font-bold font-heading">{t("errorsTitle")}</h2>
        <div className="space-y-3">
          <div className="border border-border rounded-lg p-4">
            <code className="text-red-400 text-sm">401 Unauthorized</code>
            <div className="bg-secondary/50 rounded p-3 font-mono text-sm mt-2 overflow-x-auto">
              <pre>{'{ "error": "API key required" }\n{ "error": "Invalid API key" }\n{ "error": "API key is inactive" }\n{ "error": "API key expired" }'}</pre>
            </div>
          </div>
          <div className="border border-border rounded-lg p-4">
            <code className="text-red-400 text-sm">403 Forbidden</code>
            <div className="bg-secondary/50 rounded p-3 font-mono text-sm mt-2 overflow-x-auto">
            </div>
          </div>
          <div className="border border-border rounded-lg p-4">
            <code className="text-red-400 text-sm">429 Too Many Requests</code>
            <div className="bg-secondary/50 rounded p-3 font-mono text-sm mt-2">
              <pre>{'{ "error": "Rate limit exceeded" }'}</pre>
            </div>
          </div>
        </div>
      </section>

      {/* Rate Limits */}
      <section id="section-rate-limits" className="section-rate-limits space-y-4">
        <h2 className="text-3xl font-bold font-heading">{t("rateLimitsTitle")}</h2>
        <p className="text-muted-foreground">
          {t("rateLimitsDesc")}
        </p>
      </section>

      {/* Support */}
      <section id="section-support" className="section-support space-y-4">
        <h2 className="text-3xl font-bold font-heading">{t("supportTitle")}</h2>
        <p className="text-muted-foreground">
          {t("supportQuestions")}{" "}
          <Link href="/contact" className="text-accent hover:underline">
            {t("supportContact")}
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
