"use client";
import {useState} from "react";
import Link from "next/link";
const CATS:[string,[string,string][]][]=[
[" Earning & Monetization",[
["How do I earn?","Free: unlock at 5M valid views/30 days + 5,000 verified followers + 150 page subscribers, then ₹2,000/1M valid views (Free program limit ₹10,000/month). Premium ₹299+GST=₹352.82: 2M + 2,500 + 75, then ₹4,000/1M. Premium+ ₹899+GST=₹1,060.82: 1M + 1,000 + 25, then ₹6,000/1M. Creator subscriptions 90% to you, UPI tips 100% year one. Payout from ₹500. Estimate, not guarantee."],
["What views count?","Only ad-validated views: logged-in, real, unique viewers on original content, rolling 30 days. Logged-out, bot, repeat/self, bought traffic and copied content excluded."],
["How are payouts reviewed?","First payout manually reviewed. Total creator view payouts capped at 40% of previous month's real platform revenue; if claims exceed pool, pro-rata shared. Statement shows calculation."],
["Do paid plans get more reach?","Premium 2× reach + priority replies. Premium+/Ultra 4× + trending priority + spotlight. Boost improves distribution opportunity, never guarantees views/followers/earnings."]]],
["Premium, Plus, Premium+, Ultra",[
["Plans and prices?","Free ₹0 · Plus ₹149+GST=₹175.82 · Premium ₹299+GST=₹352.82 · Premium+ ₹899+GST=₹1,060.82 · Ultra ₹2,499+GST=₹2,948.82 per month. Annual cheaper per month. Full comparison on the Pricing page."],
["What does AI usage Limited/Shared/4x/15x/50x mean?","Free Limited, Plus Shared pool, Premium 4x Plus, Premium+ 15x, Ultra 50x BharatAI usage. More usage = more chats, Deep Think priority, faster peak-time replies."],
["How do I cancel?","Settings → Subscription → Cancel. Cancel before renewal and the next charge will not apply; current-period benefits remain."]]],
[" BharatAI",[
["What can BharatAI do?","Chat memory, Deep Think, web/news grounding with sources, code, maths, translation (all Indian languages), image generation and understanding, voice input/read-aloud, post/thread/article writing, fact-check."],
["What if BharatAI makes a mistake?","AI can make mistakes — verify important things. News/fact-check mode provides sources. For medical/legal/financial matters, confirm with a professional."],
["Developer API?","Models and pricing are on the Developers page. The API is in preview/waitlist; create a preview key in the console."]]],
[" Account, Login & Safety",[
["How do I log in?","Continue with Google (Supabase Auth). BharatX never asks for your password or OTP."],
["Username/bio/photo change?","Profile → Edit profile: name, username, bio, profile photo, header — all free, anytime."],
["Report / grievance","Report posts in-app. India IT Rules grievance officer details will be published at public launch."]]],
[" Teams & Business",[
["Teams pricing?","Premium seat ₹352.82, Premium+ ₹1,060.82, Ultra ₹2,948.82/seat/month incl. GST. Mix seat types, one bill, usage analytics."],
["Enterprise?","Custom: shared pool, invoice/PO GST billing, spend controls, volume pricing. SSO/SCIM Soon — honestly labelled."]]],
];
export default function Help(){
 const [q,setQ]=useState("");
 const filtered=CATS.map(([c,items])=>[c,items.filter(([t,b])=>(t+b).toLowerCase().includes(q.toLowerCase()))] as [string,[string,string][]]).filter(([,i])=>i.length);
 return(<main className="wrap docs-page"><p className="pill">HELP CENTER</p><h1>How can we help?</h1>
 <input placeholder="Search help… earning, Premium, BharatAI, login" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search help"/>
 <p style={{marginTop:14}}><Link className="btn2" href="/pricing">Pricing &amp; Earning</Link>{" "}<Link className="btn2" href="/studio">Creator Studio</Link>{" "}<Link className="btn2" href="/developers">Developer Docs</Link>{" "}<Link className="btn2" href="/ai">Ask BharatAI</Link></p>
 {filtered.map(([cat,items])=>(<section key={cat}><h2 style={{marginTop:28}}>{cat}</h2>
 {items.map(([t,b])=>(<details className="card help-item" key={t}><summary><b>{t}</b></summary><p className="muted">{b}</p></details>))}
 </section>))}
 {filtered.length===0&&<p className="muted">Nothing found. Ask BharatAI or try another word.</p>}
 </main>);}
