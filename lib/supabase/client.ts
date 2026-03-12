"use client";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseBrowserEnv } from "@/lib/supabase/env";

let browserClient: ReturnType<typeof createClient> | null = null;

export function createBrowserSupabase() {
  if (browserClient) {
    return browserClient;
  }

  const { url, anonKey } = getSupabaseBrowserEnv();
  browserClient = createClient(url, anonKey, {
    auth: { persistSession: false },
  });

  return browserClient;
}
