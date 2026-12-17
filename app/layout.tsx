import "./globals.css";
import type { Metadata } from "next";
import { TopBar, BottomNav, AppShell, SiteFooter } from "@/components/Nav";
import Splash from "@/components/Splash";
import { Inter } from "next/font/google";

// X uses its proprietary TwitterChirp. Inter is the closest legal free
// equivalent: clean, professional, similar proportions and weights.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--font-inter",
  display: "optional",
  preload: true,
});
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatx.vercel.app";
export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: "BharatX — India ka apna X", template: "%s · BharatX" },
  description: "Premium features free or cheaper than X. Creators earn from 1M views. BharatAI, live trending, Articles, Spaces.",
  keywords: ["BharatX", "India social media", "creator earning", "X alternative India"],
  openGraph: { title: "BharatX — India ka apna X", description: "India's own social platform. Long posts, Articles, BharatAI, live trending. Creators earn from 1M views.", type: "website", locale: "en_IN", siteName: "BharatX" },
  twitter: { card: "summary_large_image", title: "BharatX", description: "India ka apna X — creators earn from 1M views" },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icons/apple-touch-icon.png" },
};
// Apply saved theme before first paint (no flash).
const themeInit = `try{var v=['clean-light','bharat-black','dim-blue','saffron','emerald','royal-purple','rose','high-contrast'];var t=localStorage.getItem('bharatx-theme-v2');if(v.indexOf(t)>-1)document.documentElement.dataset.theme=t;}catch(e){}`;
// Splash once per session: hide before first paint if already seen / reduced motion.
const splashInit = `try{if(sessionStorage.getItem('bharatx-splash-seen')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('splash-skip');else document.documentElement.classList.add('splash-pending','splash-lock');}catch(e){document.documentElement.classList.add('splash-pending');}`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="clean-light" className={inter.variable} suppressHydrationWarning>
      <body>
        <link rel="preload" as="image" href="/icon.svg" type="image/svg+xml" />
        <script dangerouslySetInnerHTML={{ __html: themeInit + splashInit }} />
        <noscript><style>{`.splash{display:none!important}html.splash-pending body>*{opacity:1!important;visibility:visible!important}`}</style></noscript>
        <Splash />
        <TopBar />
        <AppShell>{children}</AppShell>
        <SiteFooter />
        <BottomNav />
      </body>
    </html>
  );
}
