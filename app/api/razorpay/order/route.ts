import { NextRequest, NextResponse } from "next/server";
// Razorpay checkout order (test mode). Needs RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET env.
// Without keys: returns a clearly-labelled demo order so UI flow can be tested.
const PLANS: Record<string,number> = { premium:29900, premium_plus:89900 }; // paise
export async function POST(req:NextRequest){
  const { plan } = await req.json().catch(()=>({plan:"premium"}));
  const amount = PLANS[plan] || PLANS.premium;
  const keyId = process.env.RAZORPAY_KEY_ID, secret = process.env.RAZORPAY_KEY_SECRET;
  if(!keyId || !secret){
    return NextResponse.json({ok:true,demo:true,order:{id:"order_demo_"+Date.now(),amount,currency:"INR",plan},
      note:"Demo order. Add Razorpay test keys in Vercel env for real checkout."});
  }
  try{
    const auth = Buffer.from(`${keyId}:${secret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders",{method:"POST",
      headers:{Authorization:`Basic ${auth}`,"content-type":"application/json"},
      body:JSON.stringify({amount,currency:"INR",receipt:`bharatx_${plan}_${Date.now()}`})});
    const data = await res.json();
    if(!res.ok) return NextResponse.json({ok:false,error:"Razorpay order failed"},{status:502});
    return NextResponse.json({ok:true,demo:false,keyId,order:data});
  }catch{ return NextResponse.json({ok:false,error:"Payment unavailable"},{status:502}); }
}
