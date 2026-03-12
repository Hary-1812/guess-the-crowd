import { createClient } from "@supabase/supabase-js";

import { getSupabaseServerEnv } from "@/lib/supabase/env";

export function createServerSupabase() {
  const { url, serviceRoleKey } = getSupabaseServerEnv();
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
}
