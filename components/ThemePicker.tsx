"use client";
// Black only (owner direction 20 Dec): theme switching removed.
// Kept as a stub so old imports never break; renders nothing.
export const THEMES = [
 { id: "bharat-black", name: "Black", bg: "#000000", accent: "#d4af37" },
] as const;
export function applyTheme(_id?: string) {
 const root = document.documentElement;
 root.dataset.theme = "bharat-black";
 root.style.colorScheme = "dark";
 try { localStorage.removeItem("bharatx-theme-v6"); } catch {}
}
export default function ThemePicker() { return null; }
