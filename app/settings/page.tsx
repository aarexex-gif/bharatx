import {SettingsWidget} from "@/components/widgets";
import ThemePicker from "@/components/ThemePicker";
export const metadata={title:"Settings & Privacy"};
export default function Page(){return(<main className="wrap"><h1>Settings & Privacy</h1>
<p className="muted">Privacy dashboard and Security Centre.</p><ThemePicker/><SettingsWidget/></main>);}
