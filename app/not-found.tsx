export default function NotFound() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>404 — Not Found</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        <style>{`
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          :root {
            --bg: rgb(243 241 236);
            --fg: rgb(12 12 13);
            --muted: rgb(95 93 88);
            --subtle: rgb(143 140 134);
            --line: rgba(0, 0, 0, 0.28);
            --out: cubic-bezier(.16, 1, .3, 1);
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: rgb(12 12 13);
              --fg: rgb(243 241 236);
              --muted: rgb(161 159 152);
              --subtle: rgb(119 117 111);
              --line: rgba(255, 255, 255, 0.26);
            }
          }
          html, body { height: 100%; }
          body {
            background: var(--bg);
            color: var(--fg);
            font-family: 'Inter Tight', system-ui, sans-serif;
            -webkit-font-smoothing: antialiased;
            min-height: 100vh;
            padding: 2rem;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .wrap { max-width: 520px; padding: 2rem 0; width: 100%; text-align: center; }
          .label {
            font-size: 11px;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: var(--subtle);
            margin-bottom: 1.5rem;
          }
          h1 {
            font-family: 'Instrument Serif', ui-serif, Georgia, serif;
            font-size: clamp(4rem, 13vw, 8.5rem);
            font-weight: 400;
            line-height: 0.96;
            letter-spacing: -0.02em;
          }
          h1 span, h1 em { display: block; text-align: center; }
          h1 em { font-style: italic; opacity: 0.5; }
          .desc {
            margin-top: 1.5rem;
            color: var(--muted);
            font-size: 1rem;
            line-height: 1.5;
            max-width: 38ch;
            margin-left: auto;
            margin-right: auto;
          }
          .actions { display: flex; gap: 0.75rem; margin-top: 2.5rem; flex-wrap: wrap; justify-content: center; }
          .btn {
            display: inline-flex;
            align-items: center;
            gap: 0.6rem;
            padding: 13px 26px;
            border-radius: 999px;
            font-size: 12px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            text-decoration: none;
            cursor: pointer;
            transition: background-color 400ms var(--out), color 400ms var(--out), border-color 400ms var(--out), transform 400ms var(--out);
          }
          .btn:active { transform: scale(0.97); }
          .btn-primary { background: var(--fg); color: var(--bg); border: 1px solid var(--fg); }
          .btn-primary:hover { background: transparent; color: var(--fg); }
          .btn-secondary { background: transparent; color: var(--fg); border: 1px solid var(--line); }
          .btn-secondary:hover { background: var(--fg); color: var(--bg); border-color: var(--fg); }
          .btn svg { width: 14px; height: 14px; }
        `}</style>
      </head>
      <body>
        <div className="wrap">
          <p className="label">Error 404</p>
          <h1>
            <span>Not</span>
            <em>found.</em>
          </h1>
          <p className="desc">
            The page you&apos;re looking for doesn&apos;t exist, has been moved, or you don&apos;t have permission to access it.
          </p>
          <div className="actions">
            <a href="/" className="btn btn-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
              Go Home
            </a>
            <a href="javascript:history.back()" className="btn btn-secondary">Go Back</a>
          </div>
        </div>
      </body>
    </html>
  );
}
