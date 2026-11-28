"use client";

import { Toaster } from "sonner";
import { AuthProvider } from "@/components/auth/AuthProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        position="bottom-center"
        visibleToasts={4}
        duration={4200}
        closeButton
        icons={{
          success: <i className="size-2 rounded-full bg-ok" />,
          error: <i className="size-2 rounded-full bg-destructive" />,
          info: <i className="size-2 rounded-full bg-info" />,
          warning: <i className="size-2 rounded-full bg-subtle" />,
        }}
        toastOptions={{
          unstyled: true,
          classNames: { toast: "hello-toast" },
        }}
      />
    </AuthProvider>
  );
}
