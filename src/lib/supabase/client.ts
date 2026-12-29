"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

let cached: ReturnType<typeof createBrowserClient> | null = null;

export function getBrowserSupabase() {
  if (!isSupabaseConfigured()) return null;
  if (!cached) {
    cached = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      // Keep the default @supabase/ssr cookie name so server components read the same session.
      cookieOptions: {
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
        path: "/",
      },
    });
  }
  return cached;
}
