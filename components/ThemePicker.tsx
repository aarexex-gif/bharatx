"use client";
import { useEffect, useState } from "react";

export const THEMES = [
  { id: "bharat-black", name: "Bharat Black", bg: "#000000", accent: "#ff9933" },
  { id: "clean-light", name: "Clean Light", bg: "#ffffff", accent: "#e8590c" },
  { id: "dim-blue", name: "Dim Blue", bg: "#15202b", accent: "#1d9bf0" },
  { id: "saffron", name: "Saffron", bg: "#1a1207", accent: "#ff9933" },
  { id: "emerald", name: "Emerald", bg: "#071a12", accent: "#10b981" },
  { id: "royal-purple", name: "Royal Purple", bg: "#150a24", accent: "#a855f7" },
  { id: "rose", name: "Rose", bg: "#1f0a12", accent: "#f43f5e" },
  { id: "high-contrast", name: "High Contrast", bg: "#000000", accent: "#ffff00" },
] as const;

export function applyTheme(id: string) {
  document.documentElement.dataset.theme = id;
  try { localStorage.setItem("bharatx-theme", id); } catch {}
}

/** Compact picker for the header. */
export function ThemeSelect() {
  const [theme, setTheme] = useState("bharat-black");
  useEffect(() => {
    const saved = (() => { try { return localStorage.getItem("bharatx-theme"); } catch { return null; } })();
    if (saved && THEMES.some((t) => t.id === saved)) { setTheme(saved); applyTheme(saved); }
  }, []);
  return (
    <select className="theme-select" aria-label="Theme" value={theme}
      onChange={(e) => { setTheme(e.target.value); applyTheme(e.target.value); }}>
      {THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
    </select>
  );
}

/** Full picker for Settings. */
export default function ThemePicker() {
  const [theme, setTheme] = useState("bharat-black");
  useEffect(() => {
    const saved = (() => { try { return localStorage.getItem("bharatx-theme"); } catch { return null; } })();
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
