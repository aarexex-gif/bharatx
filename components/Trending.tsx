"use client";
import {useEffect,useState} from "react";
type Topic={rank:number;topic:string;mentions:number;sources:string[]};
type Headline={title:string;link:string;source:string;publishedAt:string};
export default function Trending(){
 const [cat,setCat]=useState("india");const [topics,setTopics]=useState<Topic[]>([]);const [news,setNews]=useState<Headline[]>([]);const [updated,setUpdated]=useState("");const [err,setErr]=useState("");
 async function load(c:string){setErr("");try{const r=await fetch(`/api/trending?category=${c}`);const d=await r.json();if(!d.ok)throw new Error(d.error);setTopics(d.topics||[]);setNews(d.headlines||[]);setUpdated(d.updatedAt);}catch{setErr("Live source unavailable right now. Try refresh.");}}
 useEffect(()=>{load(cat);const t=setInterval(()=>load(cat),300000);return()=>clearInterval(t);},[cat]);
 return(<aside className="card" id="trending"><h2>🔴 Trending Live</h2>
 <div>{["india","world","business","tech","cricket","entertainment"].map(c=>(<button key={c} className="pill" onClick={()=>setCat(c)} style={cat===c?{background:"#ff9933",color:"#000",fontWeight:800}:{}}>{c}</button>))}</div>
 <p className="muted">{updated?`Updated ${new Date(updated).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST · auto-refresh 5 min`:"Loading live headlines…"}</p>
 {err&&<p>{err} <button className="btn2" onClick={()=>load(cat)}>Refresh</button></p>}
 {topics.slice(0,10).map(t=>(<div key={t.rank} style={{padding:"8px 0",borderBottom:"1px solid #222"}}><span className="muted">#{t.rank} Trending</span><br/><b>{t.topic}</b><br/><span className="muted">{t.mentions} headline mentions · {t.sources.join(", ")}</span></div>))}
 <h3>Top Headlines</h3>{news.slice(0,8).map((h,i)=>(<p key={i}><a href={h.link} target="_blank" rel="noreferrer">{h.title}</a><br/><span className="muted">{h.source}</span></p>))}
 </aside>);}
