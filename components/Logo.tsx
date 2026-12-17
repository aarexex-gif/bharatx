"use client";
import { useId } from "react";

/**
 * BharatX identity — Jatayu, THE BIRD ONLY, built purely in code.
 * No image file, no X, no lightning, no box/tile/mask/background.
 * Layered SVG feathers form the wing; CSS animates the wing group
 * flapping around the shoulder pivot and the body bobbing, continuously,
 * wherever the bird sits — sidebar, top bar, drawer, login, splash.
 * "Bharat" appears only below the bird in the desktop sidebar.
 */

// Primary flight feathers fanning from the shoulder (150,148).
const PRIMARIES = [
  { r: -80, s: 0.92, f: "gold" },
  { r: -70, s: 1.04, f: "cyan" },
  { r: -60, s: 1.14, f: "gold" },
  { r: -50, s: 1.2, f: "deep" },
  { r: -40, s: 1.2, f: "gold" },
  { r: -30, s: 1.14, f: "cyan" },
  { r: -20, s: 1.04, f: "gold" },
  { r: -10, s: 0.92, f: "deep" },
  { r: 0, s: 0.78, f: "gold" },
];
// Shorter covert feathers layered over the primaries.
const COVERTS = [
  { r: -66, s: 0.58, f: "deep" },
  { r: -54, s: 0.66, f: "gold" },
  { r: -42, s: 0.7, f: "cyan" },
  { r: -30, s: 0.68, f: "gold" },
  { r: -18, s: 0.6, f: "deep" },
  { r: -7, s: 0.5, f: "gold" },
];

export function JatayuBird({ className = "" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (n: string) => `url(#bx-${n}-${uid})`;
  return (
    <svg
      className={`bx-bird-svg ${className}`}
      viewBox="0 0 240 240"
      role="img"
      aria-label="BharatX"
      focusable="false"
    >
      <defs>
        <linearGradient id={`bx-gold-${uid}`} x1="0" y1="1" x2="0.35" y2="0">
          <stop offset="0" stopColor="#4a1e00" />
          <stop offset="0.38" stopColor="#b45309" />
          <stop offset="0.72" stopColor="#d97706" />
          <stop offset="1" stopColor="#fbbf24" />
        </linearGradient>
        <linearGradient id={`bx-cyan-${uid}`} x1="0" y1="1" x2="0.35" y2="0">
          <stop offset="0" stopColor="#082f49" />
          <stop offset="0.45" stopColor="#155e75" />
          <stop offset="0.8" stopColor="#0891b2" />
          <stop offset="1" stopColor="#67e8f9" />
        </linearGradient>
        <linearGradient id={`bx-deep-${uid}`} x1="0" y1="1" x2="0.35" y2="0">
          <stop offset="0" stopColor="#2e1065" />
          <stop offset="0.55" stopColor="#581c87" />
          <stop offset="1" stopColor="#a21caf" />
        </linearGradient>
        <linearGradient id={`bx-body-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbbf24" />
          <stop offset="0.35" stopColor="#d97706" />
          <stop offset="0.75" stopColor="#b45309" />
          <stop offset="1" stopColor="#9a2a00" />
        </linearGradient>
        {/* One feather, pointing up from its base at 0,0 */}
        <path
          id={`bx-feather-${uid}`}
          d="M0,0 C-9,-28 -12,-68 -8,-108 C-5,-130 -2,-145 1,-154 C4,-130 7,-102 8,-68 C8,-34 4,-12 0,0 Z"
        />
        <path
          id={`bx-feather-line-${uid}`}
          d="M-1,-8 C-5,-52 -6,-102 -3,-142"
          fill="none"
          stroke="rgba(60,20,0,.45)"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </defs>

      <g className="bx-bird-all">
        {/* Tail feathers, sweeping down-left */}
        <g className="bx-bird-tail">
          <use href={`#bx-feather-${uid}`} transform="translate(140,206) rotate(132) scale(.72)" fill={g("deep")} />
          <use href={`#bx-feather-${uid}`} transform="translate(148,212) rotate(116) scale(.78)" fill={g("gold")} />
          <use href={`#bx-feather-${uid}`} transform="translate(156,214) rotate(100) scale(.68)" fill={g("cyan")} />
        </g>

        {/* THE WING — flaps around the shoulder pivot (150,148) */}
        <g className="bx-bird-wing">
          {PRIMARIES.map((p, i) => (
            <g key={`p${i}`} transform={`translate(150,148) rotate(${p.r}) scale(${p.s})`}>
              <use href={`#bx-feather-${uid}`} fill={g(p.f)} stroke="rgba(40,10,0,.35)" strokeWidth="1.4" />
              <use href={`#bx-feather-line-${uid}`} />
            </g>
          ))}
          {COVERTS.map((p, i) => (
            <g key={`c${i}`} transform={`translate(152,150) rotate(${p.r}) scale(${p.s * 0.85},${p.s})`}>
              <use href={`#bx-feather-${uid}`} fill={g(p.f)} stroke="rgba(40,10,0,.3)" strokeWidth="1.6" opacity=".96" />
            </g>
          ))}
          {/* Shoulder covert cap */}
          <path
            d="M126,162 Q136,126 160,120 Q178,124 178,144 Q174,166 150,170 Q132,170 126,162 Z"
            fill={g("body")}
            stroke="rgba(60,20,0,.35)"
            strokeWidth="1.4"
          />
          <path d="M136,152 Q148,134 166,132" fill="none" stroke="rgba(255,240,200,.75)" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Body / chest */}
        <path
          className="bx-bird-chest"
          d="M144,142 Q172,150 174,182 Q174,212 152,230 Q134,212 134,180 Q134,156 144,142 Z"
          fill={g("body")}
          stroke="rgba(60,20,0,.35)"
          strokeWidth="1.4"
        />
        <path d="M140,166 Q150,176 160,166 Q168,176 172,168 M140,186 Q150,196 160,186 Q168,194 171,188 M144,206 Q152,214 161,206" fill="none" stroke="rgba(120,40,0,.5)" strokeWidth="3" strokeLinecap="round" />

        {/* Head, facing right, hooked beak */}
        <g className="bx-bird-head">
          <path
            d="M148,148 L141,122 L154,105 L180,99 L197,111 L201,130 L191,149 L167,156 Q154,154 148,148 Z"
            fill={g("body")}
            stroke="rgba(60,20,0,.35)"
            strokeWidth="1.4"
          />
          {/* Crest feathers */}
          <path d="M156,110 Q142,98 130,100 Q144,112 150,124 Z" fill={g("gold")} />
          <path d="M162,103 Q152,90 140,90 Q152,102 157,113 Z" fill={g("deep")} />
          {/* Beak */}
          <path
            d="M191,113 Q208,117 217,129 Q205,129 200,137 Q202,149 194,155 Q195,141 189,129 Q187,120 191,113 Z"
            fill={g("gold")}
            stroke="rgba(60,20,0,.4)"
            strokeWidth="1.4"
          />
          {/* Brow + eye */}
          <path d="M170,116 L193,121" fill="none" stroke="#5a2400" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="183" cy="124" r="4.6" fill="#1a0d00" />
          <circle cx="185" cy="122" r="1.6" fill="#fbbf24" />
          {/* Cheek feather lines */}
          <path d="M156,140 L168,148 L158,150 L172,156" fill="none" stroke="rgba(120,40,0,.55)" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  return (
    <span className={`bx-bird ${className}`} role="img" aria-label="BharatX">
      <JatayuBird />
    </span>
  );
}

/** Bird only. Sidebar variant adds "Bharat" below the bird. */
export function Wordmark({
  className = "",
  target = false,
  sidebar = false,
}: {
  className?: string;
  target?: boolean | "primary";
  sidebar?: boolean;
}) {
  const attr = target ? { "data-splash-target": target === "primary" ? "primary" : "" } : {};
  if (sidebar) {
    return (
      <span className={`bx-sidebar-brand ${className}`} aria-label="BharatX" {...attr}>
        <BharatXMark className="bx-mark bx-mark-side" />
        <span className="bx-bharat">Bharat</span>
      </span>
    );
  }
  return (
    <span className={`bx-wordmark ${className}`} aria-label="BharatX" {...attr}>
      <BharatXMark />
    </span>
  );
}
