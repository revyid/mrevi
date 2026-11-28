"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TabsContextValue {
  value: string;
  setValue: (v: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export function Tabs({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  className,
  children,
  ...props
}: TabsProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internal;
  const setValue = React.useCallback(
    (next: string) => {
      if (controlledValue === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [controlledValue, onValueChange]
  );

  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div data-slot="tabs" className={cn("w-full", className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const ctx = React.useContext(TabsContext);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [bar, setBar] = React.useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const mountedRef = React.useRef(false);

  const measure = React.useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const active = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!active) return;
    setBar({
      left: active.offsetLeft,
      width: active.offsetWidth,
      ready: mountedRef.current,
    });
    if (!mountedRef.current) {
      requestAnimationFrame(() => {
        mountedRef.current = true;
      });
    }
  }, []);

  React.useLayoutEffect(() => {
    measure();
  }, [ctx?.value, measure]);

  React.useEffect(() => {
    window.addEventListener("resize", measure);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return (
    <div
      ref={listRef}
      role="tablist"
      data-slot="tabs-list"
      className={cn("relative flex items-center gap-6 overflow-x-auto border-b border-border", className)}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground",
          bar.ready && "transition-[transform,width] duration-[600ms] ease-hello"
        )}
        style={{
          width: bar.width ? `${bar.width}px` : undefined,
          transform: `translate3d(${bar.left}px, 0, 0)`,
          opacity: bar.width ? 1 : 0,
        }}
      />
    </div>
  );
}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export function TabsTrigger({ value, className, children, ...props }: TabsTriggerProps) {
  const ctx = React.useContext(TabsContext);
  const active = ctx?.value === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      data-slot="tabs-trigger"
      data-state={active ? "active" : "inactive"}
      onClick={() => ctx?.setValue(value)}
      className={cn(
        "relative min-h-10 shrink-0 cursor-pointer pb-3 pt-2 text-xs uppercase tracking-[.14em] whitespace-nowrap outline-none",
        "transition-colors duration-[400ms] ease-hello",
        active ? "text-foreground" : "text-subtle [@media(hover:hover)]:hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export function TabsContent({ value, className, children, ...props }: TabsContentProps) {
  const ctx = React.useContext(TabsContext);
  const active = ctx?.value === value;
  if (!active) return null;
  return (
    <div
      role="tabpanel"
      data-slot="tabs-content"
      className={cn("mt-6 animate-[hello-item-in_550ms_var(--hello-out)_both]", className)}
      {...props}
    >
      {children}
    </div>
  );
}
