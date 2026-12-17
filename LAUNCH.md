# BharatX Launch Plan — Live on Internet

## What exists now
- BharatX app (Muse hosted, fullstack): timeline, Articles, BharatAI, Live News, trending, analytics, Google-login UI (simulated), Spaces/Calls/Lists/Creator Studio.
- Gemini API connected in Muse (tested live). GitHub connected: aarexex-gif.

## To go truly public (real users)
1. Codebase: Next.js (web + PWA) or React Native/Expo for Play Store/App Store later.
2. Repo: github.com/aarexex-gif/bharatx (create + push).
3. Hosting: Vercel/Cloudflare Pages (free tier start), domain e.g. bharatx.in / bharatx.app (buy, ~₹800-1,500/yr).
4. Auth: Google OAuth client ID (Google Cloud Console) + email OTP.
5. Database: Supabase/Postgres free tier; storage for media.
6. AI: Gemini API key server-side env var only, rate limits.
7. News/trending: Google News RSS + licensed news APIs at scale; cache 5 min.
8. Legal India: Privacy Policy, Terms, IT Rules grievance officer, content moderation, 18+ gambling ads policy, data protection (DPDP Act).
9. Monetisation: UPI tips (Razorpay), creator subscriptions, ads later.
10. Launch: waitlist -> 100 beta users -> Product Hunt / X / LinkedIn announcement.

## Honest limits
- Muse-hosted app has no public link; public launch needs deployment above.
- Calls/Spaces real audio needs WebRTC (LiveKit/Twilio) at launch.
- X Premium features inside X cannot be unlocked; BharatX is independent platform.
