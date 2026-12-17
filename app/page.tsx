"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Timeline from "@/components/Timeline";
import Trending from "@/components/Trending";
import { supabase, markSignedIn } from "@/lib/supabase";

// Login-first: unauthenticated visitors go to the clean login page
// (middleware also redirects server-side via a session-hint cookie).
// Authenticated users land straight on the timeline.
export default function Home() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!supabase) { router.replace("/login"); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (data.session) { markSignedIn(); setReady(true); }
      else router.replace("/login");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) router.replace("/login");
      else { markSignedIn(); setReady(true); }
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [router]);

  if (!ready) {
    return (
      <main className="wrap home-wrap" aria-busy="true" aria-label="Loading BharatX">
        <div className="skeleton skeleton-tabs" />
        <div className="grid home-grid">
          <div className="card timeline-card">
            <div className="skeleton skeleton-composer" />
            {[0, 1, 2].map((i) => (
              <div className="skeleton-post" key={i}>
                <div className="skeleton skeleton-avatar" />
                <div className="skeleton-lines">
                  <div className="skeleton skeleton-line short" />
                  <div className="skeleton skeleton-line" />
                  <div className="skeleton skeleton-line medium" />
                </div>
              </div>
            ))}
          </div>
          <div className="card"><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line medium" /></div>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap home-wrap">
      <div className="home-tabs" role="tablist" aria-label="Timeline">
        <span className="home-tab active" role="tab" aria-selected="true">For you</span>
        <span className="home-tab" role="tab" aria-selected="false">Following</span>
        <span className="home-tab" role="tab" aria-selected="false">India</span>
      </div>
      <div className="grid home-grid">
        <Timeline />
        <Trending />
      </div>
    </main>
  );
}
