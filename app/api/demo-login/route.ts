import { createHash, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";

// Reviewer demo login.
//
// Why this exists: the demo mailbox (reviewer@bharatx.app) is not a real
// inbox, so a Supabase email/password account for it can never complete
// "Confirm email" — signUp either fails outright (confirmation mail cannot
// be delivered / email rate limit) or creates an unconfirmed user that
// sign-in then rejects. Payment reviewers still need a working login, so
// the demo password is verified here, server-side, and a demo session
// cookie is issued instead. This grants no database access: every Supabase
// write still requires a real auth session under RLS.
//
// Password rotation: set REVIEWER_DEMO_PASSWORD in Vercel env vars to
// override the built-in demo password (stored only as a SHA-256 hash).
const DEMO_EMAIL = "reviewer@bharatx.app";
const DEMO_PASSWORD_SHA256 =
  "89adfaf490929399d5d664ac8071d9c03d2ab22f974c8b3f59298aaf828f3cba";
const SESSION_MAX_AGE = 7 * 24 * 3600; // 7 days

function passwordMatches(password: string): boolean {
  const override = process.env.REVIEWER_DEMO_PASSWORD;
  const expected = override
    ? createHash("sha256").update(override).digest()
    : Buffer.from(DEMO_PASSWORD_SHA256, "hex");
  const actual = createHash("sha256").update(password).digest();
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function POST(req: NextRequest) {
  let email = "";
  let password = "";
  try {
    const body = await req.json();
    email = String(body?.email || "").trim().toLowerCase();
    password = String(body?.password || "");
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (email !== DEMO_EMAIL || !password || !passwordMatches(password)) {
    return NextResponse.json(
      { ok: false, error: "Email or password is incorrect." },
      { status: 401 }
    );
  }
  const secure = req.nextUrl.protocol === "https:";
  const res = NextResponse.json({ ok: true, demo: true });
  // Readable identity cookie so the UI can show the reviewer profile.
  res.cookies.set("bharatx_demo_user", DEMO_EMAIL, {
    path: "/", maxAge: SESSION_MAX_AGE, sameSite: "lax", secure,
  });
  // Login-first hint read by middleware (same cookie real logins set).
  res.cookies.set("bharatx_session_hint", "1", {
    path: "/", maxAge: SESSION_MAX_AGE, sameSite: "lax", secure,
  });
  return res;
}

// Sign out of the demo session.
export async function DELETE(req: NextRequest) {
  const secure = req.nextUrl.protocol === "https:";
  const res = NextResponse.json({ ok: true });
  for (const name of ["bharatx_demo_user", "bharatx_session_hint"]) {
    res.cookies.set(name, "", { path: "/", maxAge: 0, sameSite: "lax", secure });
  }
  return res;
}
