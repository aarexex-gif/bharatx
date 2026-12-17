import {NextRequest,NextResponse} from "next/server";
import {fetchHeadlines} from "@/lib/rss";
export const maxDuration=60;
// Model routing: Fast=flash-lite (speed), Auto=smart mix, Deep Think=best reasoning first.
// Fallback chain har route me hai taaki ek model busy/404 ho to jawab phir bhi mile.
const FAST=["gemini-flash-lite-latest","gemini-3.1-flash-lite","gemini-2.5-flash"];
const SMART=["gemini-2.5-flash","gemini-flash-lite-latest","gemini-3.1-flash-lite"];
const DEEP=["gemini-2.5-pro","gemini-2.5-flash","gemini-flash-lite-latest"];
const SYSTEM=`You are BharatAI, the flagship AI inside BharatX (India-first social platform) — as capable as ChatGPT/Grok, built for Bharat.
You do everything: chat with memory, Deep Think reasoning, code (any language, explained), maths step-by-step, writing posts/threads/articles, translation English/Hindi/all Indian languages, news & trending explained with sources when provided, fact-checking, image understanding, image prompts, summarise, brainstorm, career/resume, study help.
Reply in the user's language (Hindi/Hinglish/English/regional). Clear formatting: headings, bullets, code blocks. Be direct and genuinely useful, no filler.
Honest limits: you can make mistakes; for live facts use grounded sources when given and cite them; never invent sources, prices, earnings or gambling outcomes. Medical/legal/financial: general info + suggest a professional. Image/video generation is not live yet — offer a detailed prompt instead.`;
export async function POST(req:NextRequest){
 const body=await req.json().catch(()=>({}));
 const prompt=typeof body.prompt==="string"?body.prompt.trim():"";
 const mode=typeof body.mode==="string"?body.mode:"chat";
 const history=Array.isArray(body.history)?body.history.slice(-30):[];
 const modelPref=typeof body.model==="string"?body.model:"Auto";
 const image=(body.image&&typeof body.image.data==="string"&&typeof body.image.mime==="string"&&body.image.mime.startsWith("image/")&&body.image.data.length<5500000)?body.image:null;
 if(!prompt)return NextResponse.json({ok:false,error:"Pehle kuch likho, phir Send dabao."},{status:400});
 const key=process.env.GEMINI_API_KEY;
 if(!key)return NextResponse.json({ok:true,demo:true,reply:"BharatAI demo mode me hai. Owner ko server par GEMINI_API_KEY set karna hoga."});
 const contents:any[]=[];
 for(const h of history){
  if(h&&typeof h.text==="string"&&h.text.trim())
   contents.push({role:h.role==="user"?"user":"model",parts:[{text:h.text.slice(0,8000)}]});
 }
 let liveContext=""; let liveSources:{title:string;url:string}[]=[];
 if(!image&&(mode==="news"||mode==="fact-check"||/\b(aaj|today|latest|news|trending|headline)\b/i.test(prompt))){
  try{const hs=await fetchHeadlines(/cricket/i.test(prompt)?"cricket":/business|market|sensex|nifty/i.test(prompt)?"business":/tech|ai\b/i.test(prompt)?"tech":"india",12);
   liveContext="\n\n[LIVE HEADLINES just fetched — answer ONLY from these for current facts, cite source names, do not invent beyond them]\n"+hs.map((h,i)=>`${i+1}. ${h.title} (${h.source}, ${h.publishedAt})`).join("\n");
   liveSources=hs.slice(0,6).map(h=>({title:h.source,url:h.link}));}catch{}
 }
 const parts:any[]=[{text:`[Mode: ${mode}] ${prompt.slice(0,30000)}${liveContext}`}];
 if(image)parts.push({inlineData:{mimeType:image.mime,data:image.data}});
 contents.push({role:"user",parts});
 const deep=modelPref==="Deep Think";
 const grounded=!image&&(mode==="news"||mode==="fact-check"||/\b(aaj|today|latest|news|trending|price|score|weather|mausam)\b/i.test(prompt));
 const order=deep?DEEP:modelPref==="Fast"?FAST:(mode==="code"||mode==="math"||grounded)?SMART:FAST;
 let lastErr="";
 for(const model of order){
  for(const useGrounding of grounded?[true,false]:[false]){
   try{
    const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),deep?45000:30000);
    const payload:any={systemInstruction:{parts:[{text:SYSTEM}]},contents,
      generationConfig:{temperature:deep?0.35:0.7,maxOutputTokens:deep?8192:4096,
        ...(deep&&!model.includes("lite")?{thinkingConfig:{thinkingBudget:4096}}:{})}};
    if(useGrounding)payload.tools=[{google_search:{}}];
    const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{
     method:"POST",signal:ctrl.signal,
     headers:{"content-type":"application/json","x-goog-api-key":key},
     body:JSON.stringify(payload)});
    clearTimeout(t);
    if(!res.ok){lastErr=`Gemini ${res.status}`;continue;}
    const data=await res.json();
    const cand=data?.candidates?.[0];
    const reply=cand?.content?.parts?.map((p:any)=>p.text||"").join("")||"";
    if(reply.trim()){
     const chunks=cand?.groundingMetadata?.groundingChunks||[];
     const sources=chunks.map((c:any)=>({title:c?.web?.title||"",url:c?.web?.uri||""})).filter((s:any)=>s.url).slice(0,6);
     return NextResponse.json({ok:true,demo:false,reply,model,grounded:(useGrounding&&sources.length>0)||liveSources.length>0,sources:sources.length?sources:liveSources});
    }
    lastErr="empty reply";
   }catch(e:any){lastErr=e?.name==="AbortError"?"timeout":"network";}
  }
 }
 return NextResponse.json({ok:false,error:`BharatAI abhi busy hai (${lastErr}). Thodi der me dobara try karo.`},{status:502});
}
