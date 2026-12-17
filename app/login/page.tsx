"use client";
import {signIn} from "next-auth/react";
import {useState} from "react";
export default function Login(){
  const [msg,setMsg]=useState("");
  async function google(){
    // If Google env not configured, NextAuth has no provider; show demo guidance.
    const r=await fetch("/api/health").then(x=>x.json()).catch(()=>null);
    if(r && r.googleLogin!=="configured"){setMsg("Demo mode: Google OAuth env not set yet. Owner: set GOOGLE_CLIENT_ID/SECRET + NEXTAUTH_SECRET/URL in Vercel, redirect URI https://YOUR-DOMAIN/api/auth/callback/google. Continuing as guest for now.");return;}
    signIn("google",{callbackUrl:"/profile"});
  }
  return(<main className="wrap" style={{maxWidth:520}}><h1>Login to BharatX</h1>
  <div className="card"><p><button className="btn" style={{width:"100%"}} onClick={google}>Continue with Google</button></p>
  {msg&&<p className="muted">{msg}</p>}
  <p><a className="btn2" style={{display:"block",textAlign:"center"}} href="/profile">Continue as Guest / Demo</a></p>
  <p className="muted">BharatX never collects your Google password. Sign-in happens on Google.</p></div></main>);
}
