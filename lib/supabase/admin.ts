import "server-only";
import { createClient } from "@supabase/supabase-js";

// Bypasses RLS. Only use in server routes, after checking the user yourself.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
