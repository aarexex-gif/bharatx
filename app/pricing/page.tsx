"use client";
import {useState} from "react";
import {CheckoutBtn} from "@/components/widgets";
export default function Pricing(){
 const [views,setViews]=useState(1000000);const [plan,setPlan]=useState(6000);const [subs,setSubs]=useState(100);const [tip,setTip]=useState(50);
 const earn=Math.round((views/1000000)*plan+subs*tip);
 return(<main className="wrap"><h1>Pricing & Earning</h1><p className="muted">Cheaper than X. Same Premium level, extra India benefits. Payments demo until Razorpay launch.</p>
 <div className="grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))"}}>
 <div className="card"><h2>Free</h2><div className="price">₹0</div><p>Long posts, Articles, edit, bookmarks, analytics basic, BharatAI limited, ads.</p><p><b>Earn ₹4,000 / 1M views</b></p></div>
 <div className="card" style={{borderColor:"#ff9933"}}><h2>Bharat Premium ⭐</h2><div className="price">₹199<span className="muted">/month</span></div><p>₹1,999/year · vs X ₹427–650/month. No ads, gold badge, BharatAI Pro, priority replies, UPI tips.</p><p><b>Earn ₹6,000 / 1M views</b></p><CheckoutBtn plan="premium"/></div>
 <div className="card"><h2>Bharat Premium+</h2><div className="price">₹599<span className="muted">/month</span></div><p>₹5,999/year · vs X ₹2,570–3,470/month. Trending alerts, API, team accounts, highest share.</p><p><b>Earn ₹8,000 / 1M views</b></p><CheckoutBtn plan="premium_plus"/></div></div>
 <section className="card" style={{marginTop:16}}><h2>Creator Earning Calculator</h2>
 <p className="muted">Eligible from 1M views/30 days + 500 followers. Funded by 50% revenue pool. Estimate only, not a guarantee.</p>
 <label>Monthly views<input type="number" value={views} onChange={e=>setViews(+e.target.value)}/></label>
 <label>Plan rate per 1M<select value={plan} onChange={e=>setPlan(+e.target.value)}><option value={4000}>Free ₹4,000</option><option value={6000}>Premium ₹6,000</option><option value={8000}>Premium+ ₹8,000</option></select></label>
 <label>Paying subscribers<input type="number" value={subs} onChange={e=>setSubs(+e.target.value)}/></label>
 <label>₹ per subscriber/month<input type="number" value={tip} onChange={e=>setTip(+e.target.value)}/></label>
 <h2>Estimated earning: ₹{earn.toLocaleString("en-IN")}/month</h2>
 <p className="muted">Pool math: 10,000 Premium users = ₹19.9L/month revenue → ₹9.95L creator pool, platform keeps 50% for servers/AI/team. Payout from ₹500 via UPI/bank.</p></section></main>);}
