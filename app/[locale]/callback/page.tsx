"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter, Link } from "@/i18n/navigation";
import { setToken } from "@/lib/api-client";
import { setSessionCookie } from "@/app/actions/auth";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button-variants";

export default function CallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"processing" | "done" | "error">("processing");
  const [message, setMessage] = useState("Signing you in...");

  useEffect(() => {
    const token = searchParams.get("token");
    const error = searchParams.get("error");

    async function process() {
      if (error) {
        setStatus("error");
        setMessage(decodeURIComponent(error).replace(/_/g, " "));
        return;
      }

      if (!token) {
        setStatus("error");
        setMessage("No token received from the sign-in service.");
        return;
      }

      try {
        setToken(token);
        const result = await setSessionCookie(token);
        if (!result.success) {
          throw new Error(result.error || "Failed to create session");
        }
        setStatus("done");
        router.replace("/");
        router.refresh();
      } catch (e) {
        setStatus("error");
        setMessage(e instanceof Error ? e.message : "Failed to sign in");
      }
    }

    process();
  }, [searchParams, router]);

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-6 py-12">
      <div className="w-[min(92vw,420px)] rounded-3xl border border-input bg-background p-[30px] animate-[hello-item-in_550ms_var(--hello-out)_both]">
        {status === "processing" && (
          <div className="space-y-5">
            <p className="cap">Sign in</p>
            <h1 className="serif text-[34px] leading-[1.1] text-foreground">
              Hello<em className="fade">.</em>
            </h1>
            <p className="text-sm text-muted-foreground">{message}</p>
            <Progress value={55} />
          </div>
        )}
        {status === "done" && (
          <div className="space-y-5">
            <p className="cap">Signed in</p>
            <h1 className="serif text-[34px] leading-[1.1] text-foreground">
              Hello<em className="fade">.</em>
            </h1>
            <p className="text-sm text-muted-foreground">Taking you home...</p>
            <Progress value={100} />
          </div>
        )}
        {status === "error" && (
          <div className="space-y-5">
            <p className="cap">Sign in</p>
            <h1 className="serif text-[34px] leading-[1.1] text-foreground">
              Sign in failed<em className="fade">.</em>
            </h1>
            <Alert variant="destructive">{message}</Alert>
            <Link href="/login" className={buttonVariants({ variant: "default", size: "sm" })}>
              Try signing in again
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
