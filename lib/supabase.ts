import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Browser-safe Supabase client. Only the public URL + anon key are used here;
// RLS policies (supabase/rls-policies.sql) decide what anon/authenticated
// users may read or write. Service-role key must never reach the browser.
// If env vars are missing the app stays in demo mode (localStorage + seed).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;

export type DbPost = {
  id: string;
  body: string;
  likes: number;
  created_at: string;
  profiles: { name: string | null; handle: string } | null;
};

/** Latest posts from the DB, newest first. Returns null in demo mode / on error. */
export async function fetchDbPosts(limit = 50): Promise<DbPost[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("posts")
    .select("id, body, likes, created_at, profiles(name, handle)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return null;
  return data as unknown as DbPost[];
}

/** Signed-in Supabase user, or null (demo/guest). */
export async function currentUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/**
 * Ensure a profiles row exists for the signed-in user (profiles.id = auth uid).
 * Handle derives from email local-part; user can change it later in settings.
 */
export async function upsertOwnProfile(): Promise<boolean> {
  if (!supabase) return false;
  const user = await currentUser();
  if (!user) return false;
  const meta = user.user_metadata || {};
  const base = (user.email || "user").split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").toLowerCase() || "user";
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      handle: "@" + base,
      name: meta.full_name || meta.name || base,
      avatar_url: meta.avatar_url || null,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );
  return !error;
}

/** Insert a post as the signed-in user. Returns the new row id, or null. */
export async function insertDbPost(body: string): Promise<string | null> {
  if (!supabase) return null;
  const user = await currentUser();
  if (!user) return null;
  await upsertOwnProfile();
  const { data, error } = await supabase
    .from("posts")
    .insert({ author_id: user.id, body })
    .select("id")
    .single();
  if (error || !data) return null;
  return data.id as string;
}
