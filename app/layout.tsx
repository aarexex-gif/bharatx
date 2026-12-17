import "./globals.css";
import type { Metadata } from "next";
import { TopBar, BottomNav, AppShell, SiteFooter } from "@/components/Nav";
import Splash from "@/components/Splash";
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
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#050510" };
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.vercel.app";
export const metadata: Metadata = {
 metadataBase: new URL(base),
 title: { default: "BharatX — India's own X", template: "%s · BharatX" },
 description: "Premium features free or cheaper than X. Creators earn from 1M views. BharatAI, live trending, Articles, Spaces.",
 keywords: ["BharatX", "India social media", "creator earning", "X alternative India"],
 openGraph: { title: "BharatX — India's own X", description: "India's own social platform. Long posts, Articles, BharatAI, live trending. Creators earn from 1M views.", type: "website", locale: "en_IN", siteName: "BharatX" },
 twitter: { card: "summary_large_image", title: "BharatX", description: "India's own X — creators earn from 1M views" },
 robots: { index: true, follow: true },
 icons: { icon: "/icons/icon-192.png", shortcut: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};
// Apply saved theme before first paint (no flash).
const themeInit = `try{var v=['jatayu','clean-light','bharat-black','dim-blue','saffron','emerald','royal-purple','rose','high-contrast'];var t=localStorage.getItem('bharatx-theme-v3');if(v.indexOf(t)>-1)document.documentElement.dataset.theme=t;}catch(e){}`;
// Jatayu intro overlay plays on every start (components/Splash.tsx).
export default function RootLayout({ children }: { children: React.ReactNode }) {
 return (
 <html lang="en" data-theme="jatayu" className={inter.variable} suppressHydrationWarning>
 <body>
 <script dangerouslySetInnerHTML={{ __html: themeInit }} />
 <noscript><style>{`#intro-overlay{display:none!important}`}</style></noscript>
 <Splash />
 <TopBar />
 <AppShell>{children}</AppShell>
 <SiteFooter />
 <BottomNav />
 </body>
 </html>
 );
}
