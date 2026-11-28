export default function ComingSoonPage() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Coming Soon</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500&family=Instrument+Serif:ital@0;1&display=swap"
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
            --soft: rgba(0, 0, 0, 0.05);
            --out: cubic-bezier(.16, 1, .3, 1);
            --out2: cubic-bezier(.25, 1, .5, 1);
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: rgb(12 12 13);
              --fg: rgb(243 241 236);
              --muted: rgb(161 159 152);
              --subtle: rgb(119 117 111);
              --line: rgba(255, 255, 255, 0.26);
              --soft: rgba(255, 255, 255, 0.05);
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
            display: flex;
            align-items: center;
            gap: 0.6rem;
            margin-bottom: 1.5rem;
            justify-content: center;
          }
          .dots { display: inline-flex; gap: 5px; }
          .dots span {
            width: 5px; height: 5px; border-radius: 50%; background: var(--fg);
            animation: hello-dp 1.2s var(--out2) infinite;
          }
          .dots span:nth-child(2) { animation-delay: 0.15s; }
          .dots span:nth-child(3) { animation-delay: 0.3s; }
          @keyframes hello-dp { 0%,100%{opacity:0.2;filter:blur(2px)} 40%{opacity:1;filter:none} }
          h1 {
            font-family: 'Instrument Serif', ui-serif, Georgia, serif;
            font-size: clamp(3.5rem, 11vw, 7rem);
            font-weight: 400;
            line-height: 0.98;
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
          .back {
            display: inline-flex;
            align-items: center;
            gap: 0.6rem;
            margin-top: 2.5rem;
            padding: 13px 26px;
            border: 1px solid var(--line);
            border-radius: 999px;
            font-size: 12px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--fg);
            text-decoration: none;
            transition: background-color 400ms var(--out), color 400ms var(--out), border-color 400ms var(--out), transform 400ms var(--out);
          }
          .back:hover { background: var(--fg); color: var(--bg); border-color: var(--fg); }
          .back:active { transform: scale(0.97); }
          .back svg { width: 14px; height: 14px; }
          @media (prefers-reduced-motion: reduce) {
            .dots span { animation: none; opacity: 0.6; }
          }
        `}</style>
      </head>
      <body>
        <div className="wrap">
          <div className="label">
            <span className="dots" aria-hidden="true"><span /><span /><span /></span>
            In Development
          </div>
          <h1>
            <span>Coming</span>
            <em>soon.</em>
          </h1>
          <p className="desc">
            Something new is being built here. Check back soon.
          </p>
          <a href="/" className="back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to Home
          </a>
        </div>
      </body>
    </html>
  );
}
