import { NextResponse } from "next/server";
import { dbHealth } from "@/lib/db";
// Google login runs through Supabase Auth; configured when Supabase env is set.
export async function GET(){
  return NextResponse.json({ok:true,app:"BharatX",time:new Date().toISOString(),
    googleLogin: (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?"supabase-auth":"demo-mode",
    gemini: process.env.GEMINI_API_KEY?"configured":"demo-mode",
    razorpay: process.env.RAZORPAY_KEY_ID?"configured":"demo-mode",
    db: await dbHealth()});
}
