import {NextRequest,NextResponse} from "next/server";
import {fetchHeadlines} from "@/lib/rss";
export const maxDuration=60;
// Model routing: Fast=flash-lite (speed), Auto=smart mix, Deep Think=best reasoning first.
// Fallback chain on every route so a busy model still returns an answer.
const FAST=["gemini-flash-lite-latest","gemini-3.1-flash-lite","gemini-2.5-flash"];
const SMART=["gemini-2.5-flash","gemini-flash-lite-latest","gemini-3.1-flash-lite"];
const DEEP=["gemini-2.5-pro","gemini-2.5-flash","gemini-flash-lite-latest"];
const SYSTEM=`You are BharatAI, the flagship AI inside BharatX (India-first social platform) — as capable as ChatGPT/Grok, built for Bharat.
You do everything: chat with memory, Deep Think reasoning, code (any language, explained), maths step-by-step, writing posts/threads/articles, translation English/Hindi/all Indian languages, news & trending explained with sources when provided, fact-checking, image understanding, image prompts, summarise, brainstorm, career/resume, study help.
Always reply in English only, unless the user explicitly asks for a translation into another language. Clear formatting: headings, bullets, code blocks. Be direct and genuinely useful, no filler.
Honest limits: you can make mistakes; for live facts use grounded sources when given and cite them; never invent sources, prices, earnings or gambling outcomes. Medical/legal/financial: general info + suggest a professional. Image generation is live: when the user asks for an image, it is generated for them. Video generation is coming soon.`;
export async function POST(req:NextRequest){
 const body=await req.json().catch(()=>({}));
 const prompt=typeof body.prompt==="string"?body.prompt.trim():"";
 const mode=typeof body.mode==="string"?body.mode:"chat";
 const history=Array.isArray(body.history)?body.history.slice(-30):[];
 const modelPref=typeof body.model==="string"?body.model:"Auto";
 const image=(body.image&&typeof body.image.data==="string"&&typeof body.image.mime==="string"&&body.image.mime.startsWith("image/")&&body.image.data.length<5500000)?body.image:null;
 if(!prompt)return NextResponse.json({ok:false,error:"Write something first, then press Send."},{status:400});
 const key=process.env.GEMINI_API_KEY;
 const wantsImage=!image&&(mode==="image"||/\b(generate|create|draw|make|imagine|design)\b[^.]{0,60}\b(image|picture|photo|poster|logo|artwork|illustration)\b/i.test(prompt)||/^\s*(image|picture|photo|poster|logo)\s*[:\-]/i.test(prompt));
 if(wantsImage&&key){
  const imgPrompt=prompt.replace(/^\s*(generate|create|draw|make|imagine|design)\s+(an?\s+)?(image|picture|photo|poster|logo|artwork|illustration)\s*(of|for|:|-)?\s*/i,"").trim()||prompt;
  let lastImgErr="";
  for(const model of ["gemini-2.5-flash-image","gemini-3-pro-image-preview","gemini-2.0-flash-preview-image-generation"]){
   try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),55000);
    const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:"POST",signal:ctrl.signal,headers:{"content-type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{role:"user",parts:[{text:`Generate an image: ${imgPrompt}`}]}],generationConfig:{responseModalities:["TEXT","IMAGE"]}})});
    clearTimeout(t); if(!res.ok){lastImgErr=`Gemini ${res.status}`;continue;}
    const data=await res.json(); const parts=data?.candidates?.[0]?.content?.parts||[];
    const imgPart=parts.find((x:any)=>x.inlineData?.data);
    if(imgPart)return NextResponse.json({ok:true,demo:false,reply:parts.map((x:any)=>x.text||"").join("").trim()||"Here is your image.",model,image:{mime:imgPart.inlineData.mimeType||"image/png",data:imgPart.inlineData.data}});
    lastImgErr="no image returned";
   }catch(e:any){lastImgErr=e?.name==="AbortError"?"timeout":"network";}
  }
  for(const model of ["imagen-4.0-fast-generate-001","imagen-4.0-generate-001","imagen-3.0-generate-002"]){
   try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),55000);
    const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:predict`,{method:"POST",signal:ctrl.signal,headers:{"content-type":"application/json","x-goog-api-key":key},body:JSON.stringify({instances:[{prompt:imgPrompt}],parameters:{sampleCount:1,aspectRatio:"1:1"}})});
    clearTimeout(t); if(!res.ok){lastImgErr=`Imagen ${res.status}`;continue;}
    const data=await res.json(); const pred=data?.predictions?.[0];
    if(pred?.bytesBase64Encoded)return NextResponse.json({ok:true,demo:false,reply:"Here is your image.",model,image:{mime:pred.mimeType||"image/png",data:pred.bytesBase64Encoded}});
    lastImgErr="no image returned";
   }catch(e:any){lastImgErr=e?.name==="AbortError"?"timeout":"network";}
  }
  try{const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),55000);
   const res=await fetch(`https://image.pollinations.ai/prompt/${encodeURIComponent(imgPrompt)}?width=1024&height=1024&nologo=true&model=flux`,{signal:ctrl.signal});
   clearTimeout(t);
   if(res.ok){const buf=Buffer.from(await res.arrayBuffer());
    if(buf.length>5000)return NextResponse.json({ok:true,demo:false,reply:"Here is your image.",model:"BharatAI Imagine",image:{mime:res.headers.get("content-type")||"image/jpeg",data:buf.toString("base64")}});}
   lastImgErr=`fallback ${res.status}`;
  }catch(e:any){lastImgErr=e?.name==="AbortError"?"timeout":"network";}
  return NextResponse.json({ok:false,error:`Image generation failed (${lastImgErr}). Please try again shortly.`},{status:502});
 }
 if(!key)return NextResponse.json({ok:true,demo:true,reply:"BharatAI is in demo mode. The owner needs to set GEMINI_API_KEY on the server."});
 const contents:any[]=[];
 for(const h of history){
  if(h&&typeof h.text==="string"&&h.text.trim())
   contents.push({role:h.role==="user"?"user":"model",parts:[{text:h.text.slice(0,8000)}]});
 }
 let liveContext=""; let liveSources:{title:string;url:string}[]=[];
 if(!image&&(mode==="news"||mode==="fact-check"||/\b(today|latest|news|trending|headline)\b/i.test(prompt))){
  try{const hs=await fetchHeadlines(/cricket/i.test(prompt)?"cricket":/business|market|sensex|nifty/i.test(prompt)?"business":/tech|ai\b/i.test(prompt)?"tech":"india",12);
   liveContext="\n\n[LIVE HEADLINES just fetched — answer ONLY from these for current facts, cite source names, do not invent beyond them]\n"+hs.map((h,i)=>`${i+1}. ${h.title} (${h.source}, ${h.publishedAt})`).join("\n");
   liveSources=hs.slice(0,6).map(h=>({title:h.source,url:h.link}));}catch{}
 }
 const parts:any[]=[{text:`[Mode: ${mode}] ${prompt.slice(0,30000)}${liveContext}`}];
 if(image)parts.push({inlineData:{mimeType:image.mime,data:image.data}});
 contents.push({role:"user",parts});
 const deep=modelPref==="Deep Think";
 const grounded=!image&&(mode==="news"||mode==="fact-check"||/\b(today|latest|news|trending|price|score|weather)\b/i.test(prompt));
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
 return NextResponse.json({ok:false,error:`BharatAI is busy right now (${lastErr}). Please try again shortly.`},{status:502});
}
