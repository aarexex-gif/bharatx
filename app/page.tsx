import Timeline from "@/components/Timeline";
import Trending from "@/components/Trending";

// Home opens directly into the timeline, like X — no landing hero.
// Join / login lives in the header and sidebar only.
export default function Home() {
  return (
    <main className="wrap home-wrap">
      <div className="home-tabs" role="tablist" aria-label="Timeline">
        <span className="home-tab active" role="tab" aria-selected="true">For you</span>
        <span className="home-tab" role="tab" aria-selected="false">Following</span>
        <span className="home-tab" role="tab" aria-selected="false">India</span>
      </div>
      <div className="grid home-grid">
        <Timeline />
        <Trending />
      </div>
    </main>
  );
}
