"use client";
import {useState} from "react";
import Link from "next/link";
const CATS:[string,[string,string][]][]=[
["💰 Earning & Monetization",[
["How do I earn?","Free: unlock at 5M valid views/30 days + 5,000 verified followers + 150 page subscribers, then ₹2,000/1M valid views (Free program limit ₹10,000/month). Premium ₹299+GST=₹352.82: 2M + 2,500 + 75, then ₹4,000/1M. Super/Premium+ ₹899+GST=₹1,060.82: 1M + 1,000 + 25, then ₹6,000/1M. Creator subscriptions 90% to you, UPI tips 100% year one. Payout from ₹500. Estimate, not guarantee."],
["What views count?","Only ad-validated views: logged-in, real, unique viewers on original content, rolling 30 days. Logged-out, bot, repeat/self, bought traffic and copied content excluded."],
["How are payouts reviewed?","First payout manually reviewed. Total creator view payouts capped at 40% of previous month's real platform revenue; if claims exceed pool, pro-rata shared. Statement shows calculation."],
["Do paid plans get more reach?","Premium 2× reach + priority replies. Super/Ultra 4× + trending priority + spotlight. Boost improves distribution opportunity, never guarantees views/followers/earnings."]]],
["⭐ Premium, Plus, Super, Ultra",[
["Plans aur prices?","Free ₹0 · Plus ₹149+GST=₹175.82 · Premium ₹299+GST=₹352.82 · Super ₹899+GST=₹1,060.82 · Ultra ₹2,499+GST=₹2,948.82 per month. Annual cheaper per month. Full comparison Pricing page par."],
["AI usage Limited/Shared/4x/15x/50x matlab?","Free Limited, Plus Shared pool, Premium 4x Plus, Super 15x, Ultra 50x BharatAI usage. Zyada usage = zyada chats, Deep Think priority, faster peak-time replies."],
["Cancel kaise karu?","Settings → Subscription → Cancel. Renewal se pehle cancel karne par next charge nahi lagega; current period ke benefits rehte hain."]]],
["🤖 BharatAI",[
["BharatAI kya kar sakta hai?","Chat memory, Deep Think, web/news grounding with sources, code, maths, translation (all Indian languages), image understanding, voice input/read-aloud, post/thread/article writing, fact-check."],
["BharatAI galti kare to?","AI galti kar sakta hai — important cheezein verify karo. News/fact-check mode sources deta hai. Medical/legal/financial me professional se confirm karo."],
["Developer API?","Models aur pricing Developers page par. API preview/waitlist me hai; console se preview key banta hai."]]],
["🔐 Account, Login & Safety",[
["Login kaise karu?","Continue with Google (Supabase Auth). BharatX kabhi password/OTP nahi mangta."],
["Username/bio/photo change?","Profile → Edit profile: name, username, bio, profile photo, header — sab free, kabhi bhi."],
["Report / grievance","Posts in-app report karo. India IT Rules grievance officer details public launch par published honge."]]],
["👥 Teams & Business",[
["Teams pricing?","Premium seat ₹352.82, Super ₹1,060.82, Ultra ₹2,948.82/seat/month incl. GST. Mix seat types, one bill, usage analytics."],
["Enterprise?","Custom: shared pool, invoice/PO GST billing, spend controls, volume pricing. SSO/SCIM Soon — honestly labelled."]]],
];
export default function Help(){
 const [q,setQ]=useState("");
 const filtered=CATS.map(([c,items])=>[c,items.filter(([t,b])=>(t+b).toLowerCase().includes(q.toLowerCase()))] as [string,[string,string][]]).filter(([,i])=>i.length);
 return(<main className="wrap docs-page"><p className="pill">HELP CENTER</p><h1>Kaise madad kar sakte hain?</h1>
 <input placeholder="Search help… earning, Premium, BharatAI, login" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search help"/>
 <p style={{marginTop:14}}><Link className="btn2" href="/pricing">Pricing &amp; Earning</Link>{" "}<Link className="btn2" href="/studio">Creator Studio</Link>{" "}<Link className="btn2" href="/developers">Developer Docs</Link>{" "}<Link className="btn2" href="/ai">Ask BharatAI</Link></p>
 {filtered.map(([cat,items])=>(<section key={cat}><h2 style={{marginTop:28}}>{cat}</h2>
 {items.map(([t,b])=>(<details className="card help-item" key={t}><summary><b>{t}</b></summary><p className="muted">{b}</p></details>))}
 </section>))}
 {filtered.length===0&&<p className="muted">Kuch nahi mila. BharatAI se poochho ya dusra word try karo.</p>}
 </main>);}
