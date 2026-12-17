"use client";
import {useEffect,useState} from "react";
import {fetchDbPosts,insertDbPost,supabaseConfigured} from "@/lib/supabase";
type Post={id:string;name:string;handle:string;text:string;likes:number;liked?:boolean;bookmarked?:boolean;demo?:boolean;createdAt:string};
const seed:Post[]=[
{id:"1",name:"Aarex",handle:"@wtfaarex",text:"Welcome to BharatX 🇮🇳 India ka apna X. Long posts, Articles, analytics and BharatAI — creators earn from 1M views.",likes:717,demo:false,createdAt:"Pinned"},
{id:"2",name:"Priya Sharma",handle:"@priyabuilds",text:"Demo: Bengaluru startup scene is on fire. Building in public, day 1. #StartupIndia",likes:342,demo:true,createdAt:"2h"},
{id:"3",name:"Cricket Bharat",handle:"@cricketbharat",text:"Demo: Match day energy! Kaun jeetega aaj? Polls, Spaces aur live trending — sab free.",likes:1204,demo:true,createdAt:"4h"},
{id:"4",name:"Money Samjho",handle:"@moneysamjho",text:"Demo: ₹500/day leak = ₹15,000/month. See every rupee. Stop leaks. Build buffer.",likes:589,demo:true,createdAt:"6h"}];
export default function Timeline(){
 const [posts,setPosts]=useState<Post[]>(seed);const [text,setText]=useState("");
 useEffect(()=>{try{const saved=localStorage.getItem("bharatx-posts");if(saved)setPosts(JSON.parse(saved).map((p:Post)=>({...p,text:p.text.replace(" — Premium sabke liye FREE.",".")})));}catch{}
  // Real DB timeline when Supabase env is configured; demo seed otherwise.
  fetchDbPosts().then(rows=>{if(rows&&rows.length)setPosts(rows.map(r=>({id:r.id,name:r.profiles?.name||"BharatX user",handle:r.profiles?.handle||"@user",text:r.body,likes:r.likes||0,createdAt:new Date(r.created_at).toLocaleDateString("en-IN")}))) }).catch(()=>{});},[]);
 useEffect(()=>{try{localStorage.setItem("bharatx-posts",JSON.stringify(posts));}catch{}},[posts]);
 async function publish(){if(!text.trim())return;const body=text.trim();
  // Logged-in + Supabase configured: save to DB (RLS own-row). Guest/demo: local only.
  const dbId=supabaseConfigured?await insertDbPost(body).catch(()=>null):null;
  setPosts([{id:dbId||Date.now().toString(),name:"Aarex",handle:"@wtfaarex",text:body,likes:0,createdAt:"now"},...posts]);setText("");}
 function act(id:string,kind:"like"|"bookmark"){setPosts(posts.map(p=>p.id!==id?p:kind==="like"?{...p,liked:!p.liked,likes:p.likes+(p.liked?-1:1)}:{...p,bookmarked:!p.bookmarked}));}
 return(<section className="card timeline-card">
 <textarea rows={4} maxLength={25000} placeholder="What is happening in Bharat? Long posts free (25,000 chars)…" value={text} onChange={e=>setText(e.target.value)}/>
 <div style={{display:"flex",justifyContent:"space-between",marginTop:8}}><span className="muted">{text.length}/25000</span><button className="btn" onClick={publish}>Post</button></div>
 {posts.map(p=>(<article className="post" key={p.id}><b>{p.name}</b> <span className="badge">✓</span> <span className="muted">{p.handle} · {p.createdAt}{p.demo?" · DEMO":""}</span>
 <p style={{whiteSpace:"pre-wrap"}}>{p.text}</p>
 <div className="actions"><button onClick={()=>act(p.id,"like")}>{p.liked?"❤️":"🤍"} {p.likes}</button><button>💬 Reply</button><button>🔁 Repost</button><button onClick={()=>act(p.id,"bookmark")}>{p.bookmarked?"🔖 Saved":"🔖 Bookmark"}</button></div></article>))}
 </section>);}
