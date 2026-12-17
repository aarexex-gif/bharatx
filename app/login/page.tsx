"use client";
import { useEffect, useState } from "react";
import { supabase, supabaseConfigured, toAuthUserInfo, type AuthUserInfo } from "@/lib/supabase";

export default function Login() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<AuthUserInfo | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(toAuthUserInfo(data.session?.user ?? null)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(toAuthUserInfo(session?.user ?? null)));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function google() {
    if (!supabase) {
      setMsg("Demo mode: Supabase env not set yet. Owner: set NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel and enable the Google provider in Supabase Auth. Continuing as guest for now.");
      return;
    }
    setBusy(true); setMsg("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" },
    });
    if (error) { setBusy(false); setMsg(error.message); }
    // On success the browser redirects to Google, then /auth/callback.
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setUser(null);
  }

  return (
    <main className="wrap" style={{ maxWidth: 520 }}>
      <h1>Login to BharatX</h1>
      <div className="card">
        {user ? (
          <>
            <p>Signed in as <b>{user.name}</b>{user.email ? <span className="muted"> · {user.email}</span> : null}</p>
            <p><a className="btn" style={{ display: "block", textAlign: "center" }} href="/profile">Go to my profile</a></p>
            <p><button className="btn2" style={{ width: "100%" }} onClick={signOut}>Sign out</button></p>
          </>
        ) : (
          <>
            <p><button className="btn" style={{ width: "100%" }} onClick={google} disabled={busy}>
              {busy ? "Redirecting to Google…" : "Continue with Google"}</button></p>
            {msg && <p className="muted">{msg}</p>}
            <p><a className="btn2" style={{ display: "block", textAlign: "center" }} href="/profile">Continue as Guest / Demo</a></p>
          </>
        )}
        <p className="muted">BharatX never collects your Google password. Sign-in happens on Google via Supabase Auth{supabaseConfigured ? "" : " (demo mode until Supabase env is set)"}.</p>
      </div>
    </main>
  );
}
