"use client";

import { useId } from "react";

/**
 * BharatX mark — original geometric vector identity.
 * Three swept wing blades form the upper-left arm of the X, a faceted
 * eagle head sits at the crossing, a lightning bolt forms the rising
 * diagonal, and a cyan blade completes the lower-right arm.
 * Inspired by the owner's eagle/lightning direction, drawn from scratch
 * as clean SVG so it stays sharp from favicon to splash screen.
 */
export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const tile = `bxTile${uid}`;
  const gold = `bxGold${uid}`;
  const bolt = `bxBolt${uid}`;
  const cyan = `bxCyan${uid}`;
  return (
    <svg className={className} viewBox="0 0 128 128" role="img" aria-label="BharatX" focusable="false">
      <defs>
        <linearGradient id={tile} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1b30" />
          <stop offset="0.55" stopColor="#06101c" />
          <stop offset="1" stopColor="#030912" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="0.45" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={bolt} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb020" />
          <stop offset="0.55" stopColor="#ff7a00" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id={cyan} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>

      <rect className="bx-tile" x="1" y="1" width="126" height="126" rx="27" fill={`url(#${tile})`} />
      <rect x="1.75" y="1.75" width="124.5" height="124.5" rx="26.25" fill="none" stroke="rgba(255,255,255,.09)" strokeWidth="1.5" />

      {/* Lower-right arm of the X */}
      <path className="bx-arm" d="M70 74 L106 112 H79 L54 83 Z" fill={`url(#${cyan})`} />
      <path className="bx-arm-facet" d="M70 74 L89 93 L79 112 L54 83 Z" fill="#0ea5b7" opacity=".72" />

      {/* Eagle wing: three swept blades, upper-left arm of the X */}
      <path className="bx-wing bx-wing-1" d="M64 55 L14 14 L32 20 L60 41 Z" fill={`url(#${gold})`} />
      <path className="bx-wing bx-wing-2" d="M59 64 L10 40 L28 40 L57 53 Z" fill="#f59e0b" />
      <path className="bx-wing bx-wing-3" d="M57 74 L20 64 L37 57 L57 63 Z" fill="#d97706" />

      {/* Tail base, lower-left */}
      <path className="bx-tail" d="M55 80 L25 112 H50 L67 89 Z" fill="#9a3412" />

      {/* Lightning bolt: the rising diagonal */}
      <path className="bx-bolt" d="M89 14 L55 64 H68 L42 114 L92 54 H78 L104 14 Z" fill={`url(#${bolt})`} />

      {/* Faceted eagle head at the crossing */}
      <g className="bx-head">
        <path d="M54 50 L64 38 L76 40 L86 47 L95 53 L85 56 L89 63 L78 61 L75 69 L63 66 L57 58 Z" fill={`url(#${gold})`} />
        <path d="M54 50 L64 38 L68 52 L57 58 Z" fill="#d97706" />
        <path d="M86 47 L95 53 L85 56 L89 63 L78 61 L82 52 Z" fill="#fef3c7" />
        <path d="M71.5 49.5 L78.5 48.3" stroke="#06101c" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Bharat + original eagle-lightning X wordmark. */
export function Wordmark({ className = "", target = false }: { className?: string; target?: boolean | "primary" }) {
  const attr = target ? { "data-splash-target": target === "primary" ? "primary" : "" } : {};
  return (
    <span className={`bx-wordmark ${className}`} aria-label="BharatX" {...attr}>
      <span className="bx-word">Bharat</span>
      <BharatXMark />
    </span>
  );
}
