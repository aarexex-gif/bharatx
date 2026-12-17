"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Timeline from "@/components/Timeline";
import dynamic from "next/dynamic";
const Trending = dynamic(() => import("@/components/Trending"), { ssr: false });
import { supabase, markSignedIn } from "@/lib/supabase";

// Login-first: unauthenticated visitors go to the clean login page
// (middleware also redirects server-side via a session-hint cookie).
// Authenticated users land straight on the timeline — clean white
// three-column layout matching the India X App preview: center feed
// with For You / Following tabs, right rail with search, Premium
// India-price card and live trending.
export default function Home() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"foryou" | "following">("foryou");
  const [query, setQuery] = useState("");
  const [showRail, setShowRail] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1025px)");
    const sync = () => setShowRail(mq.matches);
    sync(); mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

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
      <main className="home-layout" aria-busy="true" aria-label="Loading BharatX">
        <section className="home-center">
          <div className="skeleton skeleton-tabs" />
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
        </section>
        <aside className="home-rail"><div className="rail-card"><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line medium" /></div></aside>
      </main>
    );
  }

  return (
    <main className="home-layout">
      <section className="home-center">
        <div className="home-tabs" role="tablist" aria-label="Timeline">
          <button role="tab" aria-selected={tab === "foryou"} className={"home-tab" + (tab === "foryou" ? " active" : "")} onClick={() => setTab("foryou")}>For You</button>
          <button role="tab" aria-selected={tab === "following"} className={"home-tab" + (tab === "following" ? " active" : "")} onClick={() => setTab("following")}>Following</button>
        </div>
        <Timeline followingOnly={tab === "following"} />
      </section>
      {showRail && (<aside className="home-rail">
        <form className="rail-search" role="search" onSubmit={(e) => { e.preventDefault(); router.push("/explore" + (query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "")); }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
          <input aria-label="Search BharatX" placeholder="Search BharatX" value={query} onChange={(e) => setQuery(e.target.value)} />
        </form>
        <section className="rail-card premium-card">
          <h2>Premium, India price</h2>
          <p className="muted">Free forever with ads, or Premium at ₹299/month + 18% GST (₹352.82 total) — and creators unlock earning at creator scale.</p>
          <ul className="premium-points">
            <li>Verified badge &amp; long posts</li>
            <li>Articles, analytics &amp; Lists</li>
            <li>BharatAI assistant</li>
          </ul>
          <Link className="btn premium-btn" href="/pricing">See plans &amp; earning</Link>
        </section>
        <Trending variant="rail" />
        <p className="rail-links">
          <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/help">Help</Link>
          <br />© 2026 BharatX · Made in India
        </p>
      </aside>)}
    </main>
  );
}
