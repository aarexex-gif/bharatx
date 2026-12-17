import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.example.com";
export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default:"BharatX — India ka apna X", template:"%s · BharatX" },
  description:"Premium features free or cheaper than X. Creators earn from 1M views. BharatAI, live trending, Articles, Spaces.",
  keywords:["BharatX","India social media","creator earning","X alternative India"],
  openGraph:{title:"BharatX — India ka apna X",description:"Premium sabke liye FREE. Creators earn from 1M views.",type:"website",locale:"en_IN",siteName:"BharatX"},
  twitter:{card:"summary_large_image",title:"BharatX",description:"India ka apna X — Premium FREE"},
  robots:{index:true,follow:true},
};
const NAV:[string,string][]=[["/","Home"],["/explore","Explore"],["/news","News Live"],["/articles","Articles"],["/communities","Communities"],["/spaces","Spaces"],["/messages","Messages"],["/notifications","Notifications"],["/studio","Creator Studio"],["/analytics","Analytics"],["/ai","BharatAI"],["/pricing","Pricing & Earn"],["/profile","Profile"]];
export default function RootLayout({children}:{children:React.ReactNode}){
return(<html lang="en"><body>
<header className="nav"><div className="navin"><Link className="logo" href="/">Bharat<span>X</span> 🇮🇳</Link>
<nav className="links">{NAV.map(([h,l])=>(<Link key={h} href={h}>{l}</Link>))}</nav>
<Link className="btn" href="/login">Join Free</Link></div></header>
{children}
<footer><p>BharatX — Independent platform, not affiliated with X Corp. 18+ for creator payouts. Earning estimates are not guarantees.</p>
<p><Link href="/help">Help</Link> · <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/settings">Settings & Security</Link> · <Link href="/bookmarks">Bookmarks</Link> · <Link href="/lists">Lists</Link> · <Link href="/calls">Calls</Link></p></footer>
<nav className="bottomnav"><Link href="/">🏠</Link><Link href="/explore">🔍</Link><Link href="/spaces">🎙️</Link><Link href="/messages">✉️</Link><Link href="/notifications">🔔</Link><Link href="/profile">👤</Link></nav>
</body></html>);}
