import {NextRequest,NextResponse} from "next/server";
export async function POST(req:NextRequest){
 const {prompt,mode} = await req.json().catch(()=>({prompt:"",mode:"chat"}));
 if(!prompt||typeof prompt!=="string") return NextResponse.json({ok:false,error:"prompt required"},{status:400});
 const key=process.env.GEMINI_API_KEY;
 const system="You are BharatAI, assistant for BharatX (India-first social platform). Be helpful, concise, Hindi/English friendly. Never promise earnings or gambling outcomes.";
 if(!key){return NextResponse.json({ok:true,demo:true,reply:`Demo mode (add GEMINI_API_KEY on server for live BharatAI): ${mode||"chat"} — ${prompt.slice(0,280)}`});}
 try{
  const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{parts:[{text:system+"\nMode: "+(mode||"chat")+"\nUser: "+prompt}]}]})});
  if(!res.ok) return NextResponse.json({ok:false,error:`Gemini ${res.status}`},{status:502});
  const data=await res.json();const reply=data?.candidates?.[0]?.content?.parts?.[0]?.text||"No reply";
  return NextResponse.json({ok:true,demo:false,reply});
 }catch{return NextResponse.json({ok:false,error:"AI unavailable"},{status:502});}}
