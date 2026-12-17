"use client";
import Link from "next/link";
import { useState } from "react";
import { StudioWidget } from "@/components/widgets";

const TOOLS_GUIDES: [string, string][] = [
  ["The ultimate guide to Articles on BharatX", "Write long-form, build an audience"],
  ["Live Studio: A New Home for Livestreaming", "Spaces and live video, professionally"],
  ["The ultimate guide to BharatAI Imagine images", "AI images for your posts"],
  ["The ultimate guide to BharatAI videos", "Short video ideas and prompts"],
  ["The ultimate guide to BharatAI Bot for creators", "Reply, hook and thread help"],
  ["The ultimate guide to clipping", "Cut viral clips from live video"],
];
const MONEY_GUIDES: [string, string][] = [
  ["Original Content Rewards Program", "Earn from original posts"],
  ["The ultimate guide to Creator Subscriptions", "Monthly fan income, 90% is yours"],
  ["The ultimate guide to Exclusive Threads", "Exclusive content for subscribers"],
  ["BharatAI Imagine Contest", "Creator contests coming soon"],
];

function Row({ icon, title, sub, badge, href }: { icon: string; title: string; sub?: string; badge?: string; href: string }) {
  return (
    <Link href={href} className="studio-row">
      <span className="studio-row-icon" aria-hidden="true">{icon}</span>
      <span className="studio-row-main"><b>{title}</b>{sub && <small>{sub}</small>}</span>
      {badge && <span className="studio-badge">{badge}</span>}
      <span className="studio-chev" aria-hidden="true">›</span>
    </Link>
  );
}

export default function Studio() {
  const [tab, setTab] = useState<"tools" | "money">("tools");
  const [age, setAge] = useState(false); const [months, setMonths] = useState(6);
  const [followers, setFollowers] = useState(717); const [views, setViews] = useState(5320000);
  const [subs, setSubs] = useState(75); const [plan, setPlan] = useState("premium");
  const req = plan === "free" ? { v: 5000000, f: 5000, s: 150 } : plan === "premium" ? { v: 2000000, f: 2500, s: 75 } : { v: 1000000, f: 1000, s: 25 };
  const checks: [string, boolean, string][] = [
    ["18+ years old", age, age ? "Done" : "Please confirm"],
    ["Account 3+ months old, complete profile (name, bio, photo, header)", months >= 3, months + " months"],
    ["Original content only — copied/reposted content does not earn", true, "Rule"],
    ["Valid views (30 days)", views >= req.v, views.toLocaleString("en-IN") + " / " + req.v.toLocaleString("en-IN")],
    ["Verified followers", followers >= req.f, followers.toLocaleString("en-IN") + " / " + req.f.toLocaleString("en-IN")],
    ["Page subscribers", subs >= req.s, subs + " / " + req.s],
  ];
  const eligible = checks.every(c => c[1]);
  return (
    <main className="wrap studio-page">
      <div className="studio-head"><Link href="/" className="studio-back" aria-label="Back">←</Link><h1>Creator Studio</h1></div>

      <h2 className="studio-section">Programs</h2>
      <div className="studio-list">
        <Row icon="◎" title="Original Content Rewards" sub="Earn from your posts" badge={eligible ? "Eligible" : "Ineligible"} href="#monetization" />
        <Row icon="♡" title="Subscriptions" sub="Fans pay you monthly · 90% to you" badge={followers >= 1000 ? "Eligible" : "Ineligible"} href="#monetization" />
      </div>

      <h2 className="studio-section">Tools</h2>
      <div className="studio-list">
        <Row icon="▣" title="Live Studio" sub="Go live professionally" href="/spaces" />
        <Row icon="▥" title="Analytics" sub="Views, engagement, earning" href="/analytics" />
        <Row icon="✎" title="Articles" sub="Long-form writing" href="/articles" />
        <Row icon="✦" title="BharatAI for creators" sub="Hooks, threads, images, fact-check" href="/ai" />
        <Row icon="▤" title="Creator Academy" sub="Tips and guides for creators" badge="New" href="#academy" />
      </div>

      <section id="monetization" className="card" style={{ marginTop: 26 }}>
        <p className="pill">Make money on BharatX</p>
        <h2>{eligible ? "🎉 You look eligible — apply for review" : "Check your monetization eligibility"}</h2>
        <p className="muted">On X, Original Content Rewards require Premium + 500 verified followers + 500K verified impressions (90 days). On BharatX, earning unlocks by your plan — even on Free, with no card. Meeting the checklist does not guarantee approval; original-content review applies.</p>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,190px),1fr))" }}>
          <label>Your plan<select value={plan} onChange={e => setPlan(e.target.value)}>
            <option value="free">Free — ₹0</option><option value="premium">Premium — ₹352.82/mo incl. GST</option><option value="premium_plus">Premium+ — ₹1,060.82/mo incl. GST</option>
          </select></label>
          <label>Account age (months)<input type="number" min={0} value={months} onChange={e => setMonths(Math.max(0, +e.target.value || 0))} /></label>
          <label>Valid views / 30 days<input type="number" min={0} value={views} onChange={e => setViews(Math.max(0, +e.target.value || 0))} /></label>
          <label>Verified followers<input type="number" min={0} value={followers} onChange={e => setFollowers(Math.max(0, +e.target.value || 0))} /></label>
          <label>Page subscribers<input type="number" min={0} value={subs} onChange={e => setSubs(Math.max(0, +e.target.value || 0))} /></label>
        </div>
        <label className="studio-age"><input type="checkbox" checked={age} onChange={e => setAge(e.target.checked)} /> I am 18+ and my payout UPI/bank details are in my own name</label>
        <ul className="elig-list">
          {checks.map(([label, ok, val]) => <li key={label}><span className={ok ? "elig-ok" : "elig-no"}>{ok ? "✓" : "○"}</span><span>{label}</span><small>{val}</small></li>)}
        </ul>
        <p className="muted">Qualified views = real, unique views on original posts. Bot/fake/copied views and self-viewing rings = no payout. Payouts from ₹500, monthly via UPI/bank. Estimates are not guarantees.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn" href="/pricing">{plan === "free" ? "See earning plans" : "Become a Premium Creator"}</Link>
          <Link className="btn2" href="/pricing">Earning calculator</Link>
        </div>
      </section>

      <div style={{ marginTop: 22 }}><StudioWidget /></div>

      <section id="academy" style={{ marginTop: 30 }}>
        <div className="studio-head"><h2 style={{ margin: 0 }}>Creator Academy</h2></div>
        <div className="academy-tabs" role="tablist" aria-label="Creator Academy">
          <button role="tab" aria-selected={tab === "tools"} className={tab === "tools" ? "active" : ""} onClick={() => setTab("tools")}>Tools</button>
          <button role="tab" aria-selected={tab === "money"} className={tab === "money" ? "active" : ""} onClick={() => setTab("money")}>Monetization</button>
        </div>
        <div className="academy-list" key={tab}>
          {(tab === "tools" ? TOOLS_GUIDES : MONEY_GUIDES).map(([t, s]) => (
            <Link key={t} href="/ai" className="academy-row">
              <span className="academy-thumb" aria-hidden="true">{t.replace("The ultimate guide to ", "").slice(0, 18)}</span>
              <span><b>{t}</b><small>{s}</small></span>
            </Link>
          ))}
        </div>
      </section>

      <h2 className="studio-section">Support</h2>
      <div className="studio-list">
        <Row icon="✉" title="Contact support" href="/help" />
        <Row icon="?" title="Learn more" sub="Monetization rules and payout help" href="/help" />
      </div>
    </main>
  );
}
