"use client";
import {useState} from "react";
import {CheckoutBtn} from "@/components/widgets";

const PLANS=[
 {id:"free",name:"Free",spend:0,rate:4000,blurb:"Long posts, Articles, edit, bookmarks, basic analytics, BharatAI limited, ads."},
 {id:"premium",name:"Bharat Premium ⭐",spend:199,rate:6000,blurb:"₹1,999/year · vs X ₹427–650/month. No ads, gold badge, BharatAI Pro, priority replies, UPI tips."},
 {id:"premium_plus",name:"Bharat Premium+",spend:599,rate:8000,blurb:"₹5,999/year · vs X ₹2,570–3,470/month. Trending alerts, API, team accounts, highest earning rate."},
];
const inr=(n:number)=>"₹"+Math.round(n).toLocaleString("en-IN");

export default function Pricing(){
 const [views,setViews]=useState(1000000);
 const [planId,setPlanId]=useState("premium");
 const [subs,setSubs]=useState(0);
 const [subPrice,setSubPrice]=useState(99);
 const plan=PLANS.find(p=>p.id===planId)||PLANS[1];
 const eligible=views>=1000000;
 const viewEarning=eligible?(views/1000000)*plan.rate:0;
 const subEarning=Math.max(0,subs)*Math.max(0,subPrice);
 const gross=viewEarning+subEarning;
 const net=gross-plan.spend;
 const breakEvenViews=plan.spend===0?1000000:Math.max(1000000,Math.ceil((plan.spend/plan.rate)*1000000));
 const examples=[1000000,5000000,10000000].map(v=>({v,gross:(v/1000000)*plan.rate,net:(v/1000000)*plan.rate-plan.spend}));
 return(<main className="wrap"><h1>Pricing &amp; Your Earning</h1>
 <p className="muted">Cheaper than X. Same Premium level, extra India benefits. See exactly what <b>you</b> spend and what <b>you</b> can earn. Payments demo until Razorpay launch.</p>
 <div className="grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))"}}>
 {PLANS.map(p=>(<div className="card" key={p.id} style={p.id==="premium"?{borderColor:"#ff9933"}:undefined}>
   <h2>{p.name}</h2><div className="price">{inr(p.spend)}{p.spend>0&&<span className="muted">/month</span>}</div>
   <p>{p.blurb}</p><p><b>You earn {inr(p.rate)} / 1M views</b></p>
   <p className="muted">At 1M views: {inr(p.rate)} gross − {inr(p.spend)} plan = <b>{inr(p.rate-p.spend)} net</b> (before fees/taxes).</p>
   {p.spend>0&&<CheckoutBtn plan={p.id}/>}</div>))}
 </div>

 <section className="card" style={{marginTop:16}}><h2>Your Earning Calculator — fair &amp; transparent</h2>
 <p className="muted">Eligibility: <b>1M views in 30 days + 500 followers</b>, original content, valid views. Below 1M views, view-earning is ₹0 in this calculator. Estimate only, not a guarantee. Rates may change with notice.</p>
 <label>Your monthly views<input type="number" min={0} value={views} onChange={e=>setViews(Math.max(0,+e.target.value||0))}/></label>
 <label>Your plan<select value={planId} onChange={e=>setPlanId(e.target.value)}>
   {PLANS.map(p=><option key={p.id} value={p.id}>{p.name} — spend {inr(p.spend)}/month, earn {inr(p.rate)}/1M views</option>)}
 </select></label>
 <label>Your paying subscribers (optional)<input type="number" min={0} value={subs} onChange={e=>setSubs(Math.max(0,+e.target.value||0))}/></label>
 <label>Your subscriber price ₹/month<input type="number" min={0} value={subPrice} onChange={e=>setSubPrice(Math.max(0,+e.target.value||0))}/></label>

 <div className="statgrid" style={{marginTop:12}}>
   <div className="card"><span className="muted">You spend</span><div className="price">{inr(plan.spend)}</div><span className="muted">per month</span></div>
   <div className="card"><span className="muted">View earning</span><div className="price">{inr(viewEarning)}</div><span className="muted">{eligible?`${(views/1000000).toFixed(2)}M × ${inr(plan.rate)}`:"Below 1M eligibility"}</span></div>
   <div className="card"><span className="muted">Subscriber earning</span><div className="price">{inr(subEarning)}</div><span className="muted">{subs} × {inr(subPrice)}</span></div>
   <div className="card"><span className="muted">Your net</span><div className="price">{inr(net)}</div><span className="muted">gross {inr(gross)} − spend {inr(plan.spend)}</span></div>
 </div>
 <p><b>Break-even:</b> {plan.spend===0?"Free plan — no spend to recover; earning starts at 1M views eligibility.":`about ${breakEvenViews.toLocaleString("en-IN")} views covers your ${inr(plan.spend)} plan at ${inr(plan.rate)}/1M (eligibility minimum 1M views still applies).`}</p>
 {!eligible&&<p className="muted">⚠️ You are below 1M views, so view-earning shows ₹0. Subscriber earning, if any, is shown separately.</p>}

 <h3>Worked examples — {plan.name} (spend {inr(plan.spend)}/month, rate {inr(plan.rate)}/1M)</h3>
 <table style={{width:"100%",borderCollapse:"collapse"}}>
  <thead><tr><th align="left">Your views</th><th align="right">Gross earning</th><th align="right">Minus plan</th><th align="right">Your net</th></tr></thead>
  <tbody>{examples.map(e=>(<tr key={e.v}><td>{(e.v/1000000)}M</td><td align="right">{inr(e.gross)}</td><td align="right">−{inr(plan.spend)}</td><td align="right"><b>{inr(e.net)}</b></td></tr>))}</tbody>
 </table>
 <p className="muted">Fair rules: payout from ₹500 via UPI/bank, monthly. Payment-gateway fees and applicable taxes/TDS, if any, are deducted at payout and shown in your payout statement — this calculator shows amounts before those deductions. Fake/bot views, copied content and fraud = no payout. Your Creator Studio shows only your own views, earning and payout status.</p>
 </section></main>);}
