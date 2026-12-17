"use client";
import {useState} from "react";
export default function AI(){
 const [prompt,setPrompt]=useState("");const [mode,setMode]=useState("chat");const [reply,setReply]=useState("");const [busy,setBusy]=useState(false);
 async function ask(){setBusy(true);try{const r=await fetch("/api/ai",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({prompt,mode})});const d=await r.json();setReply(d.reply||d.error||"No reply");}catch{setReply("AI unavailable");}setBusy(false);}
 return(<main className="wrap"><h1>BharatAI 🤖</h1><p className="muted">Summarise, explain, write, translate, fact-check, news brief. Live with server GEMINI_API_KEY, demo without.</p>
 <div className="card"><select value={mode} onChange={e=>setMode(e.target.value)}><option value="chat">Chat</option><option value="summarise">Summarise timeline</option><option value="write">Write post/article</option><option value="translate">Translate</option><option value="fact-check">Fact-check</option><option value="news">News brief</option></select>
 <textarea rows={5} placeholder="Ask BharatAI… e.g. SIP samjhao simple Hindi me" value={prompt} onChange={e=>setPrompt(e.target.value)} style={{marginTop:10}}/>
 <p><button className="btn" disabled={busy} onClick={ask}>{busy?"Thinking…":"Ask BharatAI"}</button></p>
 {reply&&<div className="card" style={{whiteSpace:"pre-wrap"}}>{reply}</div>}</div></main>);}
