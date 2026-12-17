import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { TopBar, SideBar, BottomNav } from "@/components/Nav";
import { Inter } from "next/font/google";

// X uses its proprietary TwitterChirp. Inter is the closest legal free
// equivalent: clean, professional, similar proportions and weights.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.vercel.app";
export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: "BharatX — India ka apna X", template: "%s · BharatX" },
  description: "Premium features free or cheaper than X. Creators earn from 1M views. BharatAI, live trending, Articles, Spaces.",
  keywords: ["BharatX", "India social media", "creator earning", "X alternative India"],
  openGraph: { title: "BharatX — India ka apna X", description: "India's own social platform. Long posts, Articles, BharatAI, live trending. Creators earn from 1M views.", type: "website", locale: "en_IN", siteName: "BharatX" },
  twitter: { card: "summary_large_image", title: "BharatX", description: "India ka apna X — creators earn from 1M views" },
  robots: { index: true, follow: true },
};
// Apply saved theme before first paint (no flash).
const themeInit = `try{var t=localStorage.getItem('bharatx-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="bharat-black" className={inter.variable} suppressHydrationWarning>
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
