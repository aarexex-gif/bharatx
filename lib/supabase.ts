import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Browser-safe Supabase client. Only the public URL + anon key are used here;
// RLS policies (supabase/rls-policies.sql) decide what anon/authenticated
// users may read or write. Service-role key must never reach the browser.
// If env vars are missing the app stays in demo mode (localStorage + seed).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

// @supabase/ssr browser client: session + PKCE code verifier live in
// cookies (not localStorage), so the server /auth/callback route handler
// can exchange the OAuth code. This fixes "PKCE code verifier not found".
export const supabase: SupabaseClient | null = supabaseConfigured
  ? (createBrowserClient(url as string, anonKey as string) as unknown as SupabaseClient)
  : null;

// Session-hint cookie so middleware can redirect guests from "/" to
// /login server-side (the real Supabase session lives in localStorage).
// It carries no token — just "this browser signed in recently".
export function markSignedIn() {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `bharatx_session_hint=1; Path=/; Max-Age=${30 * 24 * 3600}; SameSite=Lax${secure}`;
  } catch {}
}
export function clearSignedIn() {
  try { document.cookie = "bharatx_session_hint=; Path=/; Max-Age=0; SameSite=Lax"; } catch {}
}

export type DbPost = {
  id: string;
  body: string;
  likes: number;
  created_at: string;
  profiles: { name: string | null; handle: string; plan?: string | null } | null;
};

/** Latest posts from the DB, newest first. Returns null in demo mode / on error. */
export async function fetchDbPosts(limit = 50): Promise<DbPost[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("posts")
    .select("id, body, likes, created_at, profiles(name, handle, plan)")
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
 * Handle derives from email/name; on a handle collision a short uid suffix is
 * added. Existing rows only refresh name/avatar, never overwrite the handle.
 */
export async function upsertOwnProfile(): Promise<boolean> {
  if (!supabase) return false;
  const user = await currentUser();
  if (!user) return false;
  const meta = user.user_metadata || {};
  const name = meta.full_name || meta.name || (user.email || "BharatX user").split("@")[0];
  const avatar = meta.avatar_url || meta.picture || null;
  const { data: existing } = await supabase
    .from("profiles").select("id,name,avatar_url").eq("id", user.id).maybeSingle();
  if (existing) {
    // Never overwrite user-edited name/avatar with Google metadata on login;
    // only fill blanks. Edit Profile (lib/profile.ts) owns these fields.
    const patch: Record<string, string> = {};
    if (!existing.name && name) patch.name = name;
    if (!existing.avatar_url && avatar) patch.avatar_url = avatar;
    if (Object.keys(patch).length === 0) return true;
    const { error } = await supabase.from("profiles").update(patch).eq("id", user.id);
    return !error;
  }
  const base = ((user.email || name || "user").split("@")[0])
    .replace(/[^a-zA-Z0-9_]/g, "").toLowerCase() || "user";
  for (const handle of ["@" + base, "@" + base + "_" + user.id.slice(0, 6)]) {
    const { error } = await supabase.from("profiles")
      .insert({ id: user.id, handle, name, avatar_url: avatar });
    if (!error) return true;
  }
  return false;
}

export type AuthUserInfo = { id: string; name: string; email: string | null; avatar: string | null };

export function toAuthUserInfo(user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> } | null): AuthUserInfo | null {
  if (!user) return null;
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    name: String(meta.full_name || meta.name || (user.email || "BharatX user").split("@")[0]),
    email: user.email ?? null,
    avatar: (meta.avatar_url as string) || (meta.picture as string) || null,
  };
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
