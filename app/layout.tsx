import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { TopBar, SideBar, BottomNav } from "@/components/Nav";
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.vercel.app";
export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: "BharatX — India ka apna X", template: "%s · BharatX" },
  description: "Premium features free or cheaper than X. Creators earn from 1M views. BharatAI, live trending, Articles, Spaces.",
  keywords: ["BharatX", "India social media", "creator earning", "X alternative India"],
  openGraph: { title: "BharatX — India ka apna X", description: "Premium sabke liye FREE. Creators earn from 1M views.", type: "website", locale: "en_IN", siteName: "BharatX" },
  twitter: { card: "summary_large_image", title: "BharatX", description: "India ka apna X — Premium FREE" },
  robots: { index: true, follow: true },
};
// Apply saved theme before first paint (no flash).
const themeInit = `try{var t=localStorage.getItem('bharatx-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="bharat-black" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <TopBar />
        <div className="shell">
          <SideBar />
          <div className="content">{children}</div>
        </div>
        <footer>
          <p><b>BharatX</b> — India ka apna X. Independent platform, not affiliated with X Corp. 18+ for creator payouts. Earning estimates are not guarantees.</p>
          <p><Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/help">Help</Link></p>
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
