"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
export default function Console(){
 const [key,setKey]=useState("");const [email,setEmail]=useState("");const [msg,setMsg]=useState("");
 useEffect(()=>{try{setKey(localStorage.getItem("bharatai-api-key")||"");}catch{}},[]);
 function create(){const k="bx_preview_"+Array.from(crypto.getRandomValues(new Uint8Array(18))).map(b=>b.toString(16).padStart(2,"0")).join("");
  setKey(k);try{localStorage.setItem("bharatai-api-key",k);}catch{}
  setMsg("Preview key ban gaya — ye abhi sirf is device par hai, production API access waitlist se milega.");}
 return(<main className="wrap docs-page"><p className="pill">API CONSOLE · PREVIEW</p><h1>API Keys</h1>
 <p className="muted">BharatAI API abhi preview me hai. Preview key banao, docs padho, aur production access ke liye waitlist join karo. Key kabhi public post/chat me share mat karo.</p>
 <section className="card"><h2>Your preview key</h2>
 {key?<><p><code className="docs-key">{key.slice(0,14)}••••••••••••{key.slice(-4)}</code></p>
 <p><button className="btn2" onClick={()=>navigator.clipboard?.writeText(key)}>Copy key</button>{" "}
 <button className="btn2" onClick={create}>Regenerate</button></p></>
 :<button className="btn" onClick={create}>Create API key</button>}
 {msg&&<p className="muted">{msg}</p>}
 <h3>Production waitlist</h3>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><input style={{flex:1,minWidth:220}} placeholder="Work email" value={email} onChange={e=>setEmail(e.target.value)}/>
 <button className="btn" onClick={()=>setMsg(email.includes("@")?"Waitlist me add ho gaye (preview). Launch par email milega.":"Sahi email dalo.")}>Join waitlist</button></div>
 <p className="muted">Usage, spend limits aur audit logs Enterprise console me aayenge. <Link href="/developers">Models &amp; pricing →</Link> · <Link href="/pricing">Plans →</Link></p>
 </section></main>);}
