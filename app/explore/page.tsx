import Trending from "@/components/Trending";
import {demoUsers} from "@/lib/data";
import {FollowRow} from "@/components/widgets";
export const metadata={title:"Explore · Trending Live"};
export default function Explore(){return(<main className="wrap">
<h1>Explore</h1>
<p className="muted">Live trending topics from news sources across the internet, refreshed every 5 minutes. Counts show headline mentions from real sources.</p>
<div className="grid explore-grid"><Trending/>
<section className="card" id="follow"><h2>Who to follow</h2>
<p className="muted">Suggested accounts to get started. Demo profiles until real accounts join.</p>
{demoUsers.map(u=><FollowRow key={u.handle} user={u} note="Demo"/>)}
</section></div></main>);}
