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
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#000000" };
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.vercel.app";
export const metadata: Metadata = {
 metadataBase: new URL(base),
 title: { default: "BharatX — India's own X", template: "%s · BharatX" },
 description: "Premium features free or cheaper than X. Creators earn from 1M views. Live trending, Articles, Spaces.",
 keywords: ["BharatX", "India social media", "creator earning", "X alternative India"],
 openGraph: { title: "BharatX — India's own X", description: "India's own social platform. Long posts, Articles, live trending. Creators earn from 1M views.", type: "website", locale: "en_IN", siteName: "BharatX" },
 twitter: { card: "summary_large_image", title: "BharatX", description: "India's own X — creators earn from 1M views" },
 robots: { index: true, follow: true },
 icons: { icon: "/icons/favicon.png?v=4", shortcut: "/icons/favicon.png?v=4", apple: "/icons/apple-touch-icon.png?v=4" },
};
// Black only (owner direction 20 Dec): no theme picker, no saved-theme
// switching. Clear any old saved theme so returning users land on black.
const themeInit = `try{localStorage.removeItem('bharatx-theme-v6');document.documentElement.dataset.theme='bharat-black';document.documentElement.style.colorScheme='dark';}catch(e){}`;
// Code entry animation: transparent Jatayu layers, bird flies forward (components/Splash.tsx).
export default function RootLayout({ children }: { children: React.ReactNode }) {
 return (
 <html lang="en" data-theme="bharat-black" className={inter.variable} suppressHydrationWarning>
 <body>
 <script dangerouslySetInnerHTML={{ __html: themeInit }} />
 <Splash />
 <TopBar />
 <AppShell>{children}</AppShell>
 <SiteFooter />
 <BottomNav />
 </body>
 </html>
 );
}
