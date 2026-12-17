"use client";
import { useEffect, useRef, useState } from "react";
type Msg = { role: "user" | "ai"; text: string; img?: string; model?: string; sources?: {title:string;url:string}[] };
const MODES: [string, string][] = [["chat","Chat"],["write","Write"],["image","Imagine"],["code","Code"],["math","Maths"],["translate","Translate"],["news","News"],["fact-check","Fact-check"],["summarise","Summarise"],["career","Career"]];
const SUGGESTIONS = ["SIP samjhao simple Hindi me","Ek viral thread likho India startups par","Translate to Tamil: Good morning, how are you?","Python me palindrome code likho","Aaj ke trending news simple me samjhao","Mere liye ek cool profile bio likho"];
export default function AI() {
  const [prompt, setPrompt] = useState(""); const [mode, setMode] = useState("chat");
  const [model, setModel] = useState("Auto"); const [priv, setPriv] = useState(false);
  const [usage, setUsage] = useState(0); const [showUsage, setShowUsage] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false); const [modelOpen, setModelOpen] = useState(false);
  const [fileName, setFileName] = useState(""); const [fileText, setFileText] = useState("");
  const [img, setImg] = useState<{ mime: string; data: string; url: string } | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false); const [listening, setListening] = useState(false);
  const endRef = useRef<HTMLDivElement>(null); const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { try { const s = localStorage.getItem("bharatai-history"); if (s) { const p = JSON.parse(s); if (Array.isArray(p)) setMsgs(p.filter((m: Msg) => m.text && !m.text.startsWith("Namaste! Main BharatAI")).slice(-40)); } setUsage(Number(localStorage.getItem("bharatai-usage") || 0)); } catch {} }, []);
  useEffect(() => { if (!priv) { try { localStorage.setItem("bharatai-history", JSON.stringify(msgs.slice(-40).map(({ role, text }) => ({ role, text })))); } catch {} } endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy, priv]);
  async function ask(text?: string) {
    const q = (text ?? prompt).trim(); if ((!q && !img && !fileText) || busy) return;
    const full = [fileText ? `[Uploaded file: ${fileName}]\n${fileText.slice(0, 8000)}` : "", q || "Is image ko samjhao."].filter(Boolean).join("\n\n");
    const history = msgs.slice(-12).map(({ role, text }) => ({ role, text }));
    setMsgs(m => [...m, { role: "user", text: q || fileName || "Image", img: img?.url }]);
    setPrompt(""); setBusy(true);
    const u = usage + 1; setUsage(u); try { localStorage.setItem("bharatai-usage", String(u)); } catch {}
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 55000);
      const r = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: full, mode, model, history, image: img ? { mime: img.mime, data: img.data } : undefined }), signal: ctrl.signal });
      clearTimeout(t); const d = await r.json().catch(() => ({}));
      setMsgs(m => [...m, { role: "ai", text: d.reply || d.error || "BharatAI abhi reply nahi de paya. Dobara try karo.", model: d.model, sources: d.sources }]);
    } catch { setMsgs(m => [...m, { role: "ai", text: "Connection slow hai. Dobara try karo." }]); }
    setImg(null); setFileText(""); setFileName(""); setBusy(false);
  }
  function onFile(f: File | undefined) {
    setPlusOpen(false); if (!f) return;
    if (f.type.startsWith("image/")) {
      if (f.size > 4_000_000) { alert("Image 4MB se chhoti rakho."); return; }
      const rd = new FileReader(); rd.onload = () => { const url = String(rd.result); setImg({ mime: f.type, data: url.split(",")[1] || "", url }); setFileName(f.name); }; rd.readAsDataURL(f);
    } else {
      f.text().then(t => { setFileText(t); setFileName(f.name); }).catch(() => alert("Ye file read nahi hui. .txt try karo."));
    }
  }
  function voice() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setMsgs(m => [...m, { role: "ai", text: "Voice input is browser me supported nahi hai. Chrome try karo." }]); return; }
    const rec = new SR(); rec.lang = "hi-IN"; rec.interimResults = false;
    rec.onresult = (e: any) => { const t = e.results?.[0]?.[0]?.transcript || ""; if (t) ask(t); };
    rec.onend = () => setListening(false); rec.onerror = () => setListening(false);
    setListening(true); rec.start();
  }
  function newChat() { setMsgs([]); setPrompt(""); setImg(null); setFileText(""); setFileName(""); try { localStorage.removeItem("bharatai-history"); } catch {} }
  const empty = msgs.length === 0;
  return (
    <main className="ai-page">
      <div className="ai-topbar">
        <div className="ai-top-left">
          <button className="ai-icon-btn" aria-label="Chat history" title="History" onClick={() => document.querySelector(".ai-thread")?.scrollTo({ top: 0, behavior: "smooth" })}>▦</button>
          <button className="ai-icon-btn" aria-label="New chat" title="New chat" onClick={newChat}>✎</button>
          <span className="ai-brand">BharatAI</span>
        </div>
        <div className="ai-top-right">
          <button className="ai-top-link" onClick={() => setShowUsage(v => !v)} aria-expanded={showUsage}>▥ Usage</button>
          <button className={"ai-top-link" + (priv ? " on" : "")} onClick={() => setPriv(v => !v)} aria-pressed={priv}>◌ {priv ? "Private on" : "Private"}</button>
        </div>
      </div>
      {showUsage && <div className="ai-usage card"><b>Usage</b><p className="muted">Is device par {usage} BharatAI requests. Free plan me BharatAI sabke liye hai; Premium me zyada usage aur faster replies.</p></div>}
      {priv && <p className="ai-private-note">Private mode: ye chat is device par save nahi hogi.</p>}
      <div className="ai-thread">
        {empty && <>
          <h1 className="ai-hero">What should we explore?</h1>
          <div className="ai-suggestions">{SUGGESTIONS.map(s => <button key={s} type="button" onClick={() => ask(s)}>{s}</button>)}</div>
        </>}
        {msgs.map((m, i) => (
          <div key={i} className={"ai-msg " + m.role}>
            {m.img && <img src={m.img} alt="Uploaded" className="ai-msg-img" />}
            <div>{m.text}</div>
            {m.sources&&m.sources.length>0&&<div className="ai-sources">Sources: {m.sources.map((s,j)=>(<span key={j}><a href={s.url} target="_blank" rel="noreferrer">{s.title||s.url}</a>{j<m.sources!.length-1?" · ":""}</span>))}</div>}
            {m.model&&<div className="ai-model-tag">BharatAI · {m.model.includes("pro")?"Deep":m.model.includes("2.5-flash")?"Smart":"Fast"}</div>}
            {m.role === "ai" && <div className="ai-msg-actions">
              <button onClick={() => navigator.clipboard?.writeText(m.text)}>Copy</button>
              <button onClick={() => { try { const u = new SpeechSynthesisUtterance(m.text.slice(0, 600)); u.lang = "hi-IN"; speechSynthesis.speak(u); } catch {} }}>Listen</button>
              <button onClick={() => ask("Isi jawab ko aur simple me samjhao: " + m.text.slice(0, 500))}>Simplify</button>
            </div>}
          </div>
        ))}
        {busy && <div className="ai-msg ai ai-thinking"><span /><span /><span /> BharatAI soch raha hai…</div>}
        <div ref={endRef} />
      </div>
      <div className="ai-composer-wrap">
        <div className="ai-modes" role="tablist" aria-label="BharatAI mode">
          {MODES.map(([v, l]) => <button key={v} role="tab" aria-selected={mode === v} className={mode === v ? "active" : ""} onClick={() => setMode(v)}>{l}</button>)}
        </div>
        {(fileName || img) && <div className="ai-file-chip">{img && <img src={img.url} alt="" />}<span>{fileName}</span><button aria-label="Remove file" onClick={() => { setImg(null); setFileText(""); setFileName(""); }}>×</button></div>}
        <div className="ai-composer">
          <textarea rows={2} placeholder="Ask anything" value={prompt} aria-label="Ask BharatAI anything"
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(); } }} />
          <div className="ai-composer-bar">
            <div className="ai-plus-wrap">
              <button className="ai-plus" aria-label="Add file or skill" aria-expanded={plusOpen} onClick={() => { setPlusOpen(v => !v); setModelOpen(false); }}>+</button>
              {plusOpen && <div className="ai-pop ai-pop-left">
                <button onClick={() => fileRef.current?.click()}>⇪&nbsp; Upload a file</button>
                <button onClick={() => { setMode("image"); setPlusOpen(false); setPrompt("Image prompt banao: "); }}>✦&nbsp; Imagine image</button>
                <button onClick={() => { setMode("fact-check"); setPlusOpen(false); }}>✓&nbsp; Fact-check skill</button>
                <button onClick={() => { setMode("write"); setPlusOpen(false); }}>✎&nbsp; Write post / thread</button>
              </div>}
            </div>
            <input ref={fileRef} type="file" accept="image/*,.txt,.md,.csv,.json" hidden onChange={e => onFile(e.target.files?.[0])} />
            <div className="ai-composer-right">
              <div className="ai-plus-wrap">
                <button className="ai-model-btn" aria-expanded={modelOpen} onClick={() => { setModelOpen(v => !v); setPlusOpen(false); }}>{model} <span aria-hidden="true">⌄</span></button>
                {modelOpen && <div className="ai-pop ai-pop-right">
                  {[["Auto","Best model khud chune"],["Fast","Turant jawab"],["Deep Think","Gehra soch kar jawab"]].map(([m, d]) => (
                    <button key={m} onClick={() => { setModel(m); setModelOpen(false); }}><b>{m}</b><small>{d}</small></button>
                  ))}
                  <a href="/pricing">Premium — zyada BharatAI usage →</a>
                </div>}
              </div>
              {(prompt.trim() || img || fileText)
                ? <button className="ai-send" aria-label="Send" disabled={busy} onClick={() => ask()}>↑</button>
                : <button className={"ai-voice" + (listening ? " listening" : "")} aria-label="Voice input" onClick={voice}><span className="ai-voice-bars"><i /><i /><i /><i /></span></button>}
            </div>
          </div>
        </div>
        <p className="ai-disclaimer">BharatAI galti kar sakta hai — important cheezein verify karo. Chat memory is device par rehti hai; Private mode me save nahi hoti. Image/video generation Soon.</p>
      </div>
    </main>
  );
}
