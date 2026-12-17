"use client";
import {useEffect,useState} from "react";
import {analytics,communities,demoUsers,notifications,spaces} from "@/lib/data";

export function Bars({data,labels,color="#ff9933"}:{data:number[];labels:string[];color?:string}){
  const max=Math.max(...data);
  return(<div><div className="bars">{data.map((v,i)=>(<div key={i} className="barwrap"><div className="bar" style={{height:`${Math.round(v/max*140)}px`,background:color}} title={`${labels[i]}: ${v}K`}/><span className="muted">{labels[i]}</span></div>))}</div></div>);
}
export function AnalyticsWidget(){
  const [range,setRange]=useState("7d");
  return(<div><div>{["today","7d","28d"].map(r=>(<button key={r} className="pill" onClick={()=>setRange(r)} style={range===r?{background:"#ff9933",color:"#000",fontWeight:800}:{}}>{r}</button>))}</div>
  <div className="statgrid">
    <div className="card"><span className="muted">Views ({range})</span><div className="price">{analytics.totalViews}</div></div>
    <div className="card"><span className="muted">Engagement</span><div className="price">{analytics.engagement}</div></div>
    <div className="card"><span className="muted">New followers</span><div className="price">{analytics.newFollowers}</div></div>
    <div className="card"><span className="muted">Est. earning</span><div className="price">{analytics.estEarning}</div></div>
  </div>
  <h3>Views (thousands)</h3><Bars data={analytics.views} labels={analytics.labels}/>
  <h3>Likes</h3><Bars data={analytics.likes} labels={analytics.labels} color="#1d9bf0"/>
  <p className="muted">Demo analytics until database is connected. Earning estimate only, not a guarantee.</p>
  <button className="btn2" onClick={()=>{const csv="day,views_k,likes\n"+analytics.labels.map((l,i)=>`${l},${analytics.views[i]},${analytics.likes[i]}`).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="bharatx-analytics.csv";a.click();}}>Export CSV</button></div>);
}
type Article={id:string;title:string;body:string;createdAt:string};
export function ArticlesWidget(){
  const [items,setItems]=useState<Article[]>([{id:"seed",title:"How to fix your money in 30 days",body:"Most people do not have an income problem first. They have a leak problem. See every rupee, stop leaks, clear debt in order, guard with a buffer, grow income with skills.",createdAt:"Demo article"}]);
  const [title,setTitle]=useState("");const [body,setBody]=useState("");const [open,setOpen]=useState<string|null>(null);
  useEffect(()=>{try{const s=localStorage.getItem("bharatx-articles");if(s)setItems(JSON.parse(s));}catch{}},[]);
  useEffect(()=>{try{localStorage.setItem("bharatx-articles",JSON.stringify(items));}catch{}},[items]);
  function publish(){if(!title.trim()||!body.trim())return;setItems([{id:Date.now().toString(),title,body,createdAt:new Date().toLocaleString("en-IN")},...items]);setTitle("");setBody("");}
  return(<div><section className="card"><h2>Write Article (free)</h2>
  <input placeholder="Article title" value={title} onChange={e=>setTitle(e.target.value)}/>
  <textarea rows={8} placeholder="Write long-form… Hindi, English, Hinglish sab chalega." value={body} onChange={e=>setBody(e.target.value)} style={{marginTop:10}}/>
  <p className="muted">{body.trim()?body.trim().split(/\s+/).length:0} words · {Math.max(1,Math.round((body.trim()?body.trim().split(/\s+/).length:0)/200))} min read</p>
  <button className="btn" onClick={publish}>Publish Article</button></section>
  {items.map(a=>(<article className="card" key={a.id} style={{marginTop:12}}><h3>{a.title}</h3><p className="muted">Aarex @wtfaarex · {a.createdAt}</p>
  <p style={{whiteSpace:"pre-wrap"}}>{open===a.id?a.body:a.body.slice(0,220)+(a.body.length>220?"…":"")}</p>
  <button className="btn2" onClick={()=>setOpen(open===a.id?null:a.id)}>{open===a.id?"Close":"Read"}</button></article>))}</div>);
}
export function BookmarksWidget(){
  const [folders,setFolders]=useState<string[]>(["Saved","Money","Cricket","AI"]);
  const [name,setName]=useState("");const [saved,setSaved]=useState<any[]>([]);
  useEffect(()=>{try{const p=JSON.parse(localStorage.getItem("bharatx-posts")||"[]");setSaved(p.filter((x:any)=>x.bookmarked));const f=localStorage.getItem("bharatx-folders");if(f)setFolders(JSON.parse(f));}catch{}},[]);
  function add(){if(!name.trim())return;const f=[...folders,name.trim()];setFolders(f);localStorage.setItem("bharatx-folders",JSON.stringify(f));setName("");}
  return(<div><div>{folders.map(f=>(<span key={f} className="pill">📁 {f}</span>))}</div>
  <div style={{display:"flex",gap:8,marginTop:12}}><input placeholder="New folder name" value={name} onChange={e=>setName(e.target.value)}/><button className="btn" onClick={add}>Create</button></div>
  {saved.length===0?<p className="muted">No bookmarked posts yet. Bookmark from Home timeline, they appear here.</p>:saved.map((p:any)=>(<div className="post" key={p.id}><b>{p.name}</b> <span className="muted">{p.handle}</span><p>{p.text}</p></div>))}</div>);
}
export function ListsWidget(){
  const [lists,setLists]=useState<{name:string;members:string[]}[]>([{name:"India Builders",members:["@priyabuilds","@techbharat"]},{name:"Money & Cricket",members:["@moneysamjho","@cricketbharat"]}]);
  const [name,setName]=useState("");
  function add(){if(!name.trim())return;setLists([...lists,{name:name.trim(),members:[]}]);setName("");}
  return(<div><div style={{display:"flex",gap:8}}><input placeholder="New list name" value={name} onChange={e=>setName(e.target.value)}/><button className="btn" onClick={add}>Create List</button></div>
  {lists.map(l=>(<div className="card" key={l.name} style={{marginTop:12}}><h3>{l.name}</h3><p className="muted">{l.members.length} members: {l.members.join(", ")||"add people from Explore"}</p></div>))}
  <h3>Who to follow (demo)</h3>{demoUsers.map(u=>(<div className="post" key={u.handle}><b>{u.name}</b> <span className="badge">✓</span> <span className="muted">{u.handle}</span><p className="muted">{u.bio}</p><FollowBtn/></div>))}</div>);
}
export function FollowBtn(){const [f,setF]=useState(false);return(<button className={f?"btn2":"btn"} onClick={()=>setF(!f)}>{f?"Following":"Follow"}</button>);}
export function CommunitiesWidget(){
  const [joined,setJoined]=useState<string[]>([]);
  return(<div className="grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))"}}>{communities.map(c=>(<div className="card" key={c.name}><h3>{c.name}</h3><p className="muted">{c.members} members · {c.topic}</p>
  <button className={joined.includes(c.name)?"btn2":"btn"} onClick={()=>setJoined(joined.includes(c.name)?joined.filter(x=>x!==c.name):[...joined,c.name])}>{joined.includes(c.name)?"Joined ✓":"Join"}</button></div>))}</div>);
}
export function SpacesWidget(){
  const [joined,setJoined]=useState<string|null>(null);const [mic,setMic]=useState(false);
  return(<div>{spaces.map(s=>(<div className="card" key={s.title} style={{marginTop:12}}><h3>{s.live?"🔴 LIVE · ":"🗓️ Scheduled · "}{s.title}</h3>
  <p className="muted">Host {s.host}{s.live?` · ${s.listeners.toLocaleString("en-IN")} listening`:" · reminder set"}</p>
  {joined===s.title?<div><p>🎙️ You are in the Space (demo audio UI). Speakers: {s.host}, @wtfaarex</p>
  <button className="btn2" onClick={()=>setMic(!mic)}>{mic?"🔇 Mute":"🎤 Unmute"}</button>{" "}<button className="btn" onClick={()=>setJoined(null)}>Leave</button></div>
  :<button className="btn" onClick={()=>setJoined(s.title)}>{s.live?"Join Space":"Set Reminder"}</button>}</div>))}
  <p className="muted">Real live audio at launch via WebRTC (LiveKit/Twilio).</p></div>);
}
export function CallsWidget(){
  const [state,setState]=useState("idle");
  return(<div><section className="card"><h2>Calls</h2><p className="muted">Audio/video calls UI demo. Real calling via WebRTC at launch.</p>
  {demoUsers.slice(0,3).map(u=>(<div className="post" key={u.handle}><b>{u.name}</b> <span className="muted">{u.handle}</span>
  <div className="actions"><button onClick={()=>setState("calling "+u.name)}>📞 Audio</button><button onClick={()=>setState("video "+u.name)}>🎥 Video</button></div></div>))}
  {state!=="idle"&&<div className="card" style={{marginTop:12}}><h3>{state}…</h3><p className="muted">Connecting (demo)</p><button className="btn" onClick={()=>setState("idle")}>End Call</button></div>}
  <h3>Call log</h3><p className="muted">Priya Sharma · yesterday · 12 min · Priya called you</p></section></div>);
}
export function MessagesWidget(){
  const [msgs,setMsgs]=useState<{from:string;text:string}[]>([{from:"Priya",text:"BharatX launch kab hai? 🔥"},{from:"me",text:"Bahut jald. Premium free, earning 1M views se."}]);
  const [text,setText]=useState("");const [disappear,setDisappear]=useState(false);
  function send(){if(!text.trim())return;setMsgs([...msgs,{from:"me",text}]);setText("");}
  return(<div><section className="card"><h2>🔐 Messages · End-to-end encrypted</h2>
  <p className="muted">Lock badges, safety-number verify, disappearing messages. Demo UI here; real E2EE via Signal protocol at public launch. Never share OTP/password.</p>
  <p><span className="pill">🔒 E2EE</span><span className="pill">Safety number: 4821 9034 7712</span><button className="pill" onClick={()=>setDisappear(!disappear)}>⏱️ Disappearing: {disappear?"24h ON":"OFF"}</button></p>
  {msgs.map((m,i)=>(<div key={i} style={{textAlign:m.from==="me"?"right":"left",margin:"8px 0"}}><span className="bubble">{m.text}</span></div>))}
  <div style={{display:"flex",gap:8,marginTop:12}}><input placeholder="Encrypted message…" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")send();}}/><button className="btn" onClick={send}>Send</button></div>
  </section></div>);
}
export function NotificationsWidget(){
  return(<div>{notifications.map((n,i)=>(<div className="post" key={i}><span>{n.icon}</span> {n.text} <span className="muted">· {n.time}</span></div>))}</div>);
}
export function SettingsWidget(){
  const [t,setT]=useState<Record<string,boolean>>({private:false,dm:true,tag:true,hideLikes:false,twofa:false,alerts:true,backup:true,botShield:true});
  const rows:[string,string][]=[["private","Private account"],["dm","Allow DMs from everyone"],["tag","Allow tags"],["hideLikes","Hide likes"],["twofa","Two-factor authentication (2FA)"],["alerts","Login alerts"],["backup","Encrypted backup"],["botShield","Bot / spam shield"]];
  return(<div>{rows.map(([k,label])=>(<div className="post" key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><span>{label}</span>
  <button className={t[k]?"btn":"btn2"} onClick={()=>setT({...t,[k]:!t[k]})}>{t[k]?"ON":"OFF"}</button></div>))}
  <h3>Security Centre</h3><p className="muted">Active sessions: this device · Passkey: setup at launch · Blocked/muted: none · Defence-in-depth: HTTPS, CSP, HSTS, rate limits, WAF at deployment. No system is 100% unhackable.</p>
  <p><button className="btn2">Download my data</button>{" "}<button className="btn2">Delete account</button></p></div>);
}
export function StudioWidget(){
  const [draft,setDraft]=useState("");
  return(<div><div className="statgrid">
  <div className="card"><span className="muted">Views 28d</span><div className="price">5.32M</div></div>
  <div className="card"><span className="muted">Est. payout</span><div className="price">₹31,920</div></div>
  <div className="card"><span className="muted">Subscribers</span><div className="price">1,248</div></div>
  <div className="card"><span className="muted">Next payout</span><div className="price">1st</div></div></div>
  <section className="card" style={{marginTop:12}}><h3>Drafts & scheduled posts</h3>
  <textarea rows={3} placeholder="Draft post…" value={draft} onChange={e=>setDraft(e.target.value)}/>
  <p><button className="btn" onClick={()=>{localStorage.setItem("bharatx-draft",draft);alert("Draft saved");}}>Save Draft</button>{" "}<button className="btn2">Schedule</button></p>
  <p className="muted">Your earning only: views, subscribers, UPI tips, paid Spaces and brand deals. Payout from ₹500 UPI/bank; fees/taxes shown in your payout statement.</p></section></div>);
}
export function CheckoutBtn({plan}:{plan:string}){
  const [msg,setMsg]=useState("");
  async function buy(){setMsg("Creating order…");try{const r=await fetch("/api/razorpay/order",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({plan})});const d=await r.json();
  setMsg(d.demo?`Demo order ${d.order.id} · ₹${d.order.amount/100}. Add Razorpay test keys for real checkout.`:`Order ${d.order.id} created. Open Razorpay checkout with key.`);}catch{setMsg("Payment unavailable");}}
  return(<span><button className="btn" onClick={buy}>Subscribe</button>{msg&&<span className="muted"> {msg}</span>}</span>);
}
