import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";

const AUTH_URL = process.env.NEXT_PUBLIC_AUTH_URL || "https://api.revy.my.id";
const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || "https://www.revy.my.id").replace(/\/+$/, "");

function buildAuthUrl(locale: string) {
  const safeLocale = (routing.locales as readonly string[]).includes(locale)
    ? locale
    : routing.defaultLocale;
  const redirectUri = `${BASE_URL}/${safeLocale}/callback`;
  return `${AUTH_URL}/auth/register?redirect_uri=${encodeURIComponent(redirectUri)}`;
}

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(buildAuthUrl(locale));
}
