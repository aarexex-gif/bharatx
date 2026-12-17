// Database placeholder. Production: Supabase Postgres (see supabase/schema.sql).
// Set DATABASE_URL / NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in Vercel env.
// Until then the app runs in demo mode with localStorage on the client.
export const dbConfigured = Boolean(process.env.DATABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL);
export async function dbHealth() {
  return { ok: true, mode: dbConfigured ? "configured" : "demo-localstorage" };
}
// TODO(owner): install @supabase/supabase-js and create client here with env vars only.
