"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, markSignedIn } from "@/lib/supabase";
import { loadDemoUser } from "@/lib/demo";

// Login-first (middleware also redirects guests server-side). Signed-in
// users land on the BharatX Next-Generation home (public/next.html, the
// owner's supplied design, sanitised and rebranded) shown full-screen.
// All other BharatX routes — login, pricing, business, help, terms —
// remain the existing Next.js pages.
export default function Home() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loadDemoUser()) { setReady(true); return; }
    if (!supabase) { router.replace("/login"); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (data.session) { markSignedIn(); setReady(true); }
      else if (!loadDemoUser()) router.replace("/login");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) { markSignedIn(); setReady(true); }
      else if (!loadDemoUser()) router.replace("/login");
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [router]);

  if (!ready) {
    return (
      <main aria-busy="true" aria-label="Loading BharatX"
        style={{ position: "fixed", inset: 0, background: "#070809" }} />
    );
  }

  return (
    <iframe
      src="/next.html?v=2"
      title="BharatX — Next-Generation Social Network"
      style={{
        position: "fixed", inset: 0, width: "100%", height: "100dvh",
        border: 0, background: "#070809", zIndex: 90,
      }}
    />
  );
}
