"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Premium splash intro (owner request): full-screen BharatX logo first,
 * ultra-smooth 4K animation, then the logo expands and the login page
 * appears through it. Once per session, skippable, reduced-motion safe.
 * GPU-only motion: transform / opacity / filter.
 */
export default function Splash() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    document.documentElement.classList.remove("splash-lock");
    setPhase("gone");
  }, []);

  const exit = useCallback(() => {
    setPhase((p) => {
      if (p !== "in") return p;
      document.documentElement.classList.add("splash-reveal");
      timers.current.push(window.setTimeout(finish, 620));
      return "out";
    });
  }, [finish]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("bharatx-splash-seen") === "1";
      sessionStorage.setItem("bharatx-splash-seen", "1");
    } catch { /* storage unavailable: still show once */ }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) { finish(); return; }

    document.documentElement.classList.add("splash-lock");
    timers.current.push(window.setTimeout(exit, 1750));
    const onKey = () => exit();
    window.addEventListener("keydown", onKey);
    const t = timers.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      t.forEach(clearTimeout);
      document.documentElement.classList.remove("splash-lock");
    };
  }, [exit, finish]);

  if (phase === "gone") return null;

  return (
    <div
      className={`splash${phase === "out" ? " splash-out" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <div className="splash-glow" />
      <div className="splash-streaks">
        <span className="splash-streak streak-saffron" />
        <span className="splash-streak streak-white" />
        <span className="splash-streak streak-green" />
      </div>
      <div className="splash-logo">
        <svg viewBox="0 0 680 240" role="img" aria-label="BharatX" focusable="false">
          <defs>
            <linearGradient id="splashText" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#f2f4f7" />
              <stop offset="100%" stopColor="#aeb8c4" />
            </linearGradient>
            <linearGradient id="splashX" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffc46b" />
              <stop offset="45%" stopColor="#ff9933" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="splashRing" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff9933" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
            <linearGradient id="splashShine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fff" stopOpacity="0" />
              <stop offset="50%" stopColor="#fff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="splashClip">
              <text x="340" y="138" textAnchor="middle" className="splash-svg-text">
                Bharat<tspan>X</tspan>
              </text>
            </clipPath>
          </defs>
          <ellipse className="splash-ring" cx="340" cy="112" rx="308" ry="92" fill="none" stroke="url(#splashRing)" strokeWidth="2.5" strokeLinecap="round" />
          <text x="340" y="138" textAnchor="middle" className="splash-svg-text" fill="url(#splashText)">
            Bharat<tspan fill="url(#splashX)">X</tspan>
          </text>
          <g clipPath="url(#splashClip)">
            <rect className="splash-shine" x="-220" y="30" width="190" height="170" fill="url(#splashShine)" transform="skewX(-18)" />
          </g>
        </svg>
        <p className="splash-tag">INDIA KA APNA X</p>
      </div>
      <div className="splash-progress"><span /></div>
    </div>
  );
}
