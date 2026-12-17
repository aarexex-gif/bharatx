import { NextResponse } from "next/server";
import { dbHealth } from "@/lib/db";
import { googleConfigured } from "@/lib/auth";
export async function GET(){
  return NextResponse.json({ok:true,app:"BharatX",time:new Date().toISOString(),
    googleLogin: googleConfigured?"configured":"demo-mode",
    gemini: process.env.GEMINI_API_KEY?"configured":"demo-mode",
    razorpay: process.env.RAZORPAY_KEY_ID?"configured":"demo-mode",
    db: await dbHealth()});
}
