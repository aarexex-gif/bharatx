"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/Logo";
import { useEffect, useRef, useState } from "react";
import { supabase, toAuthUserInfo, upsertOwnProfile, markSignedIn, clearSignedIn, type AuthUserInfo } from "@/lib/supabase";
import { clearDemoCookies, isDemoUser, loadDemoUser } from "@/lib/demo";
import { PROFILE_EVENT, loadLocalProfile, fetchOwnProfile, type BharatProfile } from "@/lib/profile";

// Session-aware chrome: avatar/name/Sign out when signed in via Supabase
// Auth (Google), Join Free otherwise. Chrome is hidden entirely on the
// login / auth-callback screens — first impression is the login page only.
// Shared singleton: TopBar + SideBar previously each ran getSession +
// onAuthStateChange + profile upsert (duplicate network on every page).
let cachedUser: AuthUserInfo | null = null;
let authStarted = false;
const authListeners = new Set<(u: AuthUserInfo | null) => void>();
function startAuth() {
 if (authStarted) return;
 authStarted = true;
 const emit = (u: AuthUserInfo | null) => { cachedUser = u; authListeners.forEach((f) => f(u)); };
 // Reviewer demo session (no Supabase user) shows immediately; a real
 // Supabase session, when present, takes precedence over it.
 const demo = loadDemoUser();
 if (demo) emit(demo);
 if (!supabase) return;
 supabase.auth.getSession().then(({ data }) => {
 emit(toAuthUserInfo(data.session?.user ?? null) ?? loadDemoUser());
 if (data.session) { markSignedIn(); upsertOwnProfile().catch(() => false); }
 }).catch(() => {});
 supabase.auth.onAuthStateChange((_e, session) => {
 emit(toAuthUserInfo(session?.user ?? null) ?? loadDemoUser());
 if (session) markSignedIn();
 });
}
function useAuthUser(): AuthUserInfo | null {
 const [user, setUser] = useState<AuthUserInfo | null>(cachedUser);
 useEffect(() => {
 authListeners.add(setUser);
 startAuth();
 setUser(cachedUser);
 return () => { authListeners.delete(setUser); };
 }, []);
 return user;
}

// Edited profile (name/username/avatar) overrides Google metadata everywhere,
// instantly on save via PROFILE_EVENT; DB row wins on load.
let cachedProfile: BharatProfile | null = null;
let profileStarted = false;
const profileListeners = new Set<(p: BharatProfile | null) => void>();
function emitProfile(p: BharatProfile | null) { cachedProfile = p; profileListeners.forEach((f) => f(p)); }
function startProfile() {
 if (profileStarted) return;
 profileStarted = true;
 if (loadDemoUser()) return; // demo identity is fixed; never show owner's local profile
 const local = loadLocalProfile();
 if (local) emitProfile(local);
 fetchOwnProfile().then((db) => { if (db) emitProfile(db); }).catch(() => {});
 window.addEventListener(PROFILE_EVENT, (e) => emitProfile((e as CustomEvent<BharatProfile>).detail));
}
function useEditedProfile(): BharatProfile | null {
 const [prof, setProf] = useState<BharatProfile | null>(cachedProfile);
 useEffect(() => {
 profileListeners.add(setProf);
 startProfile();
 setProf(cachedProfile);
 return () => { profileListeners.delete(setProf); };
 }, []);
 return prof;
}

async function signOut() {
 await supabase?.auth.signOut().catch(() => {});
 await fetch("/api/demo-login", { method: "DELETE" }).catch(() => {});
 clearDemoCookies();
 clearSignedIn();
 window.location.href = "/login";
}

function Avatar({ user, size = 34 }: { user: AuthUserInfo; size?: number }) {
 const initials = user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "B";
 return user.avatar
 ? <img className="user-avatar" src={user.avatar} alt="" width={size} height={size} referrerPolicy="no-referrer" />
 : <span className="user-avatar user-initial" style={{ width: size, height: size }} aria-hidden="true">{initials}</span>;
}

/* Geometric X emblem from the owner's design code: platinum X in a
   rounded obsidian tile, champagne diamond at the crossing. */
export function XEmblem({ size = 28 }: { size?: number }) {
 // Owner's gold Logo 1 in the header — transparent, no box/tile.
 return (
 // eslint-disable-next-line @next/next/no-img-element
 <img src="/icons/gold-x-mark.png?v=4" alt="BharatX" width={Math.round(size*1.25)} height={size}
 style={{ width: Math.round(size*1.25), height: size, objectFit: "contain", display: "block",
 filter: "drop-shadow(0 0 6px rgba(201,166,107,.45))" }} />
 );
}

// Crisp inline SVG icons (stroke, 24 viewBox) — sharp at any DPI / 4K.
const ICONS: Record<string, React.ReactNode> = {
 home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></>,
 explore: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></>,
 news: <><rect x="3" y="4" width="15" height="16" rx="2" /><path d="M18 8h2a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2" /><path d="M7 8h7M7 12h7M7 16h5" /></>,
 messages: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
 bookmarks: <path d="M6 3h12v18l-6-4.5L6 21z" />,
 communities: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" /><circle cx="17.5" cy="9" r="2.8" /><path d="M17 15.2c2.4.3 4 1.9 4.6 4.3" /></>,
 studio: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9.5 5 2.5-5 2.5z" /></>,
 pricing: <><path d="M12 3v18" /><path d="M16.5 6.5c-.8-1-2.4-1.5-4.5-1.5-2.8 0-4.5 1.3-4.5 3.2 0 4.4 9.4 2.4 9.4 6.6 0 1.9-2 3.2-4.9 3.2-2.3 0-4-.8-4.9-2" /></>,
 profile: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5" /></>,
 trending: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
 bell: <><path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9" /><path d="M10 20a2.2 2.2 0 0 0 4 0" /></>,
 more: <><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></>,
 settings: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></>,
 menu: <><path d="M4 6.5h16" /><path d="M4 12h16" /><path d="M4 17.5h16" /></>,
 compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
 mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
 close: <><path d="M5 5l14 14" /><path d="M19 5L5 19" /></>,
 appearance: <><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" /></>,
 articles: <><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4" /><path d="M9 12h6M9 16h6" /></>,
 spaces: <><circle cx="12" cy="12" r="3" /><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7" /></>,
 analytics: <><path d="M4 20V10M10 20V4M16 20v-8M22 20H2" /></>,
 lists: <><path d="M8 6h13M8 12h13M8 18h13" /><circle cx="4" cy="6" r="1.1" fill="currentColor" stroke="none" /><circle cx="4" cy="12" r="1.1" fill="currentColor" stroke="none" /><circle cx="4" cy="18" r="1.1" fill="currentColor" stroke="none" /></>,
 calls: <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
 follow: <><circle cx="10" cy="8" r="3.5" /><path d="M3.5 20c.7-3.2 3.2-5 6.5-5 1.8 0 3.4.6 4.6 1.7" /><path d="M18 14v6M15 17h6" /></>,
 chat: <path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" />,
 history: <><path d="M3.5 12a8.5 8.5 0 1 1 2.5 6" /><path d="M3.5 12H8M12 7.5V12l3 2" /></>,
 premium: <><circle cx="12" cy="12" r="8.5" /><path d="m8.5 12.2 2.4 2.4 4.6-5" /></>,
 business: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a3 3 0 0 1 6 0v2M3 13h18" /></>,
 ads: <><path d="m4 11 13-5v12L4 13z" /><path d="M7 13v6a2 2 0 0 0 4 0v-4.5" /></>,
 help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5A2.5 2.5 0 1 1 12 12.5V14" /><circle cx="12" cy="17.2" r="1" fill="currentColor" stroke="none" /></>,
};
function Icon({ name }: { name: string }) {
 return (
 <svg className="nav-icon" viewBox="0 0 24 24" width="23" height="23" fill="none"
 stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 {ICONS[name]}
 </svg>
 );
}

const MAIN: [string, string, string][] = [
 ["/", "Home", "home"],
 ["/explore", "Explore", "explore"],
 ["/notifications", "Notifications", "bell"],
 ["/explore#follow", "Follow", "follow"],
 ["/messages", "Chat", "chat"],
 ["/profile", "Profile", "profile"],
];
const MORE: [string, string, string][] = [
 ["/lists", "Lists", "lists"],
 ["/communities", "Communities", "communities"],
 ["/calls", "Calls", "calls"],
 ["/history", "History", "history"],
 ["/studio", "Creator Studio", "studio"],
 ["/articles", "Articles", "articles"],
 ["/premium", "Premium", "premium"],
 ["/business", "Business", "business"],
 ["/ads", "Ads", "ads"],
 ["/spaces", "Create your Space", "spaces"],
 ["/bookmarks", "Bookmarks", "bookmarks"],
 ["/news", "Live News 24/7", "news"],
 ["/analytics", "Analytics", "analytics"],
 ["/settings", "Settings & Privacy", "settings"],
 ["/help", "Help", "help"],
];
/** Every section, in drawer order — nothing is desktop-only. */
const ALL: [string, string, string][] = [
 ...MAIN.slice(0, 3),
 ["/explore#trending", "Trending Live", "trending"],
 ...MAIN.slice(3),
 ...MORE,
 ["/pricing", "Pricing & Earning", "pricing"],
];
const TITLES: Record<string, string> = Object.fromEntries(ALL.map(([h, l]) => [h, l]));
const isAuthScreen = (path: string) => path === "/login" || path.startsWith("/auth/");
// Home ("/") is the Next-Generation app (public/next.html) with its own
// header + bottom nav — outer shell must not render there (double header/nav).
const isBareScreen = (path: string) => isAuthScreen(path) || path === "/";

export function TopBar() {
 const authUser = useAuthUser();
 const edited = useEditedProfile();
 const user = authUser && edited && !isDemoUser(authUser) ? { ...authUser, name: edited.name, avatar: edited.avatarUrl ?? authUser.avatar } : authUser;
 const path = usePathname() || "/";
 const [drawerOpen, setDrawerOpen] = useState(false);
 useEffect(() => { setDrawerOpen(false); }, [path]);
 useEffect(() => {
 const open = () => setDrawerOpen(true);
 window.addEventListener("bharatx:open-menu", open);
 return () => window.removeEventListener("bharatx:open-menu", open);
 }, []);
 useEffect(() => {
 if (!drawerOpen) return;
 const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawerOpen(false); };
 document.addEventListener("keydown", onKey);
 const prev = document.body.style.overflow;
 document.body.style.overflow = "hidden";
 return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
 }, [drawerOpen]);
 if (isBareScreen(path)) return null;
 const active = (h: string) => {
 const base = h.split("#")[0];
 return base === "/" ? path === "/" : path.startsWith(base) && !h.includes("#");
 };
 const handle = user?.handle || (edited?.username ? "@" + edited.username : user?.email ? "@" + user.email.split("@")[0] : "@wtfaarex");
 return (
 <>
 <header className="topbar">
 <button className="top-avatar-btn" aria-label="Open menu" aria-expanded={drawerOpen}
 aria-controls="mobile-drawer" onClick={() => setDrawerOpen(true)}>
 {user ? <Avatar user={user} size={32} /> : <span className="user-avatar user-initial" style={{ width: 32, height: 32 }} aria-hidden="true">BX</span>}
 </button>
 <Link className="logo" href="/" aria-label="BharatX home" data-splash-target=""><XEmblem size={28} /></Link>
 <span className="top-actions">{user ? (
 <Link href="/#composer" className="metallic-btn top-post" aria-label="Create post"><span aria-hidden="true">+</span> Post</Link>
 ) : <Link className="metallic-btn top-post" href="/login">Join Free</Link>}</span>
 </header>
 {drawerOpen && (
 <div className="drawer-layer">
 <button className="drawer-backdrop" aria-label="Close menu" onClick={() => setDrawerOpen(false)} />
 <aside className="drawer" id="mobile-drawer" aria-label="All sections">
 <div className="drawer-head">
 <Link className="drawer-logo" href="/" aria-label="BharatX home" onClick={() => setDrawerOpen(false)}><XEmblem size={32} /><span className="brand-name">BHARATX</span></Link>
 <button className="icon-btn" aria-label="Close menu" onClick={() => setDrawerOpen(false)}><Icon name="close" /></button>
 </div>
 {user ? (
 <Link href="/profile" className="drawer-profile" onClick={() => setDrawerOpen(false)}>
 <Avatar user={user} size={44} />
 <span className="side-user-meta"><b>{user.name}</b><small>{handle}</small></span>
 </Link>
 ) : (
 <Link href="/login" className="btn drawer-join" onClick={() => setDrawerOpen(false)}>Join Free</Link>
 )}
 <Link href="/#composer" className="btn drawer-post" onClick={() => setDrawerOpen(false)}>Post</Link>
 <nav className="drawer-nav" aria-label="All sections">
 {ALL.map(([h, l, icon]) => (
 <Link key={h + l} href={h} onClick={() => setDrawerOpen(false)}
 className={"drawer-link" + (active(h) ? " active" : "")}
 aria-current={active(h) ? "page" : undefined}>
 <Icon name={icon} /><span>{l}</span>
 </Link>
 ))}
 </nav>
 {user && <button className="btn2 drawer-signout" onClick={signOut}>Sign out</button>}
 </aside>
 </div>
 )}
 </>
 );
}

export function SideBar() {
 const authUser = useAuthUser();
 const edited = useEditedProfile();
 const user = authUser && edited && !isDemoUser(authUser) ? { ...authUser, name: edited.name, avatar: edited.avatarUrl ?? authUser.avatar } : authUser;
 const path = usePathname() || "/";
 const [moreOpen, setMoreOpen] = useState(false);
 useEffect(() => { setMoreOpen(false); }, [path]);
 useEffect(() => { if (!moreOpen) return; const k=(e:KeyboardEvent)=>{if(e.key==="Escape")setMoreOpen(false)}; document.addEventListener("keydown",k); return ()=>document.removeEventListener("keydown",k); }, [moreOpen]);
 if (isBareScreen(path)) return null;
 const active = (h: string) => {
 const base = h.split("#")[0];
 return base === "/" ? path === "/" : path.startsWith(base) && !h.includes("#");
 };
 const handle = user?.handle || (edited?.username ? "@" + edited.username : user?.email ? "@" + user.email.split("@")[0] : "@wtfaarex");
 return (
 <aside className="sidebar">
 <Link className="side-logo" href="/" aria-label="BharatX home" data-splash-target="">
 <XEmblem size={32} />
 <span className="side-brand-text"><span className="brand-name">BHARATX</span>
 <span className="side-tagline">Premium features, free for Bharat.</span></span>
 </Link>
 <nav aria-label="Main" className="side-nav">
 {MAIN.map(([h, l, icon]) => (
 <Link key={h + l} href={h} className={"side-link" + (active(h) ? " active" : "")} aria-current={active(h) ? "page" : undefined}>
 <Icon name={icon} /><span className="side-label">{l}</span>
 </Link>
 ))}
 <button className="side-link side-more-btn" aria-expanded={moreOpen} onClick={() => setMoreOpen((v) => !v)}>
 <Icon name="more" /><span className="side-label">More</span>
 </button>
 {moreOpen && (
 <div className="side-more">
 {MORE.map(([h, l, icon]) => (
 <Link key={h + l} href={h} className={"side-more-link" + (active(h) ? " active" : "")}>
 <Icon name={icon} /><span>{l}</span>
 </Link>
 ))}
 </div>
 )}
 </nav>
 <Link href="/#composer" className="metallic-btn side-post">+ Create Post</Link>
 <div className="side-bottom">
 {user ? (
 <div className="side-profile">
 <Link href="/profile" className="side-profile-main">
 <Avatar user={user} size={40} />
 <span className="side-user-meta"><b>{user.name}</b><small>{handle}</small></span>
 </Link>
 <button className="side-signout" onClick={signOut} aria-label="Sign out" title="Sign out">···</button>
 </div>
 ) : <Link href="/login" className="btn side-join">Join Free</Link>}
 </div>
 </aside>
 );
}

export function BottomNav() {
 const path = usePathname() || "/";
 if (isBareScreen(path)) return null;
 const items: [string, string, string][] = [
 ["/", "Home", "home"],
 ["/explore", "Explore", "compass"],
 ["/communities", "Groups", "communities"],
 ["/notifications", "Alerts", "bell"],
 ["/messages", "Messages", "mail"],
 ];
 return (
 <nav className="bottomnav" aria-label="Mobile">
 {items.map(([h, l, icon]) => (
 <Link key={h} href={h} className={path === h ? "active" : ""} aria-label={l}
 aria-current={path === h ? "page" : undefined}>
 <Icon name={icon} /><small>{l}</small>
 </Link>
 ))}
 </nav>
 );
}

/** Layout shell: auth screens render bare (login page only, no chrome);
 * app screens get sidebar + smooth page-enter transition per route. */
export function AppShell({ children }: { children: React.ReactNode }) {
 const path = usePathname() || "/";
 const prev = useRef(path);
 const back = useRef(false);
 const [dir, setDir] = useState<"forward" | "back">("forward");
 useEffect(() => {
 const onPop = () => { back.current = true; };
 window.addEventListener("popstate", onPop);
 return () => window.removeEventListener("popstate", onPop);
 }, []);
 useEffect(() => {
 if (prev.current !== path) {
 setDir(back.current ? "back" : "forward");
 back.current = false;
 prev.current = path;
 window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
 }
 }, [path]);
 if (isBareScreen(path)) return <>{children}</>;
 return (
 <div className="shell">
 <SideBar />
 <div className={"content page-enter page-" + dir} key={path}>{children}</div>
 </div>
 );
}

export function SiteFooter() {
 const path = usePathname() || "/";
 if (isAuthScreen(path) || path === "/") return null;
 return (
 <footer className="site-footer">
 <p><Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/help">Help</Link></p>
 </footer>
 );
}
