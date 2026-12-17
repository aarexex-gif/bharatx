import {profile} from "@/lib/data";
import Timeline from "@/components/Timeline";
import ProfileSync from "@/components/ProfileSync";
export const metadata={title:"Aarex (@wtfaarex)"};
export default function Profile(){return(<main className="wrap">
<div className="banner"/><div className="avatar">A</div>
<h1>{profile.name} <span className="badge">✓</span></h1><p className="muted">{profile.handle}</p>
<p>{profile.bio}</p><p className="muted">📍 {profile.location} · {profile.joined}</p>
<p><b>{profile.following}</b> <span className="muted">Following</span>{"   "}<b>{profile.followers}</b> <span className="muted">Followers</span></p>
<p><span className="pill">⭐ Bharat Premium</span><span className="pill">🚫 No Ads</span><span className="pill">🤖 BharatAI Pro</span></p>
<div>{["Posts","Articles","Highlights","Bookmarks"].map(t=>(<span key={t} className="pill">{t}</span>))}</div>
<ProfileSync/><div style={{marginTop:16}}><Timeline/></div></main>);}
