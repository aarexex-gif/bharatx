"use client";
import { useEffect } from "react";
import { upsertOwnProfile } from "@/lib/supabase";

// When a real user is signed in (Supabase Auth), make sure their profiles
// row exists. No-op in demo/guest mode.
export default function ProfileSync() {
  useEffect(() => { upsertOwnProfile().catch(() => {}); }, []);
  return null;
}
