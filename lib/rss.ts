export type Headline={title:string;link:string;source:string;publishedAt:string;category:string};
const FEEDS:Record<string,string>={india:"https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en",world:"https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-IN&gl=IN&ceid=IN:en",business:"https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-IN&gl=IN&ceid=IN:en",tech:"https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-IN&gl=IN&ceid=IN:en",cricket:"https://news.google.com/rss/search?q=cricket+India&hl=en-IN&gl=IN&ceid=IN:en",entertainment:"https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=en-IN&gl=IN&ceid=IN:en"};
function decode(s:string){return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").trim();}
function tag(block:string,name:string){const m=block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`,"i"));return m?decode(m[1]):"";}
export async function fetchHeadlines(category="india",limit=25):Promise<Headline[]>{
 const url=FEEDS[category]||FEEDS.india;
 const res=await fetch(url,{headers:{"user-agent":"BharatX/0.1 (+https://github.com/aarexex-gif/bharatx)"},next:{revalidate:300}});
 if(!res.ok) throw new Error(`RSS ${res.status}`);
 const xml=await res.text();const items=xml.match(/<item>[\s\S]*?<\/item>/gi)||[];
 return items.slice(0,limit).map(b=>{const raw=tag(b,"title");const parts=raw.split(" - ");const source=tag(b,"source")||(parts.length>1?parts[parts.length-1]:"Google News");
 return{title:parts.length>1?parts.slice(0,-1).join(" - "):raw,link:tag(b,"link"),source,publishedAt:tag(b,"pubDate"),category};}).filter(h=>h.title&&h.link);}
export function trendingTopics(headlines:Headline[]){
 const stop=new Set(("the a an and or of to in on for with as at by from is are was were be been being this that these those it its into over under after before during between through about against within without upon per via than then so such no not only also more most other some any each all both few own same too very can will just should now new live latest update updates breaking watch video photos photo news today yesterday tomorrow says said say told according reports report reportedly amid ahead despite following gets get got make makes made take takes took come comes came go goes went see sees look looks know think way ways thing things year years day days time people man woman men women first last big small high low top best good bad great india indian").split(" "));
 const counts=new Map<string,{topic:string;mentions:number;sources:Set<string>;score:number}>();
 const add=(raw:string,source:string,score:number)=>{
   const topic=raw.replace(/\s+/g," ").trim();
   if(topic.length<3) return;
   const words=topic.toLowerCase().split(" ");
   if(words.every(w=>stop.has(w))) return;
   if(words.some(w=>stop.has(w)&&w.length<=3)) return;
   const k=topic.toLowerCase();
   const cur=counts.get(k)||{topic,mentions:0,sources:new Set<string>(),score:0};
   cur.mentions++;cur.sources.add(source);cur.score+=score;counts.set(k,cur);
 };
 for(const h of headlines){
   const title=h.title.replace(/['’]s\b/g,"");
   const seen=new Set<string>();
   const proper=title.match(/\b(?:[A-Z][a-z]+|[A-Z]{2,})(?:\s+(?:[A-Z][a-z]+|[A-Z]{2,}|of|the|and)){0,3}\b/g)||[];
   for(const phrase of proper){
     const clean=phrase.replace(/\s+(of|the|and)$/i,"").trim();
     const words=clean.split(" ");
     if(words.length===1&&(stop.has(words[0].toLowerCase())||words[0].length<4)) continue;
     if(title.startsWith(clean+" ")&&words.length===1) continue;
     const k=clean.toLowerCase(); if(seen.has(k))continue; seen.add(k);
     add(clean,h.source,words.length>1?3:2);
   }
   const words=title.replace(/[^A-Za-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>=5&&!stop.has(w.toLowerCase()));
   for(let i=0;i<words.length-1;i++){
     const bg=words[i]+" "+words[i+1]; const k=bg.toLowerCase();
     if(seen.has(k))continue; seen.add(k); add(bg,h.source,1);
   }
 }
 return Array.from(counts.values())
  .filter(x=>x.mentions>1&&x.sources.size>1)
  .sort((a,b)=>b.score-a.score||b.mentions-a.mentions)
  .filter((x,i,arr)=>!arr.slice(0,i).some(y=>y.topic.toLowerCase().includes(x.topic.toLowerCase())||x.topic.toLowerCase().includes(y.topic.toLowerCase())))
  .slice(0,20).map((x,i)=>({rank:i+1,topic:x.topic,mentions:x.mentions,sources:Array.from(x.sources).slice(0,4)}));}
