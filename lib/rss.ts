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
 const stop=new Set("the a an and or of to in on for with as at by from is are was were be this that india indian says said after over under new live".split(" "));
 const counts=new Map<string,{topic:string;mentions:number;sources:Set<string>}>();
 for(const h of headlines){const words=h.title.replace(/[^A-Za-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>2&&!stop.has(w.toLowerCase()));
  const phrases=new Set<string>();for(let i=0;i<words.length-1;i++)phrases.add(words[i]+" "+words[i+1]);words.forEach(w=>phrases.add(w));
  phrases.forEach(p=>{const k=p.toLowerCase();const cur=counts.get(k)||{topic:p,mentions:0,sources:new Set<string>()};cur.mentions++;cur.sources.add(h.source);counts.set(k,cur);});}
 return Array.from(counts.values()).filter(x=>x.mentions>1).sort((a,b)=>b.mentions-a.mentions).slice(0,20).map((x,i)=>({rank:i+1,topic:x.topic,mentions:x.mentions,sources:Array.from(x.sources).slice(0,4)}));}
