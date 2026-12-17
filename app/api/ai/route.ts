import {NextRequest,NextResponse} from "next/server";
export const maxDuration=60;
const MODELS=["gemini-flash-lite-latest","gemini-3.1-flash-lite","gemini-2.5-flash"];
const SYSTEM=`You are BharatAI, the AI assistant inside BharatX (India-first social platform), like Grok in X / ChatGPT.
You can do everything: general chat, answer questions, write posts/threads/articles/captions, image prompts, code (any language, with explanation), maths step-by-step, translate between English/Hindi and all Indian languages (Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese, Urdu), explain news/trending topics, fact-check claims, summarise, brainstorm, career/resume help, study help.
Reply in the user's language (Hindi/Hinglish/English/regional). Be helpful, clear, well-formatted with headings/bullets/code blocks when useful.
Never promise earnings, gambling outcomes or guaranteed income. For medical/legal/financial topics give general info and suggest a professional.`;
export async function POST(req:NextRequest){
 const body=await req.json().catch(()=>({}));
 const prompt=typeof body.prompt==="string"?body.prompt.trim():"";
 const mode=typeof body.mode==="string"?body.mode:"chat";
 const history=Array.isArray(body.history)?body.history.slice(-12):[];
 const modelPref=typeof body.model==="string"?body.model:"Auto";
 const image=(body.image&&typeof body.image.data==="string"&&typeof body.image.mime==="string"&&body.image.mime.startsWith("image/")&&body.image.data.length<5500000)?body.image:null;
 if(!prompt)return NextResponse.json({ok:false,error:"Pehle kuch likho, phir Send dabao."},{status:400});
 const key=process.env.GEMINI_API_KEY;
 if(!key)return NextResponse.json({ok:true,demo:true,reply:"BharatAI demo mode me hai. Owner ko server par GEMINI_API_KEY set karna hoga."});
 const contents:any[]=[];
 for(const h of history){
  if(h&&typeof h.text==="string"&&h.text.trim())
   contents.push({role:h.role==="user"?"user":"model",parts:[{text:h.text.slice(0,4000)}]});
 }
 const parts:any[]=[{text:`[Mode: ${mode}] ${prompt.slice(0,12000)}`}];
 if(image)parts.push({inlineData:{mimeType:image.mime,data:image.data}});
 contents.push({role:"user",parts});
 let lastErr="";
 const order=modelPref==="Deep Think"?["gemini-2.5-flash",...MODELS]:MODELS;
 for(const model of order){
  try{
   const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),30000);
   const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{
    method:"POST",signal:ctrl.signal,
    headers:{"content-type":"application/json","x-goog-api-key":key},
    body:JSON.stringify({systemInstruction:{parts:[{text:SYSTEM}]},contents,
     generationConfig:{temperature:modelPref==="Deep Think"?0.4:0.7,maxOutputTokens:modelPref==="Deep Think"?8192:4096}})});
   clearTimeout(t);
   if(!res.ok){lastErr=`Gemini ${res.status}`;continue;}
   const data=await res.json();
   const reply=data?.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||"").join("")||"";
   if(reply.trim())return NextResponse.json({ok:true,demo:false,reply});
   lastErr="empty reply";
  }catch(e:any){lastErr=e?.name==="AbortError"?"timeout":"network";}
 }
 return NextResponse.json({ok:false,error:`BharatAI abhi busy hai (${lastErr}). Thodi der me dobara try karo.`},{status:502});
}
