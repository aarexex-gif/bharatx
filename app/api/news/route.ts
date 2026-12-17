import {NextRequest,NextResponse} from "next/server";
import {fetchHeadlines} from "@/lib/rss";
export const revalidate=300;
export async function GET(req:NextRequest){const category=req.nextUrl.searchParams.get("category")||"india";
 try{const headlines=await fetchHeadlines(category,25);return NextResponse.json({ok:true,category,updatedAt:new Date().toISOString(),headlines});}
 catch(e){return NextResponse.json({ok:false,error:"News source unavailable",headlines:[]},{status:502});}}
