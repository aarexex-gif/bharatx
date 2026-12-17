// Database: Supabase Postgres (project sdergwbsavnbgajdqwgn, Mumbai).
// Schema: supabase/schema.sql · RLS: supabase/rls-policies.sql
// Browser client: lib/supabase.ts (public URL + anon key, RLS enforced).
// Without NEXT_PUBLIC_SUPABASE_URL/ANON_KEY the app runs in demo mode.
export const dbConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
export async function dbHealth() {
  return { ok: true, mode: dbConfigured ? "supabase" : "demo-localstorage" };
}
