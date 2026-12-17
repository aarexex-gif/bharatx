"use client";
import {useEffect,useRef,useState} from "react";
type Msg={role:"user"|"ai";text:string};
const MODES:[string,string][]=[["chat","💬 Chat"],["write","✍️ Post/Thread/Article"],["image","🎨 Image prompt"],["code","💻 Code"],["math","🧮 Maths"],["translate","🌐 Translate"],["news","📰 News explain"],["fact-check","✅ Fact-check"],["summarise","📝 Summarise"],["career","💼 Career/Resume"]];
const SUGGESTIONS=["SIP samjhao simple Hindi me","Ek viral X thread likho India startups par","Translate to Tamil: Good morning, how are you?","Python me palindrome code likho","25% of 8400 kitna hota hai step by step","Aaj ke trending news simple me samjhao","Mere liye ek cool profile bio likho","Image prompt: Bengaluru sunset, cinematic"];
export default function AI(){
 const [prompt,setPrompt]=useState("");const [mode,setMode]=useState("chat");
 const [msgs,setMsgs]=useState<Msg[]>([{role:"ai",text:"Namaste! Main BharatAI hu — ChatGPT/Grok jaisa, BharatX ke andar. Post, code, maths, translation, news, kuch bhi pucho."}]);
 const [busy,setBusy]=useState(false);const [listening,setListening]=useState(false);
 const endRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{try{const s=localStorage.getItem("bharatai-history");if(s){const p=JSON.parse(s);if(Array.isArray(p)&&p.length)setMsgs(p.slice(-40));}}catch{}},[]);
 useEffect(()=>{try{localStorage.setItem("bharatai-history",JSON.stringify(msgs.slice(-40)));}catch{}
  endRef.current?.scrollIntoView({behavior:"smooth"});},[msgs,busy]);
 async function ask(text?:string){
  const q=(text??prompt).trim();if(!q||busy)return;
  const history=msgs.slice(-12);
  setMsgs(m=>[...m,{role:"user",text:q}]);setPrompt("");setBusy(true);
  try{
   const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),55000);
   const r=await fetch("/api/ai",{method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({prompt:q,mode,history}),signal:ctrl.signal});
   clearTimeout(t);
   const d=await r.json().catch(()=>({}));
   setMsgs(m=>[...m,{role:"ai",text:d.reply||d.error||"BharatAI abhi reply nahi de paya. Dobara try karo."}]);
  }catch{setMsgs(m=>[...m,{role:"ai",text:"Connection slow hai. Dobara try karo."}]);}
  setBusy(false);
 }
 function voice(){
  const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!SR){setMsgs(m=>[...m,{role:"ai",text:"Voice input is browser me supported nahi hai. Chrome try karo."}]);return;}
  const rec=new SR();rec.lang="hi-IN";rec.interimResults=false;
  rec.onresult=(e:any)=>{const t=e.results?.[0]?.[0]?.transcript||"";if(t)ask(t);};
  rec.onend=()=>setListening(false);rec.onerror=()=>setListening(false);
  setListening(true);rec.start();
 }
 function clearChat(){setMsgs([{role:"ai",text:"Nayi chat shuru. Kuch bhi pucho!"}]);try{localStorage.removeItem("bharatai-history");}catch{}}
 return(<main className="wrap"><h1>BharatAI 🤖</h1>
 <p className="muted">ChatGPT/Grok jaisa AI, BharatX ke andar — chat, writer, code, maths, translation, news, fact-check.</p>
 <div className="card">
  <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
   <select value={mode} onChange={e=>setMode(e.target.value)} aria-label="Mode" style={{flex:"1 1 180px"}}>
    {MODES.map(([v,l])=><option key={v} value={v}>{l}</option>)}
   </select>
   <button className="btn" onClick={clearChat} type="button">New chat</button>
  </div>
  {msgs.length<=1&&<div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}>
   {SUGGESTIONS.map(s=><button key={s} type="button" onClick={()=>ask(s)}
    style={{padding:"8px 12px",borderRadius:999,border:"1px solid var(--border,#e5e7eb)",background:"var(--surface2,#f9fafb)",cursor:"pointer",fontSize:13}}>{s}</button>)}
  </div>}
  <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:14,maxHeight:"58vh",overflowY:"auto",paddingRight:2}}>
   {msgs.map((m,i)=>(<div key={i} style={{alignSelf:m.role==="user"?"flex-end":"flex-start",maxWidth:"90%",padding:"10px 14px",borderRadius:16,whiteSpace:"pre-wrap",wordBreak:"break-word",lineHeight:1.55,background:m.role==="user"?"var(--accent,#f97316)":"var(--surface2,#f3f4f6)",color:m.role==="user"?"#fff":"inherit"}}>{m.text}</div>))}
   {busy&&<div className="muted">BharatAI soch raha hai…</div>}
   <div ref={endRef}/>
  </div>
  <textarea rows={3} placeholder="Ask BharatAI anything… Enter = send, Shift+Enter = new line" value={prompt}
   onChange={e=>setPrompt(e.target.value)}
   onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask();}}}
   style={{marginTop:12}}/>
  <p style={{display:"flex",gap:8,flexWrap:"wrap"}}>
   <button className="btn" disabled={busy||!prompt.trim()} onClick={()=>ask()}>{busy?"Thinking…":"Send"}</button>
   <button className="btn" type="button" onClick={voice}>{listening?"🎙️ Sun raha hu…":"🎙️ Voice"}</button>
  </p>
 </div></main>);
}
