"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSelect } from "@/components/ThemePicker";
import { useEffect, useState } from "react";
import { supabase, toAuthUserInfo, upsertOwnProfile, type AuthUserInfo } from "@/lib/supabase";

// Session-aware chrome: avatar/name/Sign out when signed in via Supabase
// Auth (Google), Join Free otherwise. Demo mode (no Supabase env) = guest.
function useAuthUser(): AuthUserInfo | null {
  const [user, setUser] = useState<AuthUserInfo | null>(null);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(toAuthUserInfo(data.session?.user ?? null));
      if (data.session) upsertOwnProfile().catch(() => false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(toAuthUserInfo(session?.user ?? null));
      if (session) upsertOwnProfile().catch(() => false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  return user;
}

async function signOut() {
  await supabase?.auth.signOut();
  window.location.href = "/";
}

function Avatar({ user, size = 34 }: { user: AuthUserInfo; size?: number }) {
  return user.avatar
    ? <img className="user-avatar" src={user.avatar} alt="" width={size} height={size} referrerPolicy="no-referrer" />
    : <span className="user-avatar user-initial" style={{ width: size, height: size }} aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>;
}

// One clean navigation system: top bar (logo + page title + Join),
// left sidebar on desktop, bottom nav on mobile. No duplicate link lists.
const MAIN: [string, string, string][] = [
  ["/", "Home", "🏠"],
  ["/explore", "Explore", "🔍"],
  ["/news", "News", "📰"],
  ["/ai", "BharatAI", "🤖"],
  ["/messages", "Messages", "✉️"],
  ["/bookmarks", "Bookmarks", "🔖"],
  ["/communities", "Communities", "👥"],
  ["/studio", "Creator Studio", "🎬"],
  ["/pricing", "Pricing", "💰"],
  ["/profile", "Profile", "👤"],
  ["/settings", "Settings", "⚙️"],
];
const MORE: [string, string][] = [
  ["/articles", "Articles"],
  ["/spaces", "Spaces"],
  ["/notifications", "Notifications"],
  ["/analytics", "Analytics"],
  ["/lists", "Lists"],
  ["/calls", "Calls"],
  ["/help", "Help"],
];
const TITLES: Record<string, string> = Object.fromEntries(
  [...MAIN, ...MORE.map(([h, l]) => [h, l, ""] as [string, string, string])].map(([h, l]) => [h, l])
);

export function TopBar() {
  const user = useAuthUser();
  const path = usePathname() || "/";
  const title = TITLES[path] || "BharatX";
  return (
    <header className="topbar">
      <Link className="logo" href="/">Bharat<span>X</span> <span className="flag">🇮🇳</span></Link>
      <div className="crumb" aria-label="breadcrumb">
        <Link href="/">Home</Link>
        {path !== "/" && <><span className="sep">/</span><span className="crumb-now">{title}</span></>}
      </div>
      <span className="top-actions"><ThemeSelect/>{user ? (
        <span className="user-chip">
          <Link href="/profile" className="user-chip-main" aria-label={"Profile of " + user.name}>
            <Avatar user={user} /><span className="user-name">{user.name}</span>
          </Link>
          <button className="btn2 btn-sm" onClick={signOut}>Sign out</button>
        </span>
      ) : <Link className="btn btn-sm" href="/login">Join Free</Link>}</span>
    </header>
  );
}

export function SideBar() {
  const user = useAuthUser();
  const path = usePathname() || "/";
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <aside className="sidebar">
      <nav aria-label="Main">
        {MAIN.map(([h, l, icon]) => (
          <Link key={h} href={h} className={"side-link" + (active(h) ? " active" : "")} aria-current={active(h) ? "page" : undefined}>
            <span className="side-icon">{icon}</span><span className="side-label">{l}</span>
          </Link>
        ))}
      </nav>
      {user ? (
        <div className="side-user">
          <Link href="/profile" className="user-chip-main">
            <Avatar user={user} size={40} />
            <span className="side-user-meta"><b>{user.name}</b>{user.email && <small>{user.email}</small>}</span>
          </Link>
          <button className="btn2 btn-sm" onClick={signOut}>Sign out</button>
        </div>
      ) : <Link href="/login" className="btn side-join">Join Free</Link>}
      <p className="side-head">More</p>
      <nav aria-label="More">
        {MORE.map(([h, l]) => (
          <Link key={h} href={h} className={"side-link small" + (active(h) ? " active" : "")}>{l}</Link>
        ))}
      </nav>
    </aside>
  );
}

export function BottomNav() {
  const path = usePathname() || "/";
  const items = MAIN.filter(([h]) => ["/", "/explore", "/ai", "/messages", "/profile"].includes(h));
  return (
    <nav className="bottomnav" aria-label="Mobile">
      {items.map(([h, l, icon]) => (
        <Link key={h} href={h} className={path === h ? "active" : ""} aria-label={l}>
          <span>{icon}</span><small>{l}</small>
        </Link>
      ))}
    </nav>
  );
}
