"use client";
import { useEffect, useState } from "react";
type Topic = { rank: number; topic: string; mentions: number; sources: string[] };
type Headline = { title: string; link: string; source: string; publishedAt: string };
const CATS = ["india", "world", "business", "tech", "cricket", "entertainment"];

export default function Trending({ variant = "full" }: { variant?: "full" | "rail" }) {
  const [cat, setCat] = useState("india");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [news, setNews] = useState<Headline[]>([]);
  const [updated, setUpdated] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(c: string) {
    setErr("");
    try {
      const r = await fetch(`/api/trending?category=${c}`);
      const d = await r.json();
      if (!d.ok) throw new Error(d.error);
      setTopics(d.topics || []); setNews(d.headlines || []); setUpdated(d.updatedAt);
    } catch { setErr("Live source unavailable right now. Try refresh."); }
    setLoading(false);
  }
  useEffect(() => { load(cat); const t = setInterval(() => load(cat), 300000); return () => clearInterval(t); }, [cat]);

  const rail = variant === "rail";
  return (
    <aside className={(rail ? "rail-card" : "card") + " trending-card"} id="trending">
      <h2><span className="live-dot" aria-hidden="true" />Trending live</h2>
      <div className="chip-row" role="tablist" aria-label="Trending category">
        {CATS.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c}
            className={"chip" + (cat === c ? " active" : "")}
            onClick={() => { setCat(c); setLoading(true); }}>{c}</button>
        ))}
      </div>
      <p className="muted">
        {updated
          ? `Updated ${new Date(updated).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST · auto-refresh 5 min`
          : "Loading live headlines…"}
      </p>
      {err && <p>{err} <button className="btn2 btn-sm" onClick={() => load(cat)}>Refresh</button></p>}
      {loading && topics.length === 0 ? (
        <div aria-busy="true" aria-label="Loading trending">
          {[0, 1, 2, 3, 4].map((i) => (
            <div className="skeleton-lines trend-skel" key={i}>
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-line medium" />
            </div>
          ))}
        </div>
      ) : (
        <div className="trend-list" key={cat}>
          {topics.slice(0, rail ? 5 : 10).map((t) => (
            <div className="trend-item" key={t.rank}>
              <span className="trend-rank" aria-hidden="true">{t.rank}.</span>
              <span className="trend-body">
                <b>{t.topic}</b>
                <span className="muted">{t.mentions} mentions · {t.sources.length} sources</span>
              </span>
            </div>
          ))}
        </div>
      )}
      {rail ? <a className="trend-showall" href="/explore">Show all trending</a> : <><h3>Top Headlines</h3>
      {news.slice(0, 8).map((h, i) => (
        <p className="headline" key={i}>
          <a href={h.link} target="_blank" rel="noreferrer">{h.title}</a>
          <br /><span className="muted">{h.source}</span>
        </p>
      ))}</>}
    </aside>
  );
}
