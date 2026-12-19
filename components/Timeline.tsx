"use client";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { fetchDbPosts, insertDbPost, supabase, supabaseConfigured, toAuthUserInfo } from "@/lib/supabase";
import { rankFeed } from "@/lib/reach";
import { PROFILE_EVENT, loadLocalProfile, fetchOwnProfile, type BharatProfile } from "@/lib/profile";
import { DEMO_USER, loadDemoUser } from "@/lib/demo";

type Poll = { options: string[]; votes: number[]; voted?: number; ends: string };
type Post = { id: string; name: string; handle: string; text: string; likes: number; authorPlan?: string; liked?: boolean; reposted?: boolean; bookmarked?: boolean; demo?: boolean; pinned?: boolean; createdAt: string; image?: string; gif?: string; poll?: Poll; location?: string };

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

function PostAvatar({ name }: { name: string }) {
 const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "B";
 return <span className="post-avatar" aria-hidden="true">{initials}</span>;
}

/* Champagne verified badge from the owner's design code. */
function VerifiedBadge() {
 return (
 <svg className="verified-badge-svg" width="15" height="15" viewBox="0 0 20 20" fill="none" role="img" aria-label="Verified">
 <path d="M10 1.5L12.4 3.4L15.4 3.1L16.4 6L18.8 7.8L18.1 10.7L19 13.5L16.6 15.2L15.7 18.1L12.7 18L10 19.5L7.3 18L4.3 18.1L3.4 15.2L1 13.5L1.9 10.7L1.2 7.8L3.6 6L4.6 3.1L7.6 3.4L10 1.5Z" fill="#C9A66B" fillOpacity="0.18" stroke="#C9A66B" strokeWidth="1.2" />
 <path d="M6.8 10.2L8.9 12.3L13.4 7.7" stroke="#C9A66B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
 </svg>
 );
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

/* ---------- Composer tools: every option opens a working picker ---------- */
type ToolId = "image" | "gif" | "poll" | "emoji" | "location" | "schedule";
const TOOLS: { id: ToolId; label: string }[] = [
 { id: "image", label: "Add photo" },
 { id: "gif", label: "Add GIF" },
 { id: "poll", label: "Add poll" },
 { id: "emoji", label: "Add emoji" },
 { id: "schedule", label: "Schedule post" },
 { id: "location", label: "Add location" },
];

function ToolIcon({ id }: { id: ToolId }) {
 const paths: Record<string, React.ReactNode> = {
 gif: <><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></>,
 image: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="8.6" cy="9.4" r="1.7" /><path d="m4.5 18 4.8-5 3.2 3.2 3-3 4 4.8" /></>,
 poll: <><path d="M5 20V11" /><path d="M10.3 20V5" /><path d="M15.6 20v-7" /><path d="M20.5 20H3.5" /></>,
 emoji: <><circle cx="12" cy="12" r="8.6" /><path d="M8.4 14.4a4.6 4.6 0 0 0 7.2 0" /><circle cx="9" cy="9.8" r=".4" fill="currentColor" /><circle cx="15" cy="9.8" r=".4" fill="currentColor" /></>,
 location: <><path d="M12 21s-6.4-5.3-6.4-10.2A6.4 6.4 0 0 1 12 4.4a6.4 6.4 0 0 1 6.4 6.4C18.4 15.7 12 21 12 21z" /><circle cx="12" cy="10.8" r="2.3" /></>,
 schedule: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17" /><path d="M8 3v4M16 3v4" /><path d="M12 13v3l2 1.4" /></>,
 };
 return (
 <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 {paths[id]}
 </svg>
 );
}

const EMOJIS = ["😀","😂","🥰","😍","😎","🤔","😴","😢","😡","🥳","🙏","👍","👎","👏","🔥","❤️","💯","🎉","✨","⭐","🚀","💪","👀","🙌","🤝","💡","📈","💰","🏏","🇮🇳","☕","🍵","🌧️","☀️","🌙","🎵","🎬","📸","✈️","🏠","❓","❗","✅","❌","⏰","📍","💬","🔔"];

const GIFS = [
 { id: "celebrate", label: "Celebrate", glyph: "🎉", cls: "gif-bounce", bg: "linear-gradient(135deg,#ff9933,#ec4899)" },
 { id: "fire", label: "On fire", glyph: "🔥", cls: "gif-flicker", bg: "linear-gradient(135deg,#7c2d12,#f97316)" },
 { id: "heart", label: "Love it", glyph: "❤️", cls: "gif-pulse", bg: "linear-gradient(135deg,#881337,#f43f5e)" },
 { id: "clap", label: "Clap", glyph: "👏", cls: "gif-shake", bg: "linear-gradient(135deg,#4a3d1c,#d4af37)" },
 { id: "cricket", label: "Cricket", glyph: "🏏", cls: "gif-swing", bg: "linear-gradient(135deg,#052e16,#22c55e)" },
 { id: "chai", label: "Chai time", glyph: "☕", cls: "gif-float", bg: "linear-gradient(135deg,#451a03,#d97706)" },
 { id: "namaste", label: "Namaste", glyph: "🙏", cls: "gif-float", bg: "linear-gradient(135deg,#312e81,#a855f7)" },
 { id: "rocket", label: "To the moon", glyph: "🚀", cls: "gif-rocket", bg: "linear-gradient(135deg,#0f172a,#334155)" },
 { id: "laugh", label: "Laughing", glyph: "😂", cls: "gif-shake", bg: "linear-gradient(135deg,#713f12,#eab308)" },
 { id: "india", label: "Bharat", glyph: "🇮🇳", cls: "gif-wave", bg: "linear-gradient(180deg,#ff9933 0 33%,#f8fafc 33% 66%,#138808 66%)" },
 { id: "money", label: "Money", glyph: "💰", cls: "gif-bounce", bg: "linear-gradient(135deg,#052e16,#16a34a)" },
 { id: "party", label: "Party", glyph: "🥳", cls: "gif-bounce", bg: "linear-gradient(135deg,#4a044e,#d946ef)" },
];

function GifSticker({ id, large = false }: { id: string; large?: boolean }) {
 const g = GIFS.find((x) => x.id === id) || GIFS[0];
 return (
 <span className={"gif-sticker" + (large ? " gif-sticker-large" : "")} style={{ background: g.bg }} role="img" aria-label={g.label}>
 <span className={"gif-glyph " + g.cls} aria-hidden="true">{g.glyph}</span>
 {large && <span className="gif-caption">{g.label}</span>}
 </span>
 );
}

function PollView({ poll, onVote }: { poll: Poll; onVote: (i: number) => void }) {
 const total = poll.votes.reduce((a, b) => a + b, 0);
 const voted = poll.voted !== undefined;
 return (
 <div className="post-poll">
 {poll.options.map((opt, i) => {
 const pct = total ? Math.round((poll.votes[i] / total) * 100) : 0;
 return (
 <button key={i} type="button" className={"poll-option" + (poll.voted === i ? " poll-chosen" : "")}
 onClick={() => onVote(i)} aria-pressed={poll.voted === i}>
 {voted && <span className="poll-fill" style={{ width: pct + "%" }} aria-hidden="true" />}
 <span className="poll-label">{opt}{poll.voted === i ? " ✓" : ""}</span>
 {voted && <span className="poll-pct">{pct}%</span>}
 </button>
 );
 })}
 <p className="muted poll-meta">{total.toLocaleString("en-IN")} vote{total === 1 ? "" : "s"} · {poll.ends}{voted ? "" : " · Tap an option to vote"}</p>
 </div>
 );
}

const PostRow = memo(function PostRow({ p, act, onVote, onReply, onShare }: {
 p: Post;
 act: (id: string, kind: "like" | "bookmark" | "repost") => void;
 onVote: (id: string, i: number) => void;
 onReply: (p: Post) => void;
 onShare: (p: Post) => void;
}) {
 return (
 <article className="post">
 {p.pinned && <p className="post-pinned"><span aria-hidden="true">📌</span> Pinned post</p>}
 <div className="post-row">
 <PostAvatar name={p.name} />
 <div className="post-main">
 <p className="post-head"><b>{p.name}</b><VerifiedBadge /></p>
 <p className="post-handle">{p.handle} · {p.createdAt}</p>
 {p.text && <p className="post-text">{p.text}</p>}
 {p.location && <p className="post-location">📍 {p.location}</p>}
 {p.image && <img className="post-media" src={p.image} alt="Photo attached to this post" />}
 {p.gif && <GifSticker id={p.gif} large />}
 {p.poll && <PollView poll={p.poll} onVote={(i) => onVote(p.id, i)} />}
 <div className="actions">
 <button aria-label="Reply" onClick={() => onReply(p)}><ActionIcon kind="reply" /></button>
 <button aria-label="Repost" aria-pressed={!!p.reposted} className={p.reposted ? "acted" : ""} onClick={() => act(p.id, "repost")}><ActionIcon kind="repost" /></button>
 <button aria-label="Like" aria-pressed={!!p.liked} className={p.liked ? "liked" : ""} onClick={() => act(p.id, "like")}><ActionIcon kind="like" /><span>{p.likes.toLocaleString("en-IN")}</span></button>
 <button aria-label="Bookmark" aria-pressed={!!p.bookmarked} className={p.bookmarked ? "acted" : ""} onClick={() => act(p.id, "bookmark")}><ActionIcon kind="bookmark" /></button>
 <button aria-label="Share" onClick={() => onShare(p)}><ActionIcon kind="share" /></button>
 </div>
 </div>
 </div>
 </article>
 );
});

export default function Timeline({ followingOnly = false, trending = false }: { followingOnly?: boolean; trending?: boolean }) {
 const [posts, setPosts] = useState<Post[]>(seed);
 const [text, setText] = useState("");
 const [me, setMe] = useState<{ name: string; avatar: string | null; handle: string }>({ name: "Aarex", avatar: null, handle: "@wtfaarex" });
 const [panel, setPanel] = useState<ToolId | null>(null);
 const [image, setImage] = useState<string | null>(null);
 const [gif, setGif] = useState<string | null>(null);
 const [pollOn, setPollOn] = useState(false);
 const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
 const [pollEnds, setPollEnds] = useState("1 day left");
 const [location, setLocation] = useState("");
 const [locationDraft, setLocationDraft] = useState("");
 const [notice, setNotice] = useState("");
 const [scheduleAt, setScheduleAt] = useState("");
 const [audience, setAudience] = useState("Everyone can reply");
 const [drafts, setDrafts] = useState<string[]>([]);
 const [queueCount, setQueueCount] = useState(0);
 const inputRef = useRef<HTMLTextAreaElement>(null);
 const fileRef = useRef<HTMLInputElement>(null);
 const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

 const showNotice = useCallback((msg: string) => {
 setNotice(msg);
 if (noticeTimer.current) clearTimeout(noticeTimer.current);
 noticeTimer.current = setTimeout(() => setNotice(""), 3200);
 }, []);

 useEffect(() => {
 try {
 const saved = localStorage.getItem("bharatx-posts");
 if (saved) setPosts(normalizePosts(JSON.parse(saved)));
 } catch {}
 fetchDbPosts().then((rows) => {
 if (rows && rows.length) setPosts((prev) => {
 const localRich = prev.filter((p) => p.image || p.gif || p.poll);
 const dbPosts = normalizePosts(rows.map((r) => ({
 id: r.id, name: r.profiles?.name || "BharatX user", handle: r.profiles?.handle || "@user",
 text: r.body, likes: r.likes || 0, authorPlan: r.profiles?.plan || "free", createdAt: new Date(r.created_at).toLocaleDateString("en-IN"),
 })));
 const dbIds = new Set(dbPosts.map((p) => p.id));
 return [...localRich.filter((p) => !dbIds.has(p.id)), ...dbPosts];
 });
 }).catch(() => {});
 supabase?.auth.getSession().then(({ data }) => {
 if (loadDemoUser()) return;
 const info = toAuthUserInfo(data.session?.user ?? null);
 if (info) setMe((m) => ({ ...m, name: info.name, avatar: info.avatar }));
 }).catch(() => {});
 if (loadDemoUser()) {
 setMe({ name: DEMO_USER.name, avatar: null, handle: DEMO_USER.handle || "@bharatx_reviewer" });
 if (window.location.hash === "#composer") inputRef.current?.focus();
 return;
 }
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
 useEffect(() => {
 try {
 const d = JSON.parse(localStorage.getItem("bharatx-drafts") || "[]");
 if (Array.isArray(d)) setDrafts(d.filter((x) => typeof x === "string"));
 const q = JSON.parse(localStorage.getItem("bharatx-scheduled") || "[]");
 if (Array.isArray(q)) setQueueCount(q.length);
 } catch {}
 }, []);
 function saveDraft() {
 if (!text.trim()) { showNotice("Write something first, then save it as a draft."); return; }
 const next = [text, ...drafts].slice(0, 20);
 setDrafts(next);
 try { localStorage.setItem("bharatx-drafts", JSON.stringify(next)); } catch {}
 setText("");
 showNotice("Draft saved. Tap Drafts to bring it back.");
 }
 function openDraft() {
 if (!drafts.length) return;
 setText(drafts[0]);
 const next = drafts.slice(1);
 setDrafts(next);
 try { localStorage.setItem("bharatx-drafts", JSON.stringify(next)); } catch {}
 inputRef.current?.focus();
 }
 useEffect(() => {
 const promote = () => {
 try {
 const raw = localStorage.getItem("bharatx-scheduled");
 if (!raw) return;
 const list = JSON.parse(raw) as { at: string; post: Post }[];
 const due = list.filter((x) => new Date(x.at).getTime() <= Date.now());
 if (!due.length) return;
 localStorage.setItem("bharatx-scheduled", JSON.stringify(list.filter((x) => new Date(x.at).getTime() > Date.now())));
 setPosts((prev) => [...due.map((x) => ({ ...x.post, createdAt: "now" })), ...prev]);
 showNotice("Your scheduled post is now live.");
 } catch {}
 };
 promote();
 const t = setInterval(promote, 30000);
 return () => clearInterval(t);
 }, [showNotice]);

 const cleanPollOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
 const pollValid = !pollOn || cleanPollOptions.length >= 2;
 const canPost = pollValid && (!!text.trim() || !!image || !!gif || (pollOn && cleanPollOptions.length >= 2));

 function togglePanel(id: ToolId) {
 if (id === "image") { fileRef.current?.click(); return; }
 if (id === "poll") setPollOn(true);
 setPanel((cur) => (cur === id ? null : id));
 }

 function insertEmoji(emoji: string) {
 const el = inputRef.current;
 if (!el) { setText((t) => t + emoji); return; }
 const start = el.selectionStart ?? text.length;
 const end = el.selectionEnd ?? text.length;
 const next = (text.slice(0, start) + emoji + text.slice(end)).slice(0, 25000);
 setText(next);
 requestAnimationFrame(() => {
 el.focus();
 const pos = start + emoji.length;
 el.setSelectionRange(pos, pos);
 });
 }

 function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
 const file = e.target.files?.[0];
 e.target.value = "";
 if (!file) return;
 if (!file.type.startsWith("image/")) { showNotice("Please choose an image file."); return; }
 const url = URL.createObjectURL(file);
 const img = new Image();
 img.onload = () => {
 const max = 1200;
 const scale = Math.min(1, max / Math.max(img.width, img.height));
 const canvas = document.createElement("canvas");
 canvas.width = Math.max(1, Math.round(img.width * scale));
 canvas.height = Math.max(1, Math.round(img.height * scale));
 canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
 URL.revokeObjectURL(url);
 setImage(canvas.toDataURL("image/jpeg", 0.85));
 setGif(null);
 showNotice("Photo attached. Write something and tap Post.");
 };
 img.onerror = () => { URL.revokeObjectURL(url); showNotice("That photo could not be opened. Try another image."); };
 img.src = url;
 }

 function useCurrentLocation() {
 if (!navigator.geolocation) { showNotice("Location is not available on this device. Type your city instead."); return; }
 showNotice("Finding your location…");
 navigator.geolocation.getCurrentPosition(
 (pos) => {
 const label = `Near ${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`;
 setLocation(label); setLocationDraft(label); setPanel(null);
 showNotice("Location added to your post.");
 },
 () => showNotice("Location permission was not given. Type your city instead."),
 { timeout: 8000 }
 );
 }

 async function publish() {
 if (!canPost) return;
 const body = text.trim();
 const poll: Poll | undefined = pollOn && cleanPollOptions.length >= 2
 ? { options: cleanPollOptions, votes: cleanPollOptions.map(() => 0), ends: pollEnds } : undefined;
 const audienceNote = audience !== "Everyone can reply" ? audience : "";
 const dbBody = [body, poll ? "Poll: " + poll.options.join(" / ") : "", location ? "📍 " + location : "", audienceNote].filter(Boolean).join("\n") || "Shared on BharatX";
 if (scheduleAt && new Date(scheduleAt).getTime() > Date.now()) {
 const scheduledPost: Post = { id: Date.now().toString(), name: me.name, handle: me.handle, authorPlan: "free",
 text: body, likes: 0, createdAt: "now", image: image || undefined, gif: gif || undefined, poll, location: location || undefined };
 try {
 const raw = localStorage.getItem("bharatx-scheduled");
 const list = raw ? JSON.parse(raw) : [];
 list.push({ at: new Date(scheduleAt).toISOString(), post: scheduledPost });
 localStorage.setItem("bharatx-scheduled", JSON.stringify(list));
 } catch {}
 setText(""); setImage(null); setGif(null); setPollOn(false); setPollOptions(["", ""]);
 setLocation(""); setLocationDraft(""); setPanel(null);
 showNotice("Scheduled for " + new Date(scheduleAt).toLocaleString("en-IN") + ". It will post automatically.");
 setScheduleAt("");
 return;
 }
 const dbId = supabaseConfigured ? await insertDbPost(dbBody).catch(() => null) : null;
 setPosts((prev) => [{ id: dbId || Date.now().toString(), name: me.name, handle: me.handle, authorPlan: "free",
 text: body, likes: 0, createdAt: "now",
 image: image || undefined, gif: gif || undefined, poll, location: location || undefined }, ...prev]);
 setText(""); setImage(null); setGif(null); setPollOn(false);
 setPollOptions(["", ""]); setLocation(""); setLocationDraft(""); setPanel(null);
 showNotice("Posted on BharatX.");
 }

 const act = useCallback((id: string, kind: "like" | "bookmark" | "repost") => {
 setPosts((prev) => prev.map((p) => p.id !== id ? p
 : kind === "like" ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) }
 : kind === "repost" ? { ...p, reposted: !p.reposted }
 : { ...p, bookmarked: !p.bookmarked }));
 }, []);

 const onVote = useCallback((id: string, i: number) => {
 setPosts((prev) => prev.map((p) => {
 if (p.id !== id || !p.poll) return p;
 const votes = [...p.poll.votes];
 if (p.poll.voted !== undefined) votes[p.poll.voted] = Math.max(0, votes[p.poll.voted] - 1);
 votes[i] += 1;
 return { ...p, poll: { ...p.poll, votes, voted: i } };
 }));
 }, []);

 const onReply = useCallback((p: Post) => {
 setText((t) => (t.startsWith(p.handle) ? t : `${p.handle} ${t}`));
 document.getElementById("composer")?.scrollIntoView({ behavior: "smooth", block: "center" });
 setTimeout(() => inputRef.current?.focus(), 250);
 }, []);

 const onShare = useCallback(async (p: Post) => {
 const shareText = `${p.name} (${p.handle}) on BharatX: ${p.text.slice(0, 180)}`;
 try {
 if (navigator.share) { await navigator.share({ title: "BharatX", text: shareText, url: window.location.origin }); return; }
 await navigator.clipboard.writeText(shareText + " " + window.location.origin);
 showNotice("Post copied. Paste it anywhere to share.");
 } catch { /* user cancelled share sheet */ }
 }, [showNotice]);

 const visible = followingOnly
 ? posts.filter((p) => p.pinned || p.handle === "@wtfaarex")
 : trending
 ? [...posts].sort((a, b) => b.likes - a.likes)
 : rankFeed(posts);

 return (
 <div className="timeline">
 <section className="composer" id="composer" aria-label="Create post">
 {me.avatar
 ? <img className="post-avatar" src={me.avatar} alt="" width={40} height={40} referrerPolicy="no-referrer" />
 : <PostAvatar name={me.name} />}
 <div className="composer-main">
 <textarea ref={inputRef} rows={2} maxLength={25000} aria-label="Post text"
 placeholder="Share a perspective, breakthrough, or #topic..." value={text} onChange={(e) => setText(e.target.value)} />

 {(image || gif || location || scheduleAt) && (
 <div className="composer-attach">
 {image && (
 <span className="attach-preview">
 <img src={image} alt="Attached photo preview" />
 <button type="button" className="attach-remove" aria-label="Remove photo" onClick={() => setImage(null)}>×</button>
 </span>
 )}
 {gif && (
 <span className="attach-preview attach-gif">
 <GifSticker id={gif} />
 <button type="button" className="attach-remove" aria-label="Remove GIF" onClick={() => setGif(null)}>×</button>
 </span>
 )}
 {scheduleAt && (
 <span className="attach-chip">🗓 {new Date(scheduleAt).toLocaleString("en-IN")}
 <button type="button" aria-label="Remove schedule" onClick={() => setScheduleAt("")}>×</button>
 </span>
 )}
 {location && (
 <span className="attach-chip">📍 {location}
 <button type="button" aria-label="Remove location" onClick={() => { setLocation(""); setLocationDraft(""); }}>×</button>
 </span>
 )}
 </div>
 )}

 {panel === "gif" && (
 <div className="composer-picker" role="group" aria-label="Choose a GIF">
 <p className="picker-title">Choose a GIF</p>
 <div className="gif-grid">
 {GIFS.map((g) => (
 <button key={g.id} type="button" className={"gif-choice" + (gif === g.id ? " gif-chosen" : "")}
 aria-label={"Add GIF: " + g.label} aria-pressed={gif === g.id}
 onClick={() => { setGif(g.id); setImage(null); setPanel(null); showNotice(g.label + " GIF attached."); }}>
 <GifSticker id={g.id} />
 <span className="gif-choice-label">{g.label}</span>
 </button>
 ))}
 </div>
 </div>
 )}

 {panel === "emoji" && (
 <div className="composer-picker" role="group" aria-label="Choose an emoji">
 <p className="picker-title">Choose an emoji</p>
 <div className="emoji-grid">
 {EMOJIS.map((e) => (
 <button key={e} type="button" className="emoji-choice" aria-label={"Insert emoji " + e}
 onClick={() => insertEmoji(e)}>{e}</button>
 ))}
 </div>
 </div>
 )}

 {panel === "poll" && (
 <div className="composer-picker" role="group" aria-label="Create a poll">
 <p className="picker-title">Create a poll — your post text is the question</p>
 {pollOptions.map((opt, i) => (
 <div className="poll-input-row" key={i}>
 <input value={opt} maxLength={60} placeholder={`Choice ${i + 1}`} aria-label={`Poll choice ${i + 1}`}
 onChange={(e) => setPollOptions((prev) => prev.map((o, j) => (j === i ? e.target.value : o)))} />
 {pollOptions.length > 2 && (
 <button type="button" className="poll-remove" aria-label={`Remove choice ${i + 1}`}
 onClick={() => setPollOptions((prev) => prev.filter((_, j) => j !== i))}>×</button>
 )}
 </div>
 ))}
 <div className="poll-builder-row">
 {pollOptions.length < 4 && (
 <button type="button" className="btn2 poll-add" onClick={() => setPollOptions((prev) => [...prev, ""])}>+ Add choice</button>
 )}
 <label className="poll-duration">Poll length
 <select value={pollEnds} onChange={(e) => setPollEnds(e.target.value)} aria-label="Poll length">
 <option>1 hour left</option><option>6 hours left</option>
 <option>1 day left</option><option>3 days left</option><option>7 days left</option>
 </select>
 </label>
 <button type="button" className="btn2 poll-remove-all"
 onClick={() => { setPollOn(false); setPollOptions(["", ""]); setPanel(null); }}>Remove poll</button>
 </div>
 {pollOn && cleanPollOptions.length < 2 && <p className="picker-note">Add at least 2 choices to post this poll.</p>}
 </div>
 )}

 {panel === "location" && (
 <div className="composer-picker" role="group" aria-label="Add location">
 <p className="picker-title">Add location</p>
 <div className="location-row">
 <input value={locationDraft} maxLength={60} placeholder="City, e.g. Bengaluru, India" aria-label="Location"
 onChange={(e) => setLocationDraft(e.target.value)}
 onKeyDown={(e) => { if (e.key === "Enter" && locationDraft.trim()) { setLocation(locationDraft.trim()); setPanel(null); } }} />
 <button type="button" className="btn location-add" disabled={!locationDraft.trim()}
 onClick={() => { setLocation(locationDraft.trim()); setPanel(null); showNotice("Location added to your post."); }}>Add</button>
 </div>
 <button type="button" className="btn2 location-current" onClick={useCurrentLocation}>Use my current location</button>
 </div>
 )}

 {panel === "schedule" && (
 <div className="composer-picker" role="group" aria-label="Schedule this post">
 <p className="picker-title">Schedule this post</p>
 <div className="location-row">
 <input type="datetime-local" value={scheduleAt} aria-label="Date and time"
 min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
 onChange={(e) => setScheduleAt(e.target.value)} />
 <button type="button" className="btn location-add" disabled={!scheduleAt}
 onClick={() => { setPanel(null); showNotice("Schedule set. Tap Schedule to confirm."); }}>Set</button>
 </div>
 <p className="picker-note">Your post will publish automatically at this time on this device.</p>
 </div>
 )}

 <div className="composer-bar">
 <span className="composer-tools">
 {TOOLS.map((t) => (
 <button key={t.id} type="button"
 className={"composer-tool" + (panel === t.id || (t.id === "poll" && pollOn) || (t.id === "gif" && gif) || (t.id === "image" && image) || (t.id === "location" && location) || (t.id === "schedule" && scheduleAt) ? " composer-tool-active" : "")}
 aria-label={t.label} title={t.label}
 aria-expanded={t.id === "image" ? undefined : panel === t.id}
 onClick={() => togglePanel(t.id)}>
 <ToolIcon id={t.id} />
 </button>
 ))}
 <input ref={fileRef} type="file" accept="image/*" hidden aria-label="Choose a photo" onChange={onPhoto} />
 <button type="button" className="audience-chip" aria-label="Choose who can reply"
 onClick={() => setAudience((a) => a === "Everyone can reply" ? "People you follow can reply" : a === "People you follow can reply" ? "Verified accounts can reply" : "Everyone can reply")}>
 {audience.replace(" can reply", "")}</button>
 </span>
 <span className="composer-right">
 <button type="button" className="composer-draft-btn" onClick={saveDraft}>Save Draft</button>
 {drafts.length > 0 && <button type="button" className="composer-drafts-count" onClick={openDraft}>Drafts ({drafts.length})</button>}
 {queueCount > 0 && <span className="composer-queue">Queue ({queueCount})</span>}
 <span className="composer-count">{text.length}/25,000</span>
 <button className="metallic-btn composer-post" onClick={publish} disabled={!canPost}>{scheduleAt ? "Schedule" : "Publish"}</button>
 </span>
 </div>
 {notice && <p className="composer-notice" role="status">{notice}</p>}
 </div>
 </section>

 {visible.map((p) => <PostRow key={p.id} p={p} act={act} onVote={onVote} onReply={onReply} onShare={onShare} />)}
 {followingOnly && visible.length <= 1 && (
 <p className="muted timeline-empty">Posts from people you follow will appear here. Explore BharatX to find accounts to follow.</p>
 )}
 </div>
 );
}
