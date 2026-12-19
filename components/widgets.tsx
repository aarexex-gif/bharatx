"use client";
import {useEffect,useState} from "react";
import {analytics,communities,demoUsers,notifications,spaces} from "@/lib/data";
import {EARNING_PLANS,compact,inr,inrExact,gstFor,totalWithGst,isEligible,requirementRows,viewEarningFor,PAYOUT_PROTECTION_RULES} from "@/lib/earning";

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
 <p className="muted">Your analytics update as your audience grows. Earning estimate only, not a guarantee.</p>
 <button className="btn2" onClick={()=>{const csv="day,views_k,likes\n"+analytics.labels.map((l,i)=>`${l},${analytics.views[i]},${analytics.likes[i]}`).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="bharatx-analytics.csv";a.click();}}>Export CSV</button></div>);
}
type Article={id:string;title:string;body:string;createdAt:string};
export function ArticlesWidget(){
 const [items,setItems]=useState<Article[]>([{id:"seed",title:"How to fix your money in 30 days",body:"Most people do not have an income problem first. They have a leak problem. See every rupee, stop leaks, clear debt in order, guard with a buffer, grow income with skills.",createdAt:"BharatX Guide"}]);
 const [title,setTitle]=useState("");const [body,setBody]=useState("");const [open,setOpen]=useState<string|null>(null);
 useEffect(()=>{try{const s=localStorage.getItem("bharatx-articles");if(s)setItems(JSON.parse(s));}catch{}},[]);
 useEffect(()=>{try{localStorage.setItem("bharatx-articles",JSON.stringify(items));}catch{}},[items]);
 function publish(){if(!title.trim()||!body.trim())return;setItems([{id:Date.now().toString(),title,body,createdAt:new Date().toLocaleString("en-IN")},...items]);setTitle("");setBody("");}
 return(<div><section className="card"><h2>Write Article (free)</h2>
 <input placeholder="Article title" value={title} onChange={e=>setTitle(e.target.value)}/>
 <textarea rows={8} placeholder="Write long-form…" value={body} onChange={e=>setBody(e.target.value)} style={{marginTop:10}}/>
 <p className="muted">{body.trim()?body.trim().split(/\s+/).length:0} words · {Math.max(1,Math.round((body.trim()?body.trim().split(/\s+/).length:0)/200))} min read</p>
 <button className="btn" onClick={publish}>Publish Article</button></section>
 {items.map(a=>(<article className="card" key={a.id} style={{marginTop:12}}><h3>{a.title}</h3><p className="muted">Aarex @wtfaarex · {a.createdAt}</p>
 <p style={{whiteSpace:"pre-wrap"}}>{open===a.id?a.body:a.body.slice(0,220)+(a.body.length>220?"…":"")}</p>
 <button className="btn2" onClick={()=>setOpen(open===a.id?null:a.id)}>{open===a.id?"Close":"Read"}</button></article>))}</div>);
}
export function BookmarksWidget(){
 const [folders,setFolders]=useState<string[]>(["Saved","Money","Cricket","Tech"]);
 const [name,setName]=useState("");const [saved,setSaved]=useState<any[]>([]);
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem("bharatx-posts")||"[]");setSaved(p.filter((x:any)=>x.bookmarked));const f=localStorage.getItem("bharatx-folders");if(f)setFolders(JSON.parse(f));}catch{}},[]);
 function add(){if(!name.trim())return;const f=[...folders,name.trim()];setFolders(f);localStorage.setItem("bharatx-folders",JSON.stringify(f));setName("");}
 return(<div><div>{folders.map(f=>(<span key={f} className="pill"> {f}</span>))}</div>
 <div style={{display:"flex",gap:8,marginTop:12}}><input placeholder="New folder name" value={name} onChange={e=>setName(e.target.value)}/><button className="btn" onClick={add}>Create</button></div>
 {saved.length===0?<p className="muted">No bookmarked posts yet. Bookmark from Home timeline, they appear here.</p>:saved.map((p:any)=>(<div className="post" key={p.id}><b>{p.name}</b> <span className="muted">{p.handle}</span><p>{p.text}</p></div>))}</div>);
}
export function ListsWidget(){
 const [lists,setLists]=useState<{name:string;members:string[]}[]>([{name:"India Builders",members:["@priyabuilds","@techbharat"]},{name:"Money & Cricket",members:["@moneysamjho","@cricketbharat"]}]);
 const [name,setName]=useState("");
 function add(){if(!name.trim())return;setLists([...lists,{name:name.trim(),members:[]}]);setName("");}
 return(<div><div style={{display:"flex",gap:8}}><input placeholder="New list name" value={name} onChange={e=>setName(e.target.value)}/><button className="btn" onClick={add}>Create List</button></div>
 {lists.map(l=>(<div className="card" key={l.name} style={{marginTop:12}}><h3>{l.name}</h3><p className="muted">{l.members.length} members: {l.members.join(", ")||"add people from Explore"}</p></div>))}
 <h3>Who to follow</h3>{demoUsers.map(u=><FollowRow key={u.handle} user={u}/>)}</div>);
}
export function FollowBtn(){const [f,setF]=useState(false);return(<button type="button" aria-pressed={f} className={"follow-btn"+(f?" is-following":"")} onClick={()=>setF(!f)}>{f?"Following":"Follow"}</button>);}
export function FollowRow({user,note}:{user:{name:string;handle:string;bio:string};note?:string}){
 const initials=user.name.split(" ").map(x=>x[0]).slice(0,2).join("");
 return(<div className="follow-row">
  <span className="follow-avatar" aria-hidden="true">{initials}</span>
  <span className="follow-main">
   <span className="follow-name"><b>{user.name}</b><span className="verified-badge" title="Verified" aria-label="Verified">✓</span><span className="muted follow-handle">{user.handle}</span></span>
   <span className="follow-bio muted">{user.bio}{note?` · ${note}`:""}</span>
  </span>
  <FollowBtn/>
 </div>);}
export function CommunitiesWidget(){
 const [joined,setJoined]=useState<string[]>([]);
 return(<div className="grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))"}}>{communities.map(c=>(<div className="card" key={c.name}><h3>{c.name}</h3><p className="muted">{c.members} members · {c.topic}</p>
 <button className={joined.includes(c.name)?"btn2":"btn"} onClick={()=>setJoined(joined.includes(c.name)?joined.filter(x=>x!==c.name):[...joined,c.name])}>{joined.includes(c.name)?"Joined ✓":"Join"}</button></div>))}</div>);
}
export function SpacesWidget(){
 const [joined,setJoined]=useState<string|null>(null);const [mic,setMic]=useState(false);
 return(<div>{spaces.map(s=>(<div className="card" key={s.title} style={{marginTop:12}}><h3>{s.live?" LIVE · ":" Scheduled · "}{s.title}</h3>
 <p className="muted">Host {s.host}{s.live?` · ${s.listeners.toLocaleString("en-IN")} listening`:" · reminder set"}</p>
 {joined===s.title?<div><p> You are in the Space. Speakers: {s.host}, @wtfaarex</p>
 <button className="btn2" onClick={()=>setMic(!mic)}>{mic?" Mute":" Unmute"}</button>{" "}<button className="btn" onClick={()=>setJoined(null)}>Leave</button></div>
 :<button className="btn" onClick={()=>setJoined(s.title)}>{s.live?"Join Space":"Set Reminder"}</button>}</div>))}
 <p className="muted">Live audio is coming soon.</p></div>);
}
export function CallsWidget(){
 const [state,setState]=useState("idle");
 return(<div><section className="card"><h2>Calls</h2><p className="muted">Audio and video calls are coming soon.</p>
 {demoUsers.slice(0,3).map(u=>(<div className="post" key={u.handle}><b>{u.name}</b> <span className="muted">{u.handle}</span>
 <div className="actions"><button onClick={()=>setState("calling "+u.name)}> Audio</button><button onClick={()=>setState("video "+u.name)}> Video</button></div></div>))}
 {state!=="idle"&&<div className="card" style={{marginTop:12}}><h3>{state}…</h3><p className="muted">Connecting…</p><button className="btn" onClick={()=>setState("idle")}>End Call</button></div>}
 <h3>Call log</h3><p className="muted">Priya Sharma · yesterday · 12 min · Priya called you</p></section></div>);
}
export function MessagesWidget(){
 const [msgs,setMsgs]=useState<{from:string;text:string}[]>([{from:"Priya",text:"When does BharatX launch? "},{from:"me",text:"Very soon. Premium is free, and earning unlocks at creator scale."}]);
 const [text,setText]=useState("");const [disappear,setDisappear]=useState(false);
 function send(){if(!text.trim())return;setMsgs([...msgs,{from:"me",text}]);setText("");}
 return(<div><section className="card"><h2>Messages</h2>
 <p className="muted">Private messaging with safety tools and disappearing messages. End-to-end encryption is coming soon. Never share your OTP or password.</p>
 <p><span className="pill">Private</span><span className="pill">Safety number: 4821 9034 7712</span><button className="pill" onClick={()=>setDisappear(!disappear)}> Disappearing: {disappear?"24h ON":"OFF"}</button></p>
 {msgs.map((m,i)=>(<div key={i} style={{textAlign:m.from==="me"?"right":"left",margin:"8px 0"}}><span className="bubble">{m.text}</span></div>))}
 <div style={{display:"flex",gap:8,marginTop:12}}><input placeholder="Encrypted message…" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")send();}}/><button className="btn" onClick={send}>Send</button></div>
 </section></div>);
}
export function NotificationsWidget(){
 return(<div>{notifications.map((n,i)=>(<div className="post" key={i}>{n.text} <span className="muted">· {n.time}</span></div>))}</div>);
}

function DataButtons({settings}:{settings:Record<string,boolean>}){
 const [confirming,setConfirming]=useState(false);
 const [done,setDone]=useState("");
 function download(){
  const data:Record<string,unknown>={exportedAt:new Date().toISOString(),settings};
  try{Object.keys(localStorage).filter(k=>k.startsWith("bharatx")).forEach(k=>{try{data[k]=JSON.parse(localStorage.getItem(k)||"null")}catch{data[k]=localStorage.getItem(k)}})}catch{}
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="bharatx-my-data.json";a.click();
  URL.revokeObjectURL(a.href);setDone("Your data file has been downloaded.");
 }
 function deleteLocal(){
  try{Object.keys(localStorage).filter(k=>k.startsWith("bharatx")).forEach(k=>localStorage.removeItem(k))}catch{}
  setDone("Local BharatX data on this device has been deleted. You are being signed out.");
  setTimeout(()=>{window.location.href="/login"},1200);
 }
 return(<div><p><button className="btn2" onClick={download}>Download my data</button>{" "}
 {!confirming
  ?<button className="btn2" onClick={()=>setConfirming(true)}>Delete account</button>
  :<><button className="btn" onClick={deleteLocal}>Yes, delete my data on this device</button>{" "}
    <button className="btn2" onClick={()=>setConfirming(false)}>Cancel</button></>}</p>
 {confirming&&<p className="muted">This removes your BharatX posts, profile and settings stored on this device and signs you out. This cannot be undone.</p>}
 {done&&<p role="status"><b>{done}</b></p>}</div>);
}

export function SettingsWidget(){
 const [t,setT]=useState<Record<string,boolean>>({private:false,dm:true,tag:true,hideLikes:false,twofa:false,alerts:true,backup:true,botShield:true});
 const rows:[string,string][]=[["private","Private account"],["dm","Allow DMs from everyone"],["tag","Allow tags"],["hideLikes","Hide likes"],["twofa","Two-factor authentication (2FA)"],["alerts","Login alerts"],["backup","Encrypted backup"],["botShield","Bot / spam shield"]];
 return(<div className="settings-rows">{rows.map(([k,label])=>(<div className="post settings-row" key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><span>{label}</span>
 <button type="button" role="switch" aria-checked={!!t[k]} aria-label={label} className={"toggle-switch"+(t[k]?" on":"")} onClick={()=>setT({...t,[k]:!t[k]})}><span className="toggle-knob" aria-hidden="true"/><span className="toggle-label">{t[k]?"On":"Off"}</span></button></div>))}
 <h3>Security Centre</h3><p className="muted">Active sessions: this device · Passkey: setup at launch · Blocked/muted: none · Defence-in-depth: HTTPS, CSP, HSTS, rate limits, WAF at deployment. No system is 100% unhackable.</p>
 <DataButtons settings={t}/></div>);
}
export function StudioWidget(){
 const [draft,setDraft]=useState("");
 const [planId,setPlanId]=useState("premium");
 const [views,setViews]=useState(5320000);
 const [followers,setFollowers]=useState(717);
 const [subscribers,setSubscribers]=useState(1248);
 const plan=EARNING_PLANS.find(p=>p.id===planId)||EARNING_PLANS[1];
 const stats={views,followers,subscribers};
 const rows=requirementRows(plan,stats);
 const eligible=isEligible(plan,stats);
 const viewEarning=viewEarningFor(plan,views,eligible);
 return(<div>
 <section className="card">
 <p className="pill">Creator earning progress</p>
 <h2>{eligible?" Earning unlocked":" Unlock your earning"}</h2>
 <p className="muted">Free unlocks earning at 5M valid views + 5,000 verified followers + 150 page subscribers at ₹1,000/1M; Plus uses the same unlock at ₹1,500/1M. Premium adds a 2× reach boost, priority replies and trending eligibility, unlocking at 2M views + 2,500 verified followers + 75 subscribers at ₹2,000/1M; Premium+ adds a 4× reach boost, trending priority and profile spotlight, unlocking at 1M views + 1,000 verified followers + 25 subscribers at ₹3,000/1M; Ultra uses the same unlock at ₹4,000/1M. Boost helps distribution, never guarantees views or followers.</p>
 <label>Your plan<select value={planId} onChange={e=>setPlanId(e.target.value)}>
 {EARNING_PLANS.map(p=><option key={p.id} value={p.id}>{p.name} — {p.spend>0?`${inr(p.spend)} + GST = ${inrExact(totalWithGst(p.spend))}/month`:"₹0/month"} · {inr(p.rate)}/1M views</option>)}
 </select></label>
 <div className="grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,190px),1fr))",marginTop:12}}>
 <label>Valid views / 30 days<input type="number" min={0} value={views} onChange={e=>setViews(Math.max(0,+e.target.value||0))}/></label>
 <label>Verified followers<input type="number" min={0} value={followers} onChange={e=>setFollowers(Math.max(0,+e.target.value||0))}/></label>
 <label>Page subscribers<input type="number" min={0} value={subscribers} onChange={e=>setSubscribers(Math.max(0,+e.target.value||0))}/></label>
 </div>
 {rows.map(row=>{const percent=Math.min(100,Math.round(row.current/row.target*100));return(
 <div key={row.key} style={{marginTop:16}}>
 <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
 <span>{row.missing===0?"✓":"○"} <b>{row.label}</b></span>
 <span className="muted">{compact(row.current)} / {compact(row.target)} · {percent}%{row.missing>0?` · ${compact(row.missing)} more`:" · complete"}</span>
 </div>
 <div aria-label={`${row.label}: ${percent}% complete`} style={{height:10,marginTop:7,overflow:"hidden",borderRadius:999,background:"var(--surface2)",border:"1px solid var(--border)"}}>
 <div style={{width:`${percent}%`,height:"100%",borderRadius:999,background:"linear-gradient(90deg,#f97316,#fbbf24)",transition:"width .35s cubic-bezier(.22,.61,.36,1)"}}/>
 </div>
 </div>);})}
 <p className="muted"> <b>{plan.reachBoost}:</b> {plan.reachDetail}</p>
 <p className="muted">{eligible?`Estimated view earning: ${inr(viewEarning)} before fees/taxes.`:"View earning stays ₹0 until every checklist item is complete. Subscriber earning is 90% to you; UPI tips are 100% to you in year one."}</p>
 </section>
 <div className="statgrid">
 <div className="card"><span className="muted">Valid views 30d</span><div className="price">{compact(views)}</div></div>
 <div className="card"><span className="muted">Est. view earning</span><div className="price">{inr(viewEarning)}</div></div>
 <div className="card"><span className="muted">Subscribers</span><div className="price">{subscribers.toLocaleString("en-IN")}</div></div>
 <div className="card"><span className="muted">Payout minimum</span><div className="price">₹500</div></div></div>
 <section className="card" style={{marginTop:12}}><h3>Drafts & scheduled posts</h3>
 <textarea rows={3} placeholder="Draft post…" value={draft} onChange={e=>setDraft(e.target.value)}/>
 <p><button className="btn" onClick={()=>{localStorage.setItem("bharatx-draft",draft);alert("Draft saved");}}>Save Draft</button>{" "}<button className="btn2">Schedule</button></p>
 <h3>How view payouts work</h3><ul style={{paddingLeft:20,lineHeight:1.75}}>{PAYOUT_PROTECTION_RULES.map(r=><li key={r}>{r}</li>)}</ul>
 <p className="muted">Your earning only: valid views, subscribers, UPI tips, paid Spaces and brand deals. Original content only; fake/bot views and fraud = no payout. Payout from ₹500 UPI/bank; fees/taxes shown in your payout statement. Estimate, not guarantee.</p></section></div>);
}
export function CheckoutBtn({plan,label,base}:{plan:string;label?:string;base?:number}){
 const [msg,setMsg]=useState("");
 const [busy,setBusy]=useState(false);
 const ep=EARNING_PLANS.find(x=>x.id===plan);
 const p=ep||(base!=null?{spend:base}:undefined);
 async function buy(){
  if(busy)return;
  setBusy(true);setMsg("");
  try{
   const r=await fetch("/api/razorpay/order",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({plan})});
   const d=await r.json().catch(()=>null);
   if(!r.ok||!d?.ok||!d?.keyId||!d?.order?.id){
    setMsg("Secure checkout is coming soon. No payment has been taken.");
    return;
   }
   await new Promise<void>((resolve,reject)=>{
    if((window as any).Razorpay){resolve();return;}
    const script=document.createElement("script");
    script.src="https://checkout.razorpay.com/v1/checkout.js";
    script.onload=()=>resolve();
    script.onerror=()=>reject(new Error("checkout unavailable"));
    document.body.appendChild(script);
   });
   const checkout=new (window as any).Razorpay({
    key:d.keyId,
    amount:d.order.amount,
    currency:d.order.currency||"INR",
    name:"BharatX",
    description:label||"BharatX subscription",
    order_id:d.order.id,
    theme:{color:"#f97316"},
    handler:()=>setMsg("Payment successful. Welcome to BharatX."),
    modal:{ondismiss:()=>setMsg("Checkout closed. No payment has been taken.")}
   });
   checkout.on("payment.failed",()=>setMsg("Payment could not be completed. Please try again."));
   checkout.open();
  }catch{
   setMsg("Secure checkout is coming soon. No payment has been taken.");
  }finally{
   setBusy(false);
  }
 }
 return(<span className="checkout-wrap">
  <button type="button" className="btn" onClick={buy} disabled={busy} aria-busy={busy}>
   {busy?"Opening secure checkout…":`${label||"Subscribe"} · ${p?inrExact(totalWithGst(p.spend)):""}`}
  </button>
  {msg&&<span className="muted checkout-msg" role="status"> {msg}</span>}
 </span>);
}
