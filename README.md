# BharatX 🇮🇳
**India ka apna X — Premium sabke liye FREE.**

BharatX is an India-first microblogging platform where every Premium-style feature is free or cheaper than X, and creators earn from 1M views.

## Features
- Long posts (25,000 chars), Articles, edit anytime, pin, polls, quote posts
- Verified badge, bookmark folders, Lists, Communities, Spaces, Calls
- BharatAI assistant (Gemini-powered): summarise, explain, write, translate, fact-check
- Live News 24/7 + live trending from internet sources
- Analytics, Creator Studio, Hindi/English + 8 Indian languages
- End-to-end encrypted DMs (launch), 2FA, privacy dashboard

## Pricing (cheaper than X)
| Plan | BharatX | X (India, approx) |
|---|---|---|
| Free | ₹0 | ₹0 |
| Premium | ₹199/month | ₹427–650/month |
| Premium+ | ₹599/month | ₹2,570–3,470/month |

## Creator earning
- Eligible from **1M views / 30 days** + 500 followers
- ₹4,000 per 1M views (Free), ₹6,000 (Premium), ₹8,000 (Premium+)
- Fair user math: at 1M views, Free ₹4,000 gross − ₹0 = ₹4,000 net; Premium ₹6,000 − ₹199 = ₹5,801 net; Premium+ ₹8,000 − ₹599 = ₹7,401 net (before payment fees/taxes at payout)
- Eligibility 1M views/30 days + 500 followers; below 1M view-earning is ₹0
- UPI tips, creator subscriptions, paid Spaces, brand deals
- Payout from ₹500 via UPI/bank. Estimates, not guarantees.

## Tech / Launch
Next.js + Postgres (Supabase) + Google OAuth + Gemini API + Razorpay + Vercel/Cloudflare.
See LAUNCH.md and SECURITY.md.

Independent platform, not affiliated with X Corp.

## Run locally
```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY etc.
npm run dev                  # http://localhost:3000
npm run build
```

## Deploy on Vercel
1. Import github.com/aarexex-gif/bharatx in Vercel (Next.js auto-detected).
2. Add env vars: `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Deploy, then connect domain (e.g. bharatx.in) in Vercel → Settings → Domains.
4. Google login (Supabase Auth): enable Google provider in Supabase → Authentication → Providers with a Google Cloud OAuth client; Google authorized redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`, and add `https://YOUR-DOMAIN/auth/callback` to Supabase Auth redirect URLs.

## Day 1 status
Landing, timeline (localStorage), live trending/news RSS APIs, pricing + earning calculator, BharatAI API (Gemini server-side, demo fallback), Google login UI placeholder, security headers.

## Full product routes
`/` timeline (login-first: guests redirect to `/login`) · `/explore` trending live · `/news` · `/articles` · `/profile` @wtfaarex 674/717 ·
`/bookmarks` folders · `/lists` · `/communities` · `/spaces` · `/calls` · `/studio` ·
`/analytics` charts+CSV · `/pricing` earning calculator + Razorpay order API · `/ai` BharatAI ·
`/messages` E2EE UI · `/notifications` · `/settings` privacy/security centre · `/help` `/terms` `/privacy` ·
`/login` Google via Supabase Auth (demo mode if Supabase env missing) · `/auth/callback` OAuth return · `/api/health` · PWA manifest · sitemap/robots · rate-limit middleware.

## Run / deploy
```bash
npm install
cp .env.example .env.local   # fill values, never commit secrets
npm run build && npm start
```
Vercel: import `aarexex-gif/bharatx`, add env vars from `.env.example`, deploy, connect domain.
Google login: Supabase Auth provider; site redirect `https://YOUR-DOMAIN/auth/callback` (allow-list it in Supabase Auth URL settings).
Database: run `supabase/schema.sql` in Supabase, set DATABASE_URL/Supabase env.
Payments: Razorpay test keys first (`RAZORPAY_KEY_ID/SECRET`), then KYC for live.
