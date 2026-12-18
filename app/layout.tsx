import "./globals.css";
import type { Metadata } from "next";
import { TopBar, BottomNav, AppShell, SiteFooter } from "@/components/Nav";
import Splash from "@/components/Splash";
import CursorGlass from "@/components/CursorGlass";
import { Inter } from "next/font/google";

// X uses its proprietary TwitterChirp. Inter is the closest legal free
// equivalent: clean, professional, similar proportions and weights.
const inter = Inter({
 subsets: ["latin"],
 weight: ["400", "500", "600", "700", "800", "900"],
 variable: "--font-inter",
 display: "optional",
 preload: true,
});
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.vercel.app";
export const metadata: Metadata = {
 metadataBase: new URL(base),
 title: { default: "BharatX — India's own X", template: "%s · BharatX" },
 description: "Premium features free or cheaper than X. Creators earn from 1M views. Live trending, Articles, Spaces.",
 keywords: ["BharatX", "India social media", "creator earning", "X alternative India"],
 openGraph: { title: "BharatX — India's own X", description: "India's own social platform. Long posts, Articles, live trending. Creators earn from 1M views.", type: "website", locale: "en_IN", siteName: "BharatX" },
 twitter: { card: "summary_large_image", title: "BharatX", description: "India's own X — creators earn from 1M views" },
 robots: { index: true, follow: true },
 icons: { icon: "/icons/favicon.png?v=1", shortcut: "/icons/favicon.png?v=1", apple: "/icons/apple-touch-icon.png?v=2" },
};
// Apply saved theme before first paint (no flash).
const themeInit = `try{var v=['glass','clean-light','bharat-black','dim-blue','saffron','emerald','royal-purple','rose','high-contrast'];var t=localStorage.getItem('bharatx-theme-v5');if(v.indexOf(t)>-1)document.documentElement.dataset.theme=t;}catch(e){}`;
// Code entry animation: transparent Jatayu layers, bird flies forward (components/Splash.tsx).
export default function RootLayout({ children }: { children: React.ReactNode }) {
 return (
 <html lang="en" data-theme="glass" className={inter.variable} suppressHydrationWarning>
 <body>
 <script dangerouslySetInnerHTML={{ __html: themeInit }} />
 <CursorGlass />
 <Splash />
 <TopBar />
 <AppShell>{children}</AppShell>
 <SiteFooter />
 <BottomNav />
 </body>
 </html>
 );
}
