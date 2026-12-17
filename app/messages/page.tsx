import {MessagesWidget} from "@/components/widgets";
export const metadata={title:"Messages"};
export default function Page(){return(<main className="wrap"><h1>Messages</h1>
<p className="muted">Private, encrypted messaging.</p><MessagesWidget/></main>);}
