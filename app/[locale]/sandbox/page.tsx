'use client';

import { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Chip } from '@/components/ui/chip';
import { Segmented } from '@/components/ui/segmented';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getOrCreateApiKeyAction } from '@/app/actions/auth';
import { cn } from '@/lib/utils';

type LogFn = (line: string) => void;

function makeCon(log: LogFn) {
  return {
    log: (...a: unknown[]) => log(a.map(x => typeof x === 'object' ? JSON.stringify(x, null, 2) : String(x)).join(' ')),
    warn: (...a: unknown[]) => log('Warning: ' + a.join(' ')),
    error: (...a: unknown[]) => log('Error: ' + a.join(' ')),
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number, label = 'Operation'): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, rej) => setTimeout(() => rej(new Error(`${label} timed out after ${ms / 1000}s`)), ms))
  ]);
}

function makeSandboxedFetch(log: LogFn, apiBase: string, apiKey: string) {
  return async (url: string, opts?: RequestInit) => {
    const t0 = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      let targetUrl = url;
      if (url.startsWith('/api/') || url.startsWith('api/')) {
        const cleanPath = url.startsWith('/') ? url : `/${url}`;
        targetUrl = `${apiBase}${cleanPath}`;
      }

      const headers = new Headers(opts?.headers || {});
      if (!headers.has('x-api-key') && apiKey) {
        headers.set('x-api-key', apiKey);
      }

      const res = await window.fetch(targetUrl, { ...opts, headers, signal: controller.signal });
      const ms = Math.round(performance.now() - t0);
      log(`> ${opts?.method || 'GET'} ${targetUrl}`);
      log(`< HTTP/1.1 ${res.status} ${res.statusText}`);
      const ct = res.headers.get('content-type');
      if (ct) log(`< content-type: ${ct}`);
      log(`< time: ${ms}ms`);
      log('');
      const cloned = res.clone();
      try {
        const body = await cloned.json();
        log(JSON.stringify(body, null, 2));
      } catch {
        log(await res.text());
      }
      return res;
    } catch (e: unknown) {
      const msg = e instanceof Error ? (e.name === 'AbortError' ? 'request timed out' : e.message) : String(e);
      log(`Error: ${msg}`);
      throw e instanceof Error ? e : new Error(msg);
    } finally {
      clearTimeout(timer);
    }
  };
}

async function runJS(code: string, log: LogFn, apiBase: string, apiKey: string): Promise<void> {
  const fn = new Function('fetch', 'console', `return (async()=>{\n${code}\n})()`);
  await withTimeout(Promise.resolve(fn(makeSandboxedFetch(log, apiBase, apiKey), makeCon(log))), 20000, 'Script');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodideInst: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodidePromise: Promise<any> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getPyodide(): Promise<any> {
  if (pyodideInst) return pyodideInst;
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (!(window as any).loadPyodide) {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js';
        document.head.appendChild(s);
        await new Promise<void>((res, rej) => {
          s.onload = () => res();
          s.onerror = () => rej(new Error('Could not load Python runtime'));
        });
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const py = await (window as any).loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/' });
      await py.loadPackage('micropip');
      await py.runPythonAsync(`import micropip
await micropip.install(["requests", "pyodide-http"])
import pyodide_http
pyodide_http.patch_all()`);
      pyodideInst = py;
      return py;
    } catch (e) {
      pyodidePromise = null;
      throw e;
    }
  })();
  return pyodidePromise;
}

async function runPython(code: string, log: LogFn): Promise<void> {
  log('# Loading Python runtime (Pyodide / WebAssembly)...\n');
  const py = await getPyodide();
  log('# Runtime ready — running your code.\n');
  const filterNoise = (l: string) => !l.includes('InsecureRequestWarning') && !l.includes('warnings.warn') && !l.includes('urllib3');
  py.setStdout({ batched: (t: string) => t.split('\n').filter(Boolean).filter(filterNoise).forEach(l => log(l)) });
  py.setStderr({ batched: (t: string) => t.split('\n').filter(Boolean).filter(filterNoise).forEach(l => log('Error: ' + l)) });
  await withTimeout(py.runPythonAsync(code), 25000, 'Python script');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let tsCompiler: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getTsCompiler(): Promise<any> {
  if (tsCompiler) return tsCompiler;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (!(window as any).ts) {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/typescript@5.4.5/lib/typescript.min.js';
    document.head.appendChild(s);
    await new Promise<void>((res, rej) => {
      s.onload = () => res();
      s.onerror = () => rej(new Error('Failed to load TypeScript compiler'));
    });
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tsCompiler = (window as any).ts;
  return tsCompiler;
}

async function runTypeScript(code: string, log: LogFn, apiBase: string, apiKey: string): Promise<void> {
  log('# Transpiling TypeScript to JavaScript...\n');
  const ts = await getTsCompiler();
  const js = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, strict: true } }).outputText;
  log('# Running transpiled code...\n');
  await runJS(js, log, apiBase, apiKey);
}

async function runCurl(code: string, log: LogFn, apiBase: string, apiKey: string): Promise<void> {
  try {
    const { parseCurlCommand } = await import('@/lib/curl-parser');
    const options = parseCurlCommand(code);

    if (options.url.startsWith('/api/') || options.url.startsWith('api/')) {
      const cleanPath = options.url.startsWith('/') ? options.url : `/${options.url}`;
      options.url = `${apiBase}${cleanPath}`;
    }

    if (!options.headers['x-api-key'] && apiKey) {
      options.headers['x-api-key'] = apiKey;
    }

    log(`> ${code.replace(/\n\s*/g, ' ').trim()}`);
    log('');

    const response = await fetch('/api/curl-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options),
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error);

    log(`< HTTP/1.1 ${data.status} ${data.statusText}`);
    for (const [k, v] of Object.entries(data.headers || {})) {
      log(`< ${k}: ${v}`);
    }
    if (data.duration) log(`< time: ${data.duration}ms`);
    log('');
    if (typeof data.body === 'object') {
      log(JSON.stringify(data.body, null, 2));
    } else {
      log(String(data.body));
    }
  } catch (e: unknown) {
    log(`Error: ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function runGlot(lang: 'go' | 'rust' | 'php', code: string, log: LogFn, apiBase: string, apiKey: string): Promise<void> {
  log(`# Sending ${lang} code to /api/playground on ${apiBase}...\n`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`${apiBase}/api/playground`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      },
      body: JSON.stringify({ lang, code }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({ error: true, output: 'Invalid JSON response from server.' }));
    if (data.error) {
      const stage = data.stage ? `[${data.stage}] ` : '';
      log(`Error: ${stage}${data.output}`);
    } else {
      log(data.output);
    }
  } catch (e: unknown) {
    if (e instanceof Error && e.name === 'AbortError') {
      log('Error: Request timed out. The sandbox may be busy — try again.');
    } else {
      log(`Error: ${e instanceof Error ? e.message : String(e)}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

type Lang = 'JavaScript' | 'Python' | 'TypeScript' | 'cURL' | 'Go' | 'Rust' | 'PHP';
const LANGS: Lang[] = ['JavaScript', 'Python', 'TypeScript', 'cURL', 'Go', 'Rust', 'PHP'];

const EXAMPLES = [
  { id: 'gh-user', label: 'GitHub User', path: 'api/github?path=user' },
  { id: 'gh-user-info', label: 'User Info', path: 'api/github?path=user/revyfachryza' },
  { id: 'gh-repos', label: 'My Repos', path: 'api/github?path=user/repos&per_page=10' },
  { id: 'gh-search-repo', label: 'Search Repos', path: 'api/github?path=search/repositories&q=nextjs' },
  { id: 'gh-rate', label: 'Rate Limit', path: 'api/github?path=rate_limit' },
  { id: 'gh-orgs', label: 'My Orgs', path: 'api/github?path=user/orgs' },
  { id: 'playground', label: 'Playground', path: 'api/playground' },
];

const LANG_INFO: Record<Lang, string> = {
  JavaScript: 'Runs natively in your browser — real fetch, real response.',
  Python: 'Real CPython via Pyodide (WebAssembly); requests patched to use browser network.',
  TypeScript: 'Transpiles to JS via official TS compiler, then runs natively.',
  cURL: 'Parses curl commands and executes via server proxy — no CORS restrictions.',
  Go: 'Compiles & runs via glot.io (server-side). No outbound network from sandbox.',
  Rust: 'Compiles & runs via glot.io (server-side). No outbound network from sandbox.',
  PHP: 'Runs via glot.io (server-side). No outbound network from sandbox.',
};

function sdkCode(lang: Lang, p: string, apiBase: string, apiKey: string): string {
  const k = apiKey || 'your_api_key_here';

  if (lang === 'Go') {
    return `package main

import "fmt"

func main() {
    fmt.Println("Hello from Go!")
    fmt.Println("Sandbox: glot.io (no outbound network)")
}`;
  }
  if (lang === 'Rust') {
    return `fn main() {
    println!("Hello from Rust!");
    println!("Sandbox: glot.io (no outbound network)");
}`;
  }
  if (lang === 'PHP') {
    return `<?php
echo "Hello from PHP!\\n";
echo "Sandbox: glot.io (no outbound network)\\n";`;
  }

  const url = `${apiBase}/${p}`;
  switch (lang) {
    case 'JavaScript':
      return `const API_KEY = '${k}';\nconst URL = '${url}';\n\nasync function getData() {\n  const res = await fetch(URL, {\n    headers: { 'x-api-key': API_KEY }\n  });\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n  return res.json();\n}\n\nconst data = await getData();\nconsole.log(data);`;
    case 'Python':
      return `import requests\n\nAPI_KEY = "${k}"\nURL = "${url}"\n\nres = requests.get(\n    URL,\n    headers={"x-api-key": API_KEY},\n    timeout=10,\n)\nres.raise_for_status()\nprint(res.status_code)\nprint(res.json())`;
    case 'TypeScript':
      return `interface ApiResponse {\n  status: string;\n  data: any;\n}\n\nconst API_KEY: string = '${k}';\nconst URL: string = '${url}';\n\nasync function getData(): Promise<ApiResponse> {\n  const res = await fetch(URL, {\n    headers: { 'x-api-key': API_KEY }\n  });\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n  return res.json() as Promise<ApiResponse>;\n}\n\nconst data: ApiResponse = await getData();\nconsole.log(data);`;
    case 'cURL':
      return `curl -s -H "x-api-key: ${k}" \\\n  "${url}"`;
    default:
      return '';
  }
}

export default function SandboxPage() {
  const [lang, setLang] = useState<Lang>('JavaScript');
  const [example, setExample] = useState(EXAMPLES[0]);
  const [apiKey, setApiKey] = useState<string>('');
  const [apiBase, setApiBase] = useState<string>('https://api.revy.my.id');
  const [code, setCode] = useState('');
  const [lines, setLines] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<'editor' | 'output'>('editor');
  const codeStore = useRef<Record<string, string>>({});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = process.env.NEXT_PUBLIC_API_URL || 'https://api.revy.my.id';
      setApiBase(url);

      getOrCreateApiKeyAction().then(res => {
        if (res.success && res.id) {
          const stored = localStorage.getItem(`mrevi_api_key_${res.id}`);
          if (stored) {
            setApiKey(stored);
          }
        }
      });
    }
  }, []);

  useEffect(() => {
    const key = `${lang}::${example.id}`;
    if (codeStore.current[key]) {
      setCode(codeStore.current[key]);
    } else {
      const template = sdkCode(lang, example.path, apiBase, apiKey);
      setCode(template);
      codeStore.current[key] = template;
    }
  }, [lang, example, apiBase, apiKey]);

  const handleCodeChange = (val: string) => {
    setCode(val);
    const key = `${lang}::${example.id}`;
    codeStore.current[key] = val;
  };

  const addLine = (line: string) => {
    setLines(prev => [...prev, line]);
  };

  const run = async () => {
    setRunning(true);
    setLines([]);
    setMobilePanel('output');
    try {
      if (lang === 'JavaScript') await runJS(code, addLine, apiBase, apiKey);
      else if (lang === 'Python') await runPython(code, addLine);
      else if (lang === 'TypeScript') await runTypeScript(code, addLine, apiBase, apiKey);
      else if (lang === 'cURL') await runCurl(code, addLine, apiBase, apiKey);
      else if (lang === 'Go') await runGlot('go', code, addLine, apiBase, apiKey);
      else if (lang === 'Rust') await runGlot('rust', code, addLine, apiBase, apiKey);
      else if (lang === 'PHP') await runGlot('php', code, addLine, apiBase, apiKey);
    } catch (e: unknown) {
      addLine(`Error: ${e instanceof Error ? e.message : String(e)}`);
    }
    setRunning(false);
  };

  const reset = () => {
    const template = sdkCode(lang, example.path, apiBase, apiKey);
    setCode(template);
    setLines([]);
    codeStore.current[`${lang}::${example.id}`] = template;
  };

  return (
    <div className="space-y-10 pt-4">
      <header className="space-y-4">
        <p className="cap">{LANG_INFO[lang]}</p>
        <h1 className="serif text-[clamp(48px,9vw,96px)] leading-[0.96] text-foreground">
          API Sandbox<em>.</em>
        </h1>
      </header>

      {/* Connection fields */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field id="sandbox-api-key" label="API Key">
          <input
            id="sandbox-api-key"
            type="text"
            placeholder=" "
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="font-mono text-sm"
          />
        </Field>
        <Field id="sandbox-api-base" label="API Base URL">
          <input
            id="sandbox-api-base"
            type="url"
            placeholder=" "
            value={apiBase}
            onChange={(e) => setApiBase(e.target.value)}
            className="font-mono text-sm"
          />
        </Field>
      </div>

      {/* Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-[180px]">
              <Select
                value={lang}
                onValueChange={(v) => {
                  if (v) setLang(v as Lang);
                }}
              >
                <SelectTrigger aria-label="Language">
                  <SelectValue>{lang}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {LANGS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:hidden">
              <Segmented
                aria-label="Sandbox view"
                value={mobilePanel}
                onValueChange={setMobilePanel}
                options={[
                  { value: 'editor', label: 'Editor' },
                  { value: 'output', label: 'Output' },
                ]}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLines([])}
              disabled={running || lines.length === 0}
            >
              <Trash2 className="size-3.5" />
              Clear
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={reset}
              disabled={running}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
            <Button type="button" size="sm" onClick={run} loading={running}>
              <Play className="size-3.5" />
              Run
            </Button>
          </div>
        </div>

        {/* Example presets */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
          {EXAMPLES.map((ex) => (
            <Chip
              key={ex.id}
              pressed={example.id === ex.id}
              disabled={running}
              onClick={() => setExample(ex)}
            >
              {ex.label}
            </Chip>
          ))}
        </div>
      </div>

      {/* 2-panel desktop / Segmented mobile */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Editor panel */}
        <div
          className={cn(
            'flex h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-card',
            mobilePanel !== 'editor' && 'hidden lg:flex'
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="cap">Editor · {lang}</span>
            <span className="font-mono text-xs text-subtle">{example.label}</span>
          </div>
          <textarea
            aria-label="Code editor"
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            spellCheck={false}
            disabled={running}
            className="flex-1 w-full resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-foreground outline-none disabled:opacity-50"
          />
        </div>

        {/* Output panel */}
        <div
          className={cn(
            'flex h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-card',
            mobilePanel !== 'output' && 'hidden lg:flex'
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="cap">Output</span>
            {running ? (
              <span className="cap text-foreground">
                {lang === 'Python'
                  ? 'Loading Python...'
                  : lang === 'TypeScript'
                    ? 'Transpiling...'
                    : lang === 'Go' || lang === 'Rust' || lang === 'PHP'
                      ? 'Compiling...'
                      : 'Running...'}
              </span>
            ) : null}
          </div>
          <div className="flex-1 overflow-y-auto p-4 font-mono text-[13px] leading-relaxed">
            {lines.length === 0 ? (
              <p className="text-subtle">Output appears here...</p>
            ) : (
              <pre className="whitespace-pre-wrap break-words select-text">
                {lines.map((l, i) => {
                  let cls = 'text-muted-foreground';
                  if (l.startsWith('>')) cls = 'text-foreground';
                  else if (l.startsWith('< HTTP')) cls = /\s2\d\d\s/.test(l) ? 'text-ok-text' : 'text-destructive';
                  else if (l.startsWith('<')) cls = 'text-subtle';
                  else if (l.toLowerCase().includes('error') || l.toLowerCase().includes('fail')) cls = 'text-destructive';
                  return (
                    <div key={i} className={cls}>
                      {l}
                    </div>
                  );
                })}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
