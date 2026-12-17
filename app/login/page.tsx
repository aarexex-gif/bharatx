export default function Login(){return(<main className="wrap" style={{maxWidth:520}}><h1>Login to BharatX</h1>
<div className="card"><p><button className="btn" style={{width:"100%"}}>Continue with Google</button></p>
<p className="muted">Day 1 placeholder: real Google OAuth via NextAuth. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, NEXTAUTH_SECRET, NEXTAUTH_URL in Vercel env vars. No password is collected by BharatX.</p>
<p><button className="btn2" style={{width:"100%"}}>Continue as Guest</button></p>
<p className="muted">Setup: Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web) → redirect URI: https://YOUR-DOMAIN/api/auth/callback/google</p></div></main>);}
