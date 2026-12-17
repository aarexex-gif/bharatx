"use client";
import { useId } from "react";

/**
 * BharatX unique X mark: two crossing ribbons in premium saffron-orange
 * to amber/gold — sharp peak-cut falling stroke, rising stroke ending in
 * an arrow/peak head (growth), dark hub with gold ring at the crossing.
 * No tricolor. Memorable, not a plain letter X.
 */
export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const saffron = `bxS${uid}`, gold = `bxG${uid}`;
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={saffron} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffc46b" />
          <stop offset="48%" stopColor="#ff9933" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      {/* Rising gold stroke, lower half */}
      <path fill={`url(#${gold})`} d="M12 110 L37 110 L63 73 L50 60 Z" />
      {/* Arrow / peak head, upper right */}
      <path fill={`url(#${gold})`} d="M70 38 L84 10 L110 10 L88 47 L76 34 Z" />
      {/* Falling saffron stroke with peak cut at top */}
      <path fill={`url(#${saffron})`} d="M14 10 L39 10 L108 110 L83 110 Z" />
      {/* Dark gold-ring hub */}
      <circle cx="60" cy="60" r="10.5" fill="#140b02" />
      <circle cx="60" cy="60" r="10.5" fill="none" stroke="#fbbf24" strokeWidth="2.4" />
      <circle cx="60" cy="60" r="3" fill="#fde68a" />
      <g stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round">
        <path d="M60 52.5v4M60 63.5v4M52.5 60h4M63.5 60h4M54.7 54.7l2.8 2.8M62.5 62.5l2.8 2.8M65.3 54.7l-2.8 2.8M57.5 62.5l-2.8 2.8" />
      </g>
    </svg>
  );
}

/** Bharat + unique X mark wordmark. */
export function Wordmark({ className = "", target = false }: { className?: string; target?: boolean }) {
  return (
    <span className={`bx-wordmark ${className}`} aria-label="BharatX" {...(target ? { "data-splash-target": "" } : {})}>
      <span className="bx-word">Bharat</span>
      <BharatXMark />
    </span>
  );
}
