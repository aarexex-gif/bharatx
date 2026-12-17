"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSelect } from "@/components/ThemePicker";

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
  const path = usePathname() || "/";
  const title = TITLES[path] || "BharatX";
  return (
    <header className="topbar">
      <Link className="logo" href="/">Bharat<span>X</span> <span className="flag">🇮🇳</span></Link>
      <div className="crumb" aria-label="breadcrumb">
        <Link href="/">Home</Link>
        {path !== "/" && <><span className="sep">/</span><span className="crumb-now">{title}</span></>}
      </div>
      <span className="top-actions"><ThemeSelect/><Link className="btn btn-sm" href="/login">Join Free</Link></span>
    </header>
  );
}

export function SideBar() {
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
      <Link href="/login" className="btn side-join">Join Free</Link>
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
