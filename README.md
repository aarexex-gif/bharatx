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
- Funded by 50% of subscription + ad revenue pool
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
2. Add env vars: `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.
3. Deploy, then connect domain (e.g. bharatx.in) in Vercel → Settings → Domains.
4. Google OAuth redirect URI: `https://YOUR-DOMAIN/api/auth/callback/google`.

## Day 1 status
Landing, timeline (localStorage), live trending/news RSS APIs, pricing + earning calculator, BharatAI API (Gemini server-side, demo fallback), Google login UI placeholder, security headers.
