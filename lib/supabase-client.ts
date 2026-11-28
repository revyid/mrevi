import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const globalForSupabase = globalThis as unknown as {
  __revyBrowserSupabase?: SupabaseClient;
};

// Singleton browser-side Supabase client (prevents Multiple GoTrueClient warnings).
// Used ONLY for Supabase Realtime subscriptions (auto-logout).
// All DB writes go through server actions / API routes with the service role key.
export function getBrowserSupabase(): SupabaseClient {
  if (!globalForSupabase.__revyBrowserSupabase) {
    globalForSupabase.__revyBrowserSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false,
          storageKey: "revy-realtime-client",
        },
      }
    );
  }
  return globalForSupabase.__revyBrowserSupabase;
}
