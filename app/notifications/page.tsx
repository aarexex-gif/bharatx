import {NotificationsWidget} from "@/components/widgets";
export const metadata={title:"Notifications"};
export default function Page(){return(<main className="wrap"><h1>Notifications</h1>
<p className="muted">Likes, follows, Spaces, payouts, trending.</p><NotificationsWidget/></main>);}
