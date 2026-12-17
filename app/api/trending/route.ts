import {NextRequest,NextResponse} from "next/server";
import {fetchHeadlines,trendingTopics} from "@/lib/rss";
export const revalidate=300;
export async function GET(req:NextRequest){const category=req.nextUrl.searchParams.get("category")||"india";
 try{const headlines=await fetchHeadlines(category,40);return NextResponse.json({ok:true,category,updatedAt:new Date().toISOString(),topics:trendingTopics(headlines),headlines:headlines.slice(0,15)});}
 catch(e){return NextResponse.json({ok:false,error:"Trending source unavailable",topics:[],headlines:[]},{status:502});}}
