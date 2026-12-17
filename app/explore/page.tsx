import Trending from "@/components/Trending";
import {demoUsers} from "@/lib/data";
import {FollowBtn} from "@/components/widgets";
export const metadata={title:"Explore · Trending Live"};
export default function Explore(){return(<main className="wrap"><h1>Explore · 🔴 Trending Live</h1>
<p className="muted">Live from Google News sources across the internet. Auto-refresh 5 minutes. Counts = headline mentions, never fake. Premium creators also get trending priority and profile spotlight.</p>
<div className="grid"><Trending/><section className="card"><h2>Who to follow</h2>
{demoUsers.map(u=>(<div className="post" key={u.handle}><b>{u.name}</b> <span className="badge">✓</span> <span className="muted">{u.handle}</span><p className="muted">{u.bio} · DEMO</p><FollowBtn/></div>))}
</section></div></main>);}
