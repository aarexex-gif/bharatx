import { NextRequest, NextResponse } from "next/server";
// Login-first: guests hitting "/" go straight to the clean login page.
// The hint cookie is set client-side after a real Supabase session exists;
// the home page also re-checks the session and bounces guests, so a stale
// cookie never grants access to anything.
const hits = new Map<string, { n: number; reset: number }>();

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (path === "/") {
    if (!req.cookies.get("bharatx_session_hint")) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }
  if (!path.startsWith("/api/")) return NextResponse.next();
  // Simple in-memory rate limit for API routes (per instance).
  // Production: Upstash/Redis + WAF.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  const cur = hits.get(ip);
  if (!cur || now > cur.reset) {
    hits.set(ip, { n: 1, reset: now + 60000 });
    return NextResponse.next();
  }
  cur.n++;
  if (cur.n > 120)
    return NextResponse.json({ ok: false, error: "Rate limit. Try again in a minute." }, { status: 429 });
  return NextResponse.next();
}
export const config = { matcher: ["/", "/api/:path*"] };
