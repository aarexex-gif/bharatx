"use client";
import { useEffect, useRef, useState } from "react";

export const THEMES = [
  { id: "clean-light", name: "Clean Light", bg: "#ffffff", accent: "#f97316" },
  { id: "bharat-black", name: "Bharat Black", bg: "#000000", accent: "#ff9933" },
  { id: "dim-blue", name: "Dim Blue", bg: "#15202b", accent: "#1d9bf0" },
  { id: "saffron", name: "Saffron", bg: "#1a1207", accent: "#ff9933" },
  { id: "emerald", name: "Emerald", bg: "#071a12", accent: "#10b981" },
  { id: "royal-purple", name: "Royal Purple", bg: "#150a24", accent: "#a855f7" },
  { id: "rose", name: "Rose", bg: "#1f0a12", accent: "#f43f5e" },
  { id: "high-contrast", name: "High Contrast", bg: "#000000", accent: "#ffff00" },
] as const;

export function applyTheme(id: string) {
  document.documentElement.dataset.theme = id;
  try { localStorage.setItem("bharatx-theme-v2", id); } catch {}
}

/** Compact picker for the header — custom popover, no native select. */
export function ThemeSelect() {
  const [theme, setTheme] = useState("clean-light");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const saved = (() => { try { return localStorage.getItem("bharatx-theme-v2"); } catch { return null; } })();
    if (saved && THEMES.some((t) => t.id === saved)) { setTheme(saved); applyTheme(saved); }
  }, []);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open ]);
  const current = THEMES.find((t) => t.id === theme) || THEMES[0];
  return (
    <div className="theme-menu" ref={ref}>
      <button className="theme-btn" aria-haspopup="listbox" aria-expanded={open} aria-label="Theme"
        onClick={() => setOpen((v) => !v)}>
        <span className="theme-dot" style={{ background: current.accent }} />
        <span className="theme-btn-name">{current.name}</span>
        <svg className={"theme-chev" + (open ? " open" : "")} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="theme-pop" role="listbox" aria-label="Choose theme">
          {THEMES.map((t) => (
            <button key={t.id} role="option" aria-selected={theme === t.id}
              className={"theme-opt" + (theme === t.id ? " active" : "")}
              onClick={() => { setTheme(t.id); applyTheme(t.id); setOpen(false); }}>
              <span className="theme-swatch sm" style={{ background: t.bg, borderColor: t.accent }}>
                <span style={{ background: t.accent }} />
              </span>
              <span className="theme-opt-name">{t.name}</span>
              {theme === t.id && <span className="theme-check" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Full picker for Settings. */
export default function ThemePicker() {
  const [theme, setTheme] = useState("clean-light");
  useEffect(() => {
    const saved = (() => { try { return localStorage.getItem("bharatx-theme-v2"); } catch { return null; } })();
    if (saved) setTheme(saved);
  }, []);
  return (
    <section className="card" style={{ marginBottom: 16 }}>
      <h2>Theme</h2>
      <p className="muted">Clean, professional themes. Your choice is saved on this device.</p>
      <div className="theme-grid">
        {THEMES.map((t) => (
          <button key={t.id} className={"theme-card" + (theme === t.id ? " active" : "")}
            onClick={() => { setTheme(t.id); applyTheme(t.id); }} aria-pressed={theme === t.id}>
            <span className="theme-swatch" style={{ background: t.bg, borderColor: t.accent }}>
              <span style={{ background: t.accent }} />
            </span>
            {t.name}{theme === t.id ? " ✓" : ""}
          </button>
        ))}
      </div>
    </section>
  );
}
