// Reviewer demo account (for payment-gateway / partner verification).
// The demo identity is NOT a Supabase auth user: the demo mailbox is not a
// real inbox, so Supabase "Confirm email" can never be completed for it and
// signUp fails / sign-in is rejected as unconfirmed. Instead the password is
// verified server-side (app/api/demo-login) and a short-lived demo session
// cookie is set. The demo session grants no database access — RLS still
// requires a real Supabase session for every write.
import type { AuthUserInfo } from "@/lib/supabase";

export const DEMO_EMAIL = "reviewer@bharatx.app";
export const DEMO_USER_COOKIE = "bharatx_demo_user";

export const DEMO_USER: AuthUserInfo = {
  id: "demo-reviewer",
  name: "BharatX Reviewer",
  email: DEMO_EMAIL,
  avatar: null,
  handle: "@bharatx_reviewer",
};

export function isDemoEmail(email: string): boolean {
  return email.trim().toLowerCase() === DEMO_EMAIL;
}

export function isDemoUser(user: AuthUserInfo | null | undefined): boolean {
  return user?.id === DEMO_USER.id;
}

/** Demo user from the readable session cookie, or null. Browser only. */
export function loadDemoUser(): AuthUserInfo | null {
  try {
    const match = document.cookie
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(DEMO_USER_COOKIE + "="));
    if (!match) return null;
    const value = decodeURIComponent(match.slice(DEMO_USER_COOKIE.length + 1));
    return value === DEMO_EMAIL ? DEMO_USER : null;
  } catch {
    return null;
  }
}

export function clearDemoCookies() {
  try {
    document.cookie = `${DEMO_USER_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {}
}

/**
 * Verify the demo credentials with the server (which sets the session
 * cookies). Returns true only when the demo login succeeded.
 */
export async function tryDemoLogin(email: string, password: string): Promise<boolean> {
  if (!isDemoEmail(email)) return false;
  try {
    const res = await fetch("/api/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: DEMO_EMAIL, password }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
