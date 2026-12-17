import { NextRequest, NextResponse } from "next/server";
// Razorpay checkout order (test mode). Needs RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET env.
// Without keys: returns a clearly-labelled demo order so UI flow can be tested.
// Base price + 18% GST on top, in paise: Premium ₹299+₹53.82=₹352.82, Premium+ ₹899+₹161.82=₹1,060.82,
// yearly ₹2,999+GST=₹3,538.82 / ₹8,999+GST=₹10,618.82. Razorpay order amount is the GST-inclusive total.
const PLANS: Record<string,number> = { plus:17582, premium:35282, premium_plus:106082, ultra:294882, plus_yearly:175820, premium_yearly:353882, premium_plus_yearly:1061882, ultra_yearly:2948820 }; // paise incl. GST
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
