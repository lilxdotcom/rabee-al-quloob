"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

let cached: ReturnType<typeof createBrowserClient> | null = null;

export function getBrowserSupabase() {
  if (!isSupabaseConfigured()) return null;
  if (!cached) {
    cached = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      // Cookie-based session persisted for 30 days and shared with server components.
      cookieOptions: {
        name: "raq-auth",
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
        path: "/",
      },
    });
  }
  return cached;
}
