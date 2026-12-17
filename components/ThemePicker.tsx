"use client";
import { useEffect, useState } from "react";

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
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.dataset.theme = t.id;
  root.style.colorScheme = t.id === "clean-light" ? "light" : "dark";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.bg);
  try { localStorage.setItem("bharatx-theme-v2", t.id); } catch {}
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}

/** Theme picker — Settings > Appearance only (never in headers). */
export default function ThemePicker() {
  const [theme, setTheme] = useState("clean-light");
  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (current && THEMES.some((t) => t.id === current)) setTheme(current);
  }, []);
  return (
    <section className="card appearance-card" id="appearance" style={{ marginBottom: 16 }}>
      <h2>Appearance</h2>
      <h3 className="appearance-sub">Theme</h3>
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
