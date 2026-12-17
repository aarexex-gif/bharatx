import {profile} from "@/lib/data";
import Timeline from "@/components/Timeline";
import ProfileSync from "@/components/ProfileSync";
export const metadata={title:"Aarex (@wtfaarex)"};
export default function Profile(){return(<main className="wrap profile-page">
<div className="banner"/><div className="profile-body"><div className="avatar">A</div>
<h1 className="profile-name">{profile.name} <span className="badge">✓</span></h1><p className="muted profile-handle">{profile.handle}</p>
<p className="profile-bio">{profile.bio}</p><p className="muted profile-meta">📍 {profile.location} · {profile.joined}</p>
<p className="profile-counts"><span><b>{profile.following}</b> <span className="muted">Following</span></span><span><b>{profile.followers}</b> <span className="muted">Followers</span></span></p>
<div className="profile-badges"><span className="pill">⭐ Bharat Premium</span><span className="pill">🚫 No Ads</span><span className="pill">🤖 BharatAI Pro</span></div>
<nav className="profile-tabs" aria-label="Profile sections">{["Posts","Articles","Highlights","Bookmarks"].map((t,i)=>(<span key={t} className={"profile-tab"+(i===0?" active":"")}>{t}</span>))}</nav>
</div><ProfileSync/><div className="profile-timeline"><Timeline/></div></main>);}
