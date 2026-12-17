import { NextRequest, NextResponse } from "next/server";
// Simple in-memory rate limit for API routes (per instance). Production: Upstash/Redis + WAF.
const hits = new Map<string,{n:number;reset:number}>();
export function middleware(req:NextRequest){
  if(!req.nextUrl.pathname.startsWith("/api/")) return NextResponse.next();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now(); const cur = hits.get(ip);
  if(!cur || now>cur.reset){ hits.set(ip,{n:1,reset:now+60000}); return NextResponse.next(); }
  cur.n++;
  if(cur.n>120) return NextResponse.json({ok:false,error:"Rate limit. Try again in a minute."},{status:429});
  return NextResponse.next();
}
export const config={matcher:["/api/:path*"]};
