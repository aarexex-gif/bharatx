# BharatX 🇮🇳
**India ka apna X — Premium sabke liye FREE.**

BharatX is an India-first microblogging platform where every Premium-style feature is free or cheaper than X, and creators unlock earning at plan-based creator scale.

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
| Premium | ₹299/month + 18% GST = ₹352.82 total | ₹427–650/month |
| Premium+ | ₹899/month + 18% GST = ₹1,060.82 total | ₹2,570–3,470/month |

## Creator earning
- **Free:** unlock at **5M valid views / 30 days + 5,000 verified followers + 150 page subscribers**, then ₹1,000 per 1M valid views
- **Plus ₹149/month + 18% GST (₹175.82 total):** unlock at **5M valid views + 5,000 verified followers + 150 page subscribers**, then ₹1,500 per 1M
- **Premium ₹299/month + 18% GST (₹352.82 total; yearly ₹2,999 + GST = ₹3,538.82):** unlock at **2M valid views + 2,500 verified followers + 75 page subscribers**, then ₹2,000 per 1M
- **Premium+ ₹899/month + 18% GST (₹1,060.82 total; yearly ₹8,999 + GST = ₹10,618.82):** unlock at **1M valid views + 1,000 verified followers + 25 page subscribers**, then ₹3,000 per 1M
- **Ultra ₹2,499/month + 18% GST (₹2,948.82 total):** unlock at **1M valid views + 1,000 verified followers + 25 page subscribers**, then ₹4,000 per 1M
- Reach: **Premium 2× reach boost** + priority replies + trending eligibility; **Premium+ 4× reach boost** + trending priority + profile spotlight (boost never guarantees views/followers)
- View payouts: only ad-validated views (logged-in, real, unique, original content, rolling 30 days; logged-out/bot/repeat/bought/copied excluded); first payout reviewed before release; total creator view payouts capped at 40% of the previous month's real platform revenue, shared pro-rata if claims exceed the pool, with the calculation shown in each payout statement
- Creator subscriptions: **90% to creator**; UPI tips: **100% to creator in year one**
- Fair user math at unlock: Free 5M views = ₹5,000 gross − ₹0 = ₹5,000 net; Plus 5M = ₹7,500 − ₹175.82 (incl. GST) = ₹7,324.18 net; Premium 2M = ₹4,000 − ₹352.82 = ₹3,647.18 net; Premium+ 1M = ₹3,000 − ₹1,060.82 = ₹1,939.18 net; Ultra 1M = ₹4,000 − ₹2,948.82 = ₹1,051.18 net (before payment fees/taxes at payout)
- View earning is ₹0 until every plan requirement is complete; calculator and Creator Studio show progress + missing requirements
- Original content and valid views only; fake/bot views, copied content and fraud = no payout
- Payout from ₹500 via UPI/bank. Estimates, not guarantees. Users see only their own spend/earning; owner/platform earnings are not shown.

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
