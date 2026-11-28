"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      console.error("[Error]", error.digest ?? error.message);
    }
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center py-12">
      <div className="w-full max-w-[480px] rounded-3xl border border-dashed border-input px-6 py-12 text-center">
        <p className="cap mb-4">Error</p>
        <h1 className="serif text-[clamp(44px,8vw,72px)] leading-[0.98] text-foreground">
          Something broke<em>.</em>
        </h1>
        <p className="mx-auto mt-4 max-w-[38ch] text-sm text-muted-foreground">
          An unexpected error occurred. Please try again.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-xs text-subtle">ID: {error.digest}</p>
        ) : null}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button variant="outline" onClick={() => (window.location.href = "/")}>
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
