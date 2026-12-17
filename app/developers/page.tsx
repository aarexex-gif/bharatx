import Link from "next/link";
export const metadata={title:"BharatAI Developer Docs — Models"};
const MODELS=[
 {name:"BharatAI Deep",id:"bharatai-deep",badge:"New",desc:"Flagship model for code and everything else: Deep Think reasoning, long context, image understanding, Hindi + all Indian languages.",ctx:"1M tokens",inp:"₹120 / 1M tokens + GST",out:"₹360 / 1M tokens + GST",reason:"Configurable (Deep Think)"},
 {name:"BharatAI Flash",id:"bharatai-flash",badge:"Fast",desc:"Turant jawab for chat, writing, translation and everyday code. Default Auto routing model.",ctx:"1M tokens",inp:"₹40 / 1M tokens + GST",out:"₹120 / 1M tokens + GST",reason:"Light"},
 {name:"BharatAI Vision",id:"bharatai-vision",badge:"Image",desc:"Photo samajhna, screenshot explain, image prompts. Image generation roadmap par hai (Soon).",ctx:"Image + text",inp:"₹60 / 1M tokens + GST",out:"₹180 / 1M tokens + GST",reason:"—"},
 {name:"BharatAI Voice",id:"bharatai-voice",badge:"Voice",desc:"Voice typing aur read-aloud BharatAI chat me live hai. Voice API preview me hai.",ctx:"Audio",inp:"Preview pricing soon",out:"Preview pricing soon",reason:"—"},
];
export default function Developers(){return(<main className="wrap docs-page">
 <p className="pill">BharatAI DOCS</p><h1>Models</h1>
 <p className="muted">BharatAI models, context windows aur per-token API pricing — chat, code, image aur voice ke liye. API preview me hai; prices launch par GST invoice ke saath final honge.</p>
 <p><Link className="btn" href="/developers/console">Create API key ›</Link>{" "}<Link className="btn2" href="/ai">Try BharatAI</Link>{" "}<Link className="btn2" href="/pricing">Pricing</Link></p>
 {MODELS.map(m=>(<section className="card docs-model" key={m.id}>
   <div><h2>{m.name} <span className="pill">{m.badge}</span></h2><p className="muted"><code>{m.id}</code></p><p>{m.desc}</p>
   <p><Link className="btn2" href="/ai">Try in BharatAI</Link></p></div>
   <table><tbody>
     <tr><td className="muted">Context</td><td><b>{m.ctx}</b></td></tr>
     <tr><td className="muted">Input</td><td><b>{m.inp}</b></td></tr>
     <tr><td className="muted">Output</td><td><b>{m.out}</b></td></tr>
     <tr><td className="muted">Reasoning</td><td><b>{m.reason}</b></td></tr>
   </tbody></table>
 </section>))}
 <section className="card"><h2>Which model should I choose?</h2>
 <table><thead><tr><th>Use case</th><th>Model</th></tr></thead><tbody>
 <tr><td>Code</td><td>BharatAI Deep</td></tr><tr><td>Chat</td><td>BharatAI Flash (Auto)</td></tr>
 <tr><td>Images</td><td>BharatAI Vision</td></tr><tr><td>Voice</td><td>BharatAI Voice</td></tr>
 <tr><td>News / fact-check</td><td>Deep + web grounding</td></tr></tbody></table>
 <h3>Honest limits</h3><ul className="tier-list">
 <li>Real-time events ke liye web/news grounding use hota hai — bina source ke BharatAI current events guess nahi karta.</li>
 <li>Image generation, AI video, cloud agents: Soon. Abhi image understanding + prompts live hain.</li>
 <li>API keys preview/waitlist me hain; production billing Razorpay launch ke baad.</li></ul>
 <h3>Quickstart (preview)</h3>
 <pre className="docs-code">{`curl https://bharatx.vercel.app/api/ai \\
  -H "content-type: application/json" \\
  -d '{"prompt":"Namaste! SIP samjhao","mode":"chat","model":"Auto"}'`}</pre>
 </section>
</main>);}
