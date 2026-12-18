"use client";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { fetchDbPosts, insertDbPost, supabase, supabaseConfigured, toAuthUserInfo } from "@/lib/supabase";
import { rankFeed } from "@/lib/reach";
import { PROFILE_EVENT, loadLocalProfile, fetchOwnProfile, type BharatProfile } from "@/lib/profile";
import { DEMO_USER, loadDemoUser } from "@/lib/demo";

type Post = { id: string; name: string; handle: string; text: string; likes: number; authorPlan?: string; liked?: boolean; reposted?: boolean; bookmarked?: boolean; demo?: boolean; pinned?: boolean; createdAt: string };

const seed: Post[] = [
 { id: "1", name: "Aarex", handle: "@wtfaarex", authorPlan: "premium_plus", pinned: true, likes: 717, demo: false, createdAt: "Pinned",
 text: "Welcome to BharatX — where every Premium feature is FREE for everyone:\n✓ Verified badge\n✓ 25,000-character long posts\n✓ Articles\n✓ Edit post anytime\n✓ Analytics\n✓ Bookmark folders\n✓ No ads on Premium\n\nPost, grow your audience and earn as a creator. #BharatX #India" },
 { id: "2", name: "Priya Sharma", handle: "@priyabuilds", authorPlan: "free", text: "Bengaluru startup scene is on fire. Building in public, day 1. #StartupIndia", likes: 342, demo: true, createdAt: "2h" },
 { id: "3", name: "Cricket Bharat", handle: "@cricketbharat", authorPlan: "premium", text: "Match day energy! Who wins today? Polls, Spaces and live trending — all free.", likes: 1204, demo: true, createdAt: "4h" },
 { id: "4", name: "Money Samjho", handle: "@moneysamjho", authorPlan: "free", text: "₹500/day leak = ₹15,000/month. See every rupee. Stop leaks. Build buffer.", likes: 589, demo: true, createdAt: "6h" },
];

const PINNED_TEXT = seed[0].text;
function normalizePosts(list: Post[]): Post[] {
 return list.map((p) => (p.id === "1" || /jahan har Premium|sabke liye FREE hai/i.test(p.text))
 ? { ...p, pinned: true, createdAt: "Pinned", text: PINNED_TEXT } : p);
}

const AVATAR_COLORS = ["#f97316", "#0ea5e9", "#22c55e", "#a855f7", "#ec4899", "#eab308"];
function PostAvatar({ name }: { name: string }) {
 const color = AVATAR_COLORS[(name.charCodeAt(0) || 0) % AVATAR_COLORS.length];
 return <span className="post-avatar" style={{ background: color }} aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>;
}

function ActionIcon({ kind }: { kind: "reply" | "repost" | "like" | "bookmark" | "share" }) {
 const paths: Record<string, React.ReactNode> = {
 reply: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z" />,
 repost: <><path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" /></>,
 like: <path d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.3 3.6 3.7 6.7C19.5 16.3 12 21 12 21z" transform="scale(.92) translate(1,0)" />,
 bookmark: <path d="M6 3h12v18l-6-4.5L6 21z" />,
 share: <><path d="M12 3v13" /><path d="m7 8 5-5 5 5" /><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></>,
 };
 return (
 <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 {paths[kind]}
 </svg>
 );
}

const COMPOSER_TOOLS = ["Image", "GIF", "Poll", "Emoji", "Location"] as const;

const PostRow = memo(function PostRow({ p, act }: { p: Post; act: (id: string, kind: "like" | "bookmark" | "repost") => void }) {
 return (
 <article className="post">
 <PostAvatar name={p.name} />
 <div className="post-main">
 <p className="post-head"><b>{p.name}</b>
 <span className="verified" aria-label="Verified" title="Verified">✓</span>
 <span className="muted">{p.handle} · {p.createdAt}</span></p>
 <p className="post-text">{p.text}</p>
 <div className="actions">
 <button aria-label="Reply"><ActionIcon kind="reply" /></button>
 <button aria-label="Repost" aria-pressed={!!p.reposted} className={p.reposted ? "acted" : ""} onClick={() => act(p.id, "repost")}><ActionIcon kind="repost" /></button>
 <button aria-label="Like" aria-pressed={!!p.liked} className={p.liked ? "liked" : ""} onClick={() => act(p.id, "like")}><ActionIcon kind="like" /><span>{p.likes.toLocaleString("en-IN")}</span></button>
 <button aria-label="Bookmark" aria-pressed={!!p.bookmarked} className={p.bookmarked ? "acted" : ""} onClick={() => act(p.id, "bookmark")}><ActionIcon kind="bookmark" /></button>
 <button aria-label="Share"><ActionIcon kind="share" /></button>
 </div>
 </div>
 </article>
 );
});

export default function Timeline({ followingOnly = false }: { followingOnly?: boolean }) {
 const [posts, setPosts] = useState<Post[]>(seed);
 const [text, setText] = useState("");
 const [me, setMe] = useState<{ name: string; avatar: string | null; handle: string }>({ name: "Aarex", avatar: null, handle: "@wtfaarex" });
 const inputRef = useRef<HTMLTextAreaElement>(null);

 useEffect(() => {
 try {
 const saved = localStorage.getItem("bharatx-posts");
 if (saved) setPosts(normalizePosts(JSON.parse(saved)));
 } catch {}
 // Real DB timeline when Supabase env is configured; demo seed otherwise.
 fetchDbPosts().then((rows) => {
 if (rows && rows.length) setPosts(normalizePosts(rows.map((r) => ({
 id: r.id, name: r.profiles?.name || "BharatX user", handle: r.profiles?.handle || "@user",
 text: r.body, likes: r.likes || 0, authorPlan: r.profiles?.plan || "free", createdAt: new Date(r.created_at).toLocaleDateString("en-IN"),
 }))));
 }).catch(() => {});
 supabase?.auth.getSession().then(({ data }) => {
 if (loadDemoUser()) return;
 const info = toAuthUserInfo(data.session?.user ?? null);
 if (info) setMe((m) => ({ ...m, name: info.name, avatar: info.avatar }));
 }).catch(() => {});
 // Reviewer demo identity is fixed — never the owner's local profile.
 if (loadDemoUser()) {
 setMe({ name: DEMO_USER.name, avatar: null, handle: DEMO_USER.handle || "@bharatx_reviewer" });
 if (window.location.hash === "#composer") inputRef.current?.focus();
 return;
 }
 // Edited profile wins over Google metadata; updates instantly on save.
 const applyProfile = (prof: BharatProfile | null) => {
 if (prof) setMe({ name: prof.name, avatar: prof.avatarUrl, handle: "@" + prof.username });
 };
 applyProfile(loadLocalProfile());
 fetchOwnProfile().then(applyProfile).catch(() => {});
 const onProfile = (e: Event) => applyProfile((e as CustomEvent<BharatProfile>).detail);
 window.addEventListener(PROFILE_EVENT, onProfile);
 if (window.location.hash === "#composer") inputRef.current?.focus();
 return () => window.removeEventListener(PROFILE_EVENT, onProfile);
 }, []);
 useEffect(() => { try { localStorage.setItem("bharatx-posts", JSON.stringify(posts)); } catch {} }, [posts]);

 async function publish() {
 if (!text.trim()) return;
 const body = text.trim();
 // Logged-in + Supabase configured: save to DB (RLS own-row). Guest/demo: local only.
 const dbId = supabaseConfigured ? await insertDbPost(body).catch(() => null) : null;
 setPosts([{ id: dbId || Date.now().toString(), name: me.name, handle: me.handle, authorPlan: "free", text: body, likes: 0, createdAt: "now" }, ...posts]);
 setText("");
 }
 const act = useCallback((id: string, kind: "like" | "bookmark" | "repost") => {
 setPosts((prev) => prev.map((p) => p.id !== id ? p
 : kind === "like" ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) }
 : kind === "repost" ? { ...p, reposted: !p.reposted }
 : { ...p, bookmarked: !p.bookmarked }));
 }, []);

 // For You uses plan-weighted ranking (lib/reach.ts): Free authors are
 // reach-capped in discovery, Premium 2x, Premium+ 4x. Following is
 // follower-first and not reach-capped.
 const visible = followingOnly
 ? posts.filter((p) => p.pinned || p.handle === "@wtfaarex")
 : rankFeed(posts);

 return (
 <div className="timeline">
 <section className="composer" id="composer" aria-label="Create post">
 {me.avatar
 ? <img className="post-avatar" src={me.avatar} alt="" width={40} height={40} referrerPolicy="no-referrer" />
 : <PostAvatar name={me.name} />}
 <div className="composer-main">
 <textarea ref={inputRef} rows={2} maxLength={25000} aria-label="Post text"
 placeholder="What is happening, Bharat?" value={text} onChange={(e) => setText(e.target.value)} />
 <p className="composer-hint">Long posts up to 25,000 characters — free for everyone</p>
 <div className="composer-bar">
 <span className="composer-tools">
 {COMPOSER_TOOLS.map((t) => (
 <button key={t} type="button" className="composer-tool" aria-label={t} title={t} onClick={() => inputRef.current?.focus()}>
 {t === "Image" ? "" : t === "GIF" ? "GIF" : t === "Poll" ? "☰" : t === "Emoji" ? "" : ""}
 </button>
 ))}
 </span>
 <span className="composer-right">
 <span className="muted composer-count">{text.length}/25,000</span>
 <button className="btn composer-post" onClick={publish} disabled={!text.trim()}>Post</button>
 </span>
 </div>
 </div>
 </section>

 {visible.map((p) => <PostRow key={p.id} p={p} act={act} />)}
 {followingOnly && visible.length <= 1 && (
 <p className="muted timeline-empty">Posts from people you follow will appear here. Explore BharatX to find accounts to follow.</p>
 )}
 </div>
 );
}
