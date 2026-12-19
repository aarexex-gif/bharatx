"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, markSignedIn, upsertOwnProfile } from "@/lib/supabase";
import { isDemoEmail, loadDemoUser, tryDemoLogin } from "@/lib/demo";
import { Wordmark } from "@/components/Logo";
import { Marquee } from "@/components/Reveal";

// Turn auth errors into a clear, user-facing reason (no provider/internal
// wording). The old generic "Account could not be created" hid the real
// cause — usually email confirmation, an existing account, or rate limits.
function friendlyAuthError(message: string, mode: "signin" | "signup"): string {
 const m = message.toLowerCase();
 if (/already registered|already exists|user already/.test(m))
 return "This email already has an account. Use Sign in with email instead.";
 if (/email not confirmed|not confirmed|confirm your email/.test(m))
 return "Please confirm your email first — check your inbox for the confirmation link, then sign in.";
 if (/rate limit|too many|over_email_send_rate_limit/.test(m))
 return "Too many attempts right now. Please wait a few minutes and try again.";
 if (/signups not allowed|signup.*disabled|not allowed for this instance/.test(m))
 return "Email sign-up is currently unavailable. Please continue with Google.";
 if (/invalid.*email|email.*invalid|unable to validate email/.test(m))
 return "Please enter a valid email address.";
 if (/password/.test(m))
 return "Password does not meet the requirements. Use at least 8 characters with letters and numbers.";
 if (/invalid login credentials|invalid credentials/.test(m))
 return "Email or password is incorrect. Please check and try again.";
 return mode === "signup"
 ? "Account could not be created. Please check your email and password and try again."
 : "Sign-in didn't complete. Please check your email and password and try again.";
}

function GoogleMark() {
 return (
 <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
 <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
 <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
 <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
 <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
 </svg>
 );
}

function CheckIcon() {
 return (
 <svg className="login-check" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
 <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.16" />
 <path d="m8 12.5 2.6 2.6L16 9.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
 </svg>
 );
}

export default function Login() {
 const router = useRouter();
 const [msg, setMsg] = useState("");
 const [busy, setBusy] = useState(false);
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [emailBusy, setEmailBusy] = useState(false);

 useEffect(() => {
 if (new URLSearchParams(window.location.search).get("error"))
 setMsg("Sign-in didn't complete. Please tap Continue with Google and try again.");
 if (loadDemoUser()) { markSignedIn(); router.replace("/"); return; }
 if (!supabase) return;
 supabase.auth.getSession().then(({ data }) => {
 if (data.session) { markSignedIn(); router.replace("/"); }
 });
 }, [router]);

 async function google() {
 if (!supabase) {
 setMsg("Sign-in is temporarily unavailable. Please try again shortly.");
 return;
 }
 setBusy(true); setMsg("");
 const { error } = await supabase.auth.signInWithOAuth({
 provider: "google",
 options: { redirectTo: window.location.origin + "/auth/callback" },
 });
 if (error) { setBusy(false); setMsg("Sign-in didn't complete. Please try again."); }
 }

 async function emailSignIn(e: React.FormEvent) {
 e.preventDefault();
 setEmailBusy(true); setMsg("");
 // Reviewer demo account: verified server-side, no email confirmation
 // needed (the demo mailbox is not a real inbox). See lib/demo.ts.
 if (isDemoEmail(email) && await tryDemoLogin(email, password)) {
 markSignedIn();
 router.replace("/");
 return;
 }
 if (!supabase) {
 setEmailBusy(false);
 setMsg("Sign-in is temporarily unavailable. Please try again shortly.");
 return;
 }
 const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
 if (error) {
 setEmailBusy(false);
 setMsg(friendlyAuthError(error.message, "signin"));
 return;
 }
 await upsertOwnProfile();
 markSignedIn();
 router.replace("/");
 }

 async function emailSignUp() {
 if (!email.trim() || password.length < 8) {
 setMsg("Enter your email and a password of at least 8 characters to create an account.");
 return;
 }
 setEmailBusy(true); setMsg("");
 // The reviewer demo account already exists — "Create account" with the
 // demo credentials simply signs in to it instead of failing in Supabase
 // email confirmation.
 if (isDemoEmail(email)) {
 if (await tryDemoLogin(email, password)) {
 markSignedIn();
 router.replace("/");
 return;
 }
 setEmailBusy(false);
 setMsg("Email or password is incorrect. Please check and try again.");
 return;
 }
 if (!supabase) {
 setEmailBusy(false);
 setMsg("Sign-up is temporarily unavailable. Please try again shortly.");
 return;
 }
 const { data, error } = await supabase.auth.signUp({
 email: email.trim(),
 password,
 options: { emailRedirectTo: window.location.origin + "/auth/callback" },
 });
 setEmailBusy(false);
 if (error) { setMsg(friendlyAuthError(error.message, "signup")); return; }
 if (data.session) {
 await upsertOwnProfile();
 markSignedIn();
 router.replace("/");
 return;
 }
 // With email confirmation on, Supabase returns an obfuscated user with no
 // identities when the email is already registered.
 if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
 setMsg("This email already has an account. Use Sign in with email instead.");
 return;
 }
 setMsg("Account created. Please confirm your email — check your inbox for the confirmation link — then sign in.");
 }

 return (
 <main className="login-page">
 <div className="login-aurora" aria-hidden="true">
 <span className="aurora-blob aurora-saffron" />
 <span className="aurora-blob aurora-green" />
 <span className="aurora-blob aurora-blue" />
 <span className="login-grid" />
 </div>
 <section className="login-brand">
 <div className="login-brand-inner">
 <p className="login-eyebrow"><span className="login-live-dot" /> India's own social platform</p>
 <div className="login-wordmark"><Wordmark target="primary" lockup /></div>
 <p className="login-tagline blur-text"><span>India's</span> <span>own</span> <span>X.</span><br /><span>Premium</span> <span>features,</span> <em className="shiny-text">free for everyone.</em></p>
 <ul className="login-points">
 <li><CheckIcon /> Long posts, Articles &amp; Communities</li>
 <li><CheckIcon /> Live trending from across India</li>
 <li><CheckIcon /> Creators earn from 1M views</li>
 </ul>
 <div className="login-proof"><div><b>25,000</b><span>character posts</span></div><div><b>₹1,000</b><span>per 1M views, Free</span></div><div><b>₹0</b><span>to start</span></div></div>
 <Marquee items={["Long posts","Articles","Communities","Live trending","Creator earning","Verified badge","Spaces","Polls"]} />
 </div>
 </section>

 <section className="login-panel">
 <div className="login-card">
 <div className="login-logo-mobile"><Wordmark target="primary" lockup /></div>
 <h1 className="login-happening">Happening now</h1>
 <h2 className="login-join">Join today.</h2>

 <button className="google-btn" onClick={google} disabled={busy}>
 <GoogleMark />
 <span>{busy ? "Redirecting to Google…" : "Continue with Google"}</span>
 </button>

 <div className="login-divider" role="separator"><span>or sign in with email</span></div>

 <form className="login-form" onSubmit={emailSignIn}>
 <label className="login-field">
 <span>Email</span>
 <input type="email" autoComplete="email" required value={email}
 onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
 </label>
 <label className="login-field">
 <span>Password</span>
 <input type="password" autoComplete="current-password" required value={password}
 onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
 </label>
 <button className="create-btn" type="submit" disabled={emailBusy}>
 {emailBusy ? "Signing in…" : "Sign in with email"}
 </button>
 <button className="signin-btn" type="button" onClick={emailSignUp} disabled={emailBusy}>
 Create account with email
 </button>
 </form>
 <p className="login-terms">
 By signing up, you agree to our <Link href="/terms">Terms</Link> and{" "}
 <Link href="/privacy">Privacy Policy</Link>. BharatX never collects your
 Google password.
 </p>

 {msg && <p className="login-msg" role="alert">{msg}</p>}


 <p className="login-guest">
 Just looking? <Link href="/explore">Explore as guest →</Link>
 </p>

 <nav className="login-footer" aria-label="BharatX">
 <Link href="/explore">Explore</Link>
 <Link href="/news">News</Link>
 <Link href="/pricing">Premium</Link>
 <Link href="/terms">Terms</Link>
 <Link href="/privacy">Privacy</Link>
 <Link href="/help">Help</Link>
 </nav>
 <p className="login-copy">© 2026 BharatX · Made in India</p>
 </div>
 </section>
 </main>
 );
}
