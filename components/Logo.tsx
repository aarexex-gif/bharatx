"use client";
import { useId } from "react";

/**
 * BharatX unique X mark v3 — stylish twin blades in saffron-orange to
 * amber/gold: chamfered falling blade with a glass highlight, rising
 * blade ending in a peak/arrow head (growth), refined chakra hub at the
 * crossing. No tricolor, not a plain letter X. Blade classes let the
 * splash animate the blades converging (transform/opacity only).
 */
export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const saffron = `bxS${uid}`, gold = `bxG${uid}`;
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={saffron} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe3a3" />
          <stop offset="38%" stopColor="#ffb35c" />
          <stop offset="72%" stopColor="#ff9933" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="52%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
      </defs>
      {/* Rising gold blade, lower half */}
      <path className="bx-blade bx-blade-rise" fill={`url(#${gold})`} stroke={`url(#${gold})`} strokeWidth="2" strokeLinejoin="round" d="M10 112 L36 112 L55 83 L41 69 Z" />
      {/* Peak / arrow head, upper right */}
      <path className="bx-blade bx-blade-peak" fill={`url(#${gold})`} stroke={`url(#${gold})`} strokeWidth="2" strokeLinejoin="round" d="M65 51 L83 8 L110 8 L83 63 L69 49 Z" />
      {/* Falling saffron blade, chamfered top */}
      <path className="bx-blade bx-blade-fall" fill={`url(#${saffron})`} stroke={`url(#${saffron})`} strokeWidth="2" strokeLinejoin="round" d="M23 8 L44 8 L105 112 L79 112 L13 21 Z" />
      {/* Glass highlight along the falling blade */}
      <path className="bx-blade bx-blade-shine" fill="#ffffff" opacity="0.32" d="M29 14 L90 106 L84 106 L25 20 Z" />
      {/* Chakra hub */}
      <g className="bx-hub">
        <circle cx="60" cy="60" r="9.5" fill="#140b02" />
        <circle cx="60" cy="60" r="9.5" fill="none" stroke="#fbbf24" strokeWidth="2.2" />
        <circle cx="60" cy="60" r="2.6" fill="#fde68a" />
        <g stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round">
          <path d="M60 53.5v3.4M60 63.1v3.4M53.5 60h3.4M63.1 60h3.4M55.4 55.4l2.4 2.4M62.2 62.2l2.4 2.4M64.6 55.4l-2.4 2.4M57.8 62.2l-2.4 2.4" />
        </g>
      </g>
    </svg>
  );
}

/** Bharat + unique X mark wordmark. target="primary" = splash FLIP landing. */
export function Wordmark({ className = "", target = false }: { className?: string; target?: boolean | "primary" }) {
  const attr = target ? { "data-splash-target": target === "primary" ? "primary" : "" } : {};
  return (
    <span className={`bx-wordmark ${className}`} aria-label="BharatX" {...attr}>
      <span className="bx-word">Bharat</span>
      <BharatXMark />
    </span>
  );
}
