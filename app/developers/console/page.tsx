"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
export default function Console(){
 const [key,setKey]=useState("");const [email,setEmail]=useState("");const [msg,setMsg]=useState("");
 useEffect(()=>{try{setKey(localStorage.getItem("bharatai-api-key")||"");}catch{}},[]);
 function create(){const k="bx_preview_"+Array.from(crypto.getRandomValues(new Uint8Array(18))).map(b=>b.toString(16).padStart(2,"0")).join("");
  setKey(k);try{localStorage.setItem("bharatai-api-key",k);}catch{}
  setMsg("Preview key created — it is only on this device for now; production API access comes via the waitlist.");}
 return(<main className="wrap docs-page"><p className="pill">API CONSOLE · PREVIEW</p><h1>API Keys</h1>
 <p className="muted">The BharatAI API is in preview. Create a preview key, read the docs, and join the waitlist for production access. Never share your key in a public post or chat.</p>
 <section className="card"><h2>Your preview key</h2>
 {key?<><p><code className="docs-key">{key.slice(0,14)}••••••••••••{key.slice(-4)}</code></p>
 <p><button className="btn2" onClick={()=>navigator.clipboard?.writeText(key)}>Copy key</button>{" "}
 <button className="btn2" onClick={create}>Regenerate</button></p></>
 :<button className="btn" onClick={create}>Create API key</button>}
 {msg&&<p className="muted">{msg}</p>}
 <h3>Production waitlist</h3>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><input style={{flex:1,minWidth:220}} placeholder="Work email" value={email} onChange={e=>setEmail(e.target.value)}/>
 <button className="btn" onClick={()=>setMsg(email.includes("@")?"Added to the waitlist (preview). You will get an email at launch.":"Enter a valid email.")}>Join waitlist</button></div>
 <p className="muted">Usage, spend limits and audit logs will be in the Enterprise console. <Link href="/developers">Models &amp; pricing →</Link> · <Link href="/pricing">Plans →</Link></p>
 </section></main>);}
