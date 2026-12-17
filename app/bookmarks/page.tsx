import {BookmarksWidget} from "@/components/widgets";
export const metadata={title:"Bookmarks"};
export default function Page(){return(<main className="wrap"><h1>Bookmarks</h1>
<p className="muted">Bookmark folders free — saved posts from your timeline.</p><BookmarksWidget/></main>);}
