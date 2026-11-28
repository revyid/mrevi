"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  label: string;
}

export function DocsStickyToc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = React.useState(items[0]?.id ?? "");
  const listRef = React.useRef<HTMLUListElement>(null);
  const [ind, setInd] = React.useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 0,
    ready: false,
  });

  React.useEffect(() => {
    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: [0.1, 0.5] }
    );
    elements.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [items]);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const link = list.querySelector<HTMLElement>(`[data-toc-id="${activeId}"]`);
    if (!link) return;
    setInd({ top: link.offsetTop, height: link.offsetHeight, ready: true });
  }, [activeId]);

  return (
    <nav aria-label="On this page" className="hidden lg:block lg:sticky lg:top-28 lg:self-start">
      <p className="cap mb-4">Contents</p>
      <div className="relative border-l border-border pl-4">
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -left-[1px] w-[1.5px] bg-foreground",
            ind.ready && "transition-[transform,height] duration-[550ms] ease-hello"
          )}
          style={{
            height: ind.height ? `${ind.height}px` : undefined,
            transform: `translate3d(0, ${ind.top}px, 0)`,
            opacity: ind.height ? 1 : 0,
          }}
        />
        <ul ref={listRef} className="space-y-1">
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  data-toc-id={item.id}
                  onClick={() => setActiveId(item.id)}
                  className={cn(
                    "block py-1.5 text-[12px] tracking-[.08em] uppercase transition-colors duration-[350ms] ease-hello",
                    active ? "text-foreground" : "text-subtle [@media(hover:hover)]:hover:text-foreground"
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

export function CodeBlock({
  code,
  label,
}: {
  code: string;
  label?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Copied to clipboard");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
        <span className="cap">{label || "Code"}</span>
        <Button type="button" variant="ghost" size="icon-xs" onClick={onCopy} aria-label="Copy code">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MultiLangExamples({
  examples,
}: {
  examples: Array<{ value: string; label: string; code: string }>;
}) {
  return (
    <Tabs defaultValue={examples[0]?.value}>
      <TabsList>
        {examples.map((ex) => (
          <TabsTrigger key={ex.value} value={ex.value}>
            {ex.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {examples.map((ex) => (
        <TabsContent key={ex.value} value={ex.value} className="mt-4">
          <CodeBlock code={ex.code} label={ex.label} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
