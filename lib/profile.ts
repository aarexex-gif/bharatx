import { supabase, currentUser, upsertOwnProfile } from "@/lib/supabase";

// Editable profile: display name, username, bio, location, avatar, header.
// Source of truth is the Supabase `profiles` row (RLS own-row update);
// localStorage is the instant-UI cache + guest/demo fallback. Every save
// broadcasts bharatx:profile-updated so Nav, composer and profile page
// update immediately without a reload.

export type BharatProfile = {
  name: string;
  username: string; // without @
  bio: string;
  location: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
};

export const PROFILE_EVENT = "bharatx:profile-updated";
const LS_KEY = "bharatx-profile-v1";
export const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
const RESERVED = new Set(["admin", "bharatx", "support", "help", "login", "settings", "explore", "profile", "official", "moderator", "root", "api"]);

const STALE_BIO = /Premium sabke liye FREE|Creators earn from 1M views|India ka apna X/;
export const DEFAULT_BIO = "Building BharatX 🇮🇳 India's own X. Post in your language, grow your audience, earn as a creator.";
export function cleanBio(bio: string): string { return STALE_BIO.test(bio) ? DEFAULT_BIO : bio; }

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20);
}
export function usernameError(username: string): string | null {
  if (!USERNAME_RE.test(username)) return "Username must be 3–20 letters, numbers or underscores.";
  if (RESERVED.has(username.toLowerCase())) return "That username is reserved.";
  return null;
}

export function loadLocalProfile(): BharatProfile | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || typeof p.name !== "string") return null;
    return {
      name: p.name, username: normalizeUsername(p.username || ""),
      bio: cleanBio(p.bio || ""), location: p.location || "",
      avatarUrl: p.avatarUrl || null, bannerUrl: p.bannerUrl || null,
    };
  } catch { return null; }
}

export function cacheProfile(p: BharatProfile) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(p)); } catch {}
  try { window.dispatchEvent(new CustomEvent<BharatProfile>(PROFILE_EVENT, { detail: p })); } catch {}
}

/** Own profile from Supabase (null when guest/demo or no row yet). */
export async function fetchOwnProfile(): Promise<BharatProfile | null> {
  if (!supabase) return null;
  const user = await currentUser();
  if (!user) return null;
  // banner_url/location may not exist until supabase/profile-edit.sql runs;
  // fall back to the base columns so the profile still loads.
  let row: Record<string, unknown> | null = null;
  const full = await supabase.from("profiles")
    .select("name,handle,bio,location,avatar_url,banner_url").eq("id", user.id).maybeSingle();
  if (!full.error) row = full.data as Record<string, unknown> | null;
  else {
    const base = await supabase.from("profiles")
      .select("name,handle,bio,avatar_url").eq("id", user.id).maybeSingle();
    row = base.data as Record<string, unknown> | null;
  }
  if (!row) return null;
  const local = loadLocalProfile();
  return {
    name: String(row.name || local?.name || "BharatX user"),
    username: normalizeUsername(String(row.handle || local?.username || "")),
    bio: cleanBio(String(row.bio ?? local?.bio ?? "")),
    location: String(row.location ?? local?.location ?? ""),
    avatarUrl: (row.avatar_url as string) || local?.avatarUrl || null,
    bannerUrl: (row.banner_url as string) || local?.bannerUrl || null,
  };
}

/** true = free, false = taken by someone else, null = couldn't check (offline/demo). */
export async function checkUsernameAvailable(username: string): Promise<boolean | null> {
  if (!supabase) return null;
  const user = await currentUser();
  const { data, error } = await supabase.from("profiles")
    .select("id").ilike("handle", "@" + username).limit(1);
  if (error) return null;
  if (!data || data.length === 0) return true;
  return Boolean(user && data[0].id === user.id);
}

/** Resize/compress an image file to a data URL (also the storage fallback). */
export function imageToDataUrl(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image.")); };
    img.src = url;
  });
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

/** Upload to Supabase Storage bucket `avatars`; null if bucket/policy missing. */
async function uploadToStorage(userId: string, kind: "avatar" | "banner", dataUrl: string): Promise<string | null> {
  if (!supabase) return null;
  try {
    const blob = await dataUrlToBlob(dataUrl);
    const path = `${userId}/${kind}-${Date.now()}.jpg`;
    const { error } = await supabase.storage.from("avatars")
      .upload(path, blob, { contentType: "image/jpeg", upsert: true });
    if (error) return null;
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    return data.publicUrl || null;
  } catch { return null; }
}

export type SaveResult = { profile: BharatProfile; savedTo: "supabase" | "local"; note?: string };

/**
 * Save profile. Signed in: Supabase profiles row (images via Storage when
 * the bucket exists, else compressed data URL in the row). Guest/demo or
 * any DB failure: localStorage. Always caches + broadcasts for instant UI.
 */
export async function saveProfile(input: BharatProfile): Promise<SaveResult> {
  const p: BharatProfile = {
    name: input.name.trim().slice(0, 50) || "BharatX user",
    username: normalizeUsername(input.username),
    bio: input.bio.trim().slice(0, 160),
    location: input.location.trim().slice(0, 60),
    avatarUrl: input.avatarUrl, bannerUrl: input.bannerUrl,
  };
  const err = usernameError(p.username);
  if (err) throw new Error(err);

  if (supabase) {
    const user = await currentUser();
    if (user) {
      const available = await checkUsernameAvailable(p.username);
      if (available === false) throw new Error("That username is already taken. Try another.");
      await upsertOwnProfile().catch(() => false);
      // Prefer Storage URLs over data URLs when the bucket is set up.
      if (p.avatarUrl?.startsWith("data:")) p.avatarUrl = (await uploadToStorage(user.id, "avatar", p.avatarUrl)) || p.avatarUrl;
      if (p.bannerUrl?.startsWith("data:")) p.bannerUrl = (await uploadToStorage(user.id, "banner", p.bannerUrl)) || p.bannerUrl;
      const full = {
        name: p.name, handle: "@" + p.username, bio: p.bio,
        location: p.location, avatar_url: p.avatarUrl, banner_url: p.bannerUrl,
      };
      let { error } = await supabase.from("profiles").update(full).eq("id", user.id);
      if (error) {
        // banner_url/location columns missing pre-migration: save the rest,
        // banner/location stay in the local cache until the SQL is run.
        const retry = await supabase.from("profiles").update({
          name: p.name, handle: "@" + p.username, bio: p.bio, avatar_url: p.avatarUrl,
        }).eq("id", user.id);
        error = retry.error;
        if (!error) {
          cacheProfile(p);
          return { profile: p, savedTo: "supabase", note: "Saved. Header/location sync fully after the one-time profile SQL runs in Supabase." };
        }
      }
      if (error) {
        if (/duplicate|unique/i.test(error.message)) throw new Error("That username is already taken. Try another.");
        cacheProfile(p);
        return { profile: p, savedTo: "local", note: "Saved on this device — cloud save failed, try again when online." };
      }
      cacheProfile(p);
      return { profile: p, savedTo: "supabase" };
    }
  }
  cacheProfile(p);
  return { profile: p, savedTo: "local", note: "Saved on this device. Sign in to sync it to your BharatX account." };
}
