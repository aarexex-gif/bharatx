import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

// Refresh the Supabase session (SSR cookies) on every request and keep
// login-first: guests hitting "/" go to the clean login page.
const hits = new Map<string, { n: number; reset: number }>();

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  let res = NextResponse.next({ request: req });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let signedIn = Boolean(req.cookies.get("bharatx_session_hint"));
  if (url && anonKey && !signedIn) {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() { return req.cookies.getAll(); },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options));
        },
      },
    });
    // getUser validates + refreshes the token, writing fresh cookies to res.
    const { data: { user } } = await supabase.auth.getUser();
    signedIn = Boolean(user);
    if (user && !req.cookies.get("bharatx_session_hint")) {
      res.cookies.set("bharatx_session_hint", "1", {
        path: "/", maxAge: 30 * 24 * 3600, sameSite: "lax",
        secure: req.nextUrl.protocol === "https:",
      });
    }
  }

  if ((path === "/" || path === "/next.html") && !signedIn) {
    const redirect = NextResponse.redirect(new URL("/login", req.url));
    res.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }
  if (!path.startsWith("/api/")) return res;
  // Simple in-memory rate limit for API routes (per instance).
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  const cur = hits.get(ip);
  if (!cur || now > cur.reset) {
    hits.set(ip, { n: 1, reset: now + 60000 });
    return res;
  }
  cur.n++;
  if (cur.n > 120)
    return NextResponse.json({ ok: false, error: "Rate limit. Try again in a minute." }, { status: 429 });
  return res;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
