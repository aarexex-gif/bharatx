"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, upsertOwnProfile, markSignedIn } from "@/lib/supabase";

// Supabase Auth OAuth return point. Google -> Supabase -> here with ?code=
// (PKCE). Exchange the code for a session, ensure the profiles row exists
// (id = auth uid), then land on the profile. Demo mode goes home.
export default function AuthCallback() {
  const router = useRouter();
  const [msg, setMsg] = useState("Signing you in…");
  useEffect(() => {
    (async () => {
      if (!supabase) { router.replace("/"); return; }
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const next = params.get("next");
      const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/profile";
      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }
        const { data } = await supabase.auth.getSession();
        if (!data.session) throw new Error("No session returned. Please try signing in again.");
        markSignedIn();
        await upsertOwnProfile().catch(() => false);
        router.replace(dest);
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Sign-in failed. Please try again.");
      }
    })();
  }, [router]);
  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <div className="card" style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: 24 }}>BharatX</h1>
        <p className="muted">{msg}</p>
        {msg !== "Signing you in…" && <p><a className="btn" href="/login">Back to login</a></p>}
      </div>
    </main>
  );
}
