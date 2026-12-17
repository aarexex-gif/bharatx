import Timeline from "@/components/Timeline";
import Trending from "@/components/Trending";
import Link from "next/link";
export default function Home(){return(<main className="wrap">
<section className="hero"><span className="pill">🇮🇳 India ka apna X</span><h1>Premium sabke liye <span style={{color:"#ff9933"}}>FREE.</span></h1>
<p>Long posts, Articles, edit, analytics, BharatAI, live trending — free or cheaper than X. Creators start earning from 1M views.</p>
<p><Link className="btn" href="/login">Continue with Google</Link>{" "}<Link className="btn2" href="/pricing">See Pricing & Earning</Link></p></section>
<div className="ticker">🔴 LIVE Trending · BharatAI · Creator earning from 1M views · Premium ₹199 · Hindi + English · UPI tips · Spaces · Communities</div>
<div className="grid" style={{marginTop:16}}><Timeline/><Trending/></div>
</main>);}
