"use client";
import { useId } from "react";

/**
 * BharatX X mark v5 — premium twin-blade.
 * One bold saffron falling blade with a metallic facet fold (light
 * facet + deep facet), chamfered sharp cuts and a gloss edge; two
 * gold rising shards with pointed inner tips woven underneath it,
 * so the X reads as interlocking blades with real depth. A small
 * diamond core with a bright centre is the memorable signature.
 * Saffron-gold only — no tricolor, not a plain letter X.
 */
export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const light = `bxL${uid}`, deep = `bxD${uid}`, goldUp = `bxU${uid}`, goldLow = `bxW${uid}`;
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={light} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#fff0c2" />
          <stop offset="42%" stopColor="#ffb35c" />
          <stop offset="100%" stopColor="#ff9933" />
        </linearGradient>
        <linearGradient id={deep} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#ff8a2a" />
          <stop offset="55%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
        <linearGradient id={goldUp} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="58%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id={goldLow} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="55%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
      {/* Rising gold shards, woven under the falling blade */}
      <path className="bx-blade bx-shard-low" fill={`url(#${goldLow})`} d="M20 114 L50 114 L60 70 L34 88 Z" />
      <path className="bx-blade bx-shard-up" fill={`url(#${goldUp})`} d="M70 6 L100 6 L86 32 L60 50 Z" />
      {/* Falling saffron blade: light facet + deep facet = metallic fold */}
      <path className="bx-blade bx-facet-light" fill={`url(#${light})`} d="M22 6 L34 6 L86 114 L74 114 L16 12 Z" />
      <path className="bx-blade bx-facet-deep" fill={`url(#${deep})`} d="M34 6 L46 6 L104 108 L98 114 L86 114 Z" />
      {/* Gloss edge along the light facet */}
      <path className="bx-gloss" d="M26 18 L78 104" fill="none" stroke="#fff7e0" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
      {/* Diamond core signature */}
      <g className="bx-core">
        <path d="M60 51 L69 60 L60 69 L51 60 Z" fill="#140b02" stroke="#fbbf24" strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="60" cy="60" r="2.8" fill="#fde68a" />
      </g>
    </svg>
  );
}

/** Bharat + unique X mark wordmark. target="primary" = splash landing. */
export function Wordmark({ className = "", target = false }: { className?: string; target?: boolean | "primary" }) {
  const attr = target ? { "data-splash-target": target === "primary" ? "primary" : "" } : {};
  return (
    <span className={`bx-wordmark ${className}`} aria-label="BharatX" {...attr}>
      <span className="bx-word">Bharat</span>
      <BharatXMark />
    </span>
  );
}
