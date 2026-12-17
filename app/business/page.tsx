import Link from "next/link";
export const metadata={title:"BharatX Business — for companies"};
const PLANS=[
 {name:"Business Basic",price:"₹5,898.82",sub:"₹4,999 + 18% GST / month",cta:"Apply for Business Basic",features:["Gold verified organisation badge","Square organisation avatar","Verified company profile with website and category","Impersonation monitoring and reporting","Priority business support","Higher post, message and media limits","Ads Manager access for promoted posts","Business analytics: reach, profile visits, link clicks"]},
 {name:"Business Full Access",price:"₹17,698.82",sub:"₹14,999 + 18% GST / month",cta:"Apply for Full Access",popular:true,features:["Everything in Business Basic","Affiliate badges for employees, executives and sub-brands","Team seats with roles and permissions","Hiring posts on your company profile","Advanced audience and campaign analytics","Brand safety and impersonation defence priority","Dedicated account support","Early access to business features"]},
];
export default function Page(){return(<main className="wrap business-page">
<p className="pill">BharatX Business · For companies only</p>
<h1>Your company, verified on BharatX</h1>
<p className="muted business-lead">BharatX Business is for businesses, brands, nonprofits and organisations — not individual creators. Get a gold verified badge, protect your brand from impersonation, badge your team, advertise to Indian audiences and measure results. Individual creators who want reach and earning should use <Link href="/pricing">Premium</Link> instead.</p>
<div className="business-actions"><a className="btn" href="#plans">See Business plans</a><Link className="btn2" href="/ads">Explore Ads</Link></div>
<section className="grid business-grid">
 <div className="card"><h3>Gold verified badge</h3><p className="muted">A gold checkmark and square avatar show customers this is the real company account, verified against your business email and website domain.</p></div>
 <div className="card"><h3>Affiliate team badges</h3><p className="muted">Link employees, executives, support handles and sub-brands to your organisation so people know who officially speaks for you.</p></div>
 <div className="card"><h3>Ads that reach Bharat</h3><p className="muted">Promoted posts with India-first targeting by language, state, city and interest, paid in rupees with a GST invoice.</p></div>
 <div className="card"><h3>Brand protection</h3><p className="muted">Impersonation monitoring, priority reporting and a verified profile customers can trust before they buy or contact you.</p></div>
 <div className="card"><h3>Business analytics</h3><p className="muted">Reach, engagement, profile visits, follower growth and campaign performance for your whole organisation.</p></div>
 <div className="card"><h3>Hiring and support</h3><p className="muted">Post jobs on your company profile and get priority support from the BharatX business team.</p></div>
</section>
<section id="plans"><h2>Business plans</h2>
<p className="muted">For comparison, X Premium Business Full Access in India is listed around ₹82,300/month. BharatX Business is priced for Indian companies. Verification is reviewed before the badge is granted.</p>
<div className="grid business-plans">
{PLANS.map(p=>(<section key={p.name} className={"card grok-tier"+(p.popular?" tier-popular":"")}>
 {p.popular&&<span className="grok-pop">Most popular</span>}
 <h3>{p.name}</h3><div className="price">{p.price}<span className="muted" style={{fontSize:15}}>/month incl. GST</span></div>
 <p className="muted" style={{fontSize:13}}>{p.sub} · Cancel anytime</p>
 <Link className="btn grok-cta" href="/help">{p.cta}</Link>
 <ul className="tier-list">{p.features.map(f=><li key={f}>{f}</li>)}</ul>
</section>))}
</div>
<p className="muted">Extra affiliate accounts on Full Access: ₹1,178.82/month each incl. GST (₹999 + 18% GST). Business verification requires an organisation email, live website and complete profile. Personal accounts are not eligible for the gold badge.</p>
</section>
<section className="card"><h2>Business vs Creator Premium — what is the difference?</h2>
<div style={{overflowX:"auto"}}><table style={{minWidth:640}}>
<thead><tr><th></th><th>Creator Premium</th><th>BharatX Business</th></tr></thead>
<tbody>
<tr><td><b>Who it is for</b></td><td>Individuals and creators</td><td>Companies, brands, nonprofits, organisations</td></tr>
<tr><td><b>Badge</b></td><td>Premium checkmark on your personal profile</td><td>Gold verified organisation badge + square avatar</td></tr>
<tr><td><b>Main benefit</b></td><td>Reach boost, BharatAI power, creator earning unlock</td><td>Trust, brand protection, team badges, advertising</td></tr>
<tr><td><b>Earning</b></td><td>Earn from views, subscribers and tips</td><td>No creator payout — businesses earn customers, not view payouts</td></tr>
<tr><td><b>Team</b></td><td>One personal account</td><td>Affiliate accounts, seats, roles and permissions</td></tr>
<tr><td><b>Ads</b></td><td>Ad-free scrolling</td><td>Run promoted posts and campaigns</td></tr>
<tr><td><b>Price</b></td><td>From ₹352.82/month incl. GST</td><td>From ₹5,898.82/month incl. GST</td></tr>
</tbody></table></div>
<p className="muted">A founder can hold both: Premium on a personal account for creating and earning, Business on the company account for trust, team and ads.</p>
</section>
<section className="card"><h2>How verification works</h2>
<ol className="business-steps">
<li>Apply with your organisation email and website domain.</li>
<li>Complete your company profile: logo, category, location and website.</li>
<li>We review the business and grant the gold badge on approval.</li>
<li>Add affiliate team accounts and launch your first campaign.</li>
</ol>
<p><Link className="btn" href="/help">Apply for BharatX Business</Link>{" "}<Link className="btn2" href="/pricing">I am a creator — see Premium</Link></p>
</section>
</main>);}
