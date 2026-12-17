import "./globals.css";
import Link from "next/link";
export const metadata={title:"BharatX — India ka apna X",description:"Premium features free. Creators earn from 1M views.",openGraph:{title:"BharatX",description:"India ka apna X — Premium sabke liye FREE.",type:"website"}};
export default function RootLayout({children}:{children:React.ReactNode}){
return(<html lang="en"><body>
<header className="nav"><div className="navin"><Link className="logo" href="/">Bharat<span>X</span> 🇮🇳</Link>
<nav className="links"><Link href="/">Home</Link><Link href="/#trending">Trending Live</Link><Link href="/ai">BharatAI</Link><Link href="/pricing">Pricing & Earn</Link><Link href="/login">Login</Link></nav>
<Link className="btn" href="/login">Join Free</Link></div></header>
{children}<footer>BharatX — Independent platform, not affiliated with X Corp. 18+ for creator payouts. Estimates are not guarantees.</footer>
</body></html>);}
