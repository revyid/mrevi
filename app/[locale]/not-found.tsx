"use client";

import { Link } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-12">
      <div className="w-full max-w-[480px] rounded-3xl border border-dashed border-input px-6 py-12 text-center">
        <p className="cap mb-4">Error 404</p>
        <h1 className="serif text-[clamp(48px,10vw,84px)] leading-[0.96] text-foreground">
          Not found<em>.</em>
        </h1>
        <p className="mx-auto mt-4 max-w-[38ch] text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist, has been moved, or you don&apos;t have permission to access it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants({ variant: "default" })}>
            Go home
          </Link>
          <Button variant="outline" onClick={() => history.back()}>
            Go back
          </Button>
        </div>
      </div>
    </div>
  );
}
