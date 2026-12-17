"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BharatXMark } from "@/components/Logo";

/**
 * Splash v7 — owner video reference (18 Dec 2026), recreated exactly:
 *  1. Eagle-lightning X logo small at centre on deep-space navy,
 *     radar rings + constellation dots, slowly growing/charging.
 *  2. Energy burst: rays explode from the eagle, logo surges huge.
 *  3. Zoom-through into a neon warp tunnel — cyan / magenta / gold
 *     light streaks rushing past toward a bright portal.
 *  4. Portal opens and the real app expands out of it into place
 *     (login or home underneath scales up to full screen).
 * Total ~2.9s, transform/opacity only, tap/key to skip,
 * reduced-motion safe, once per session.
 */
const EXIT_AT_MS = 2350; // charge + burst + warp, then portal reveal
const OUT_MS = 560; // portal expansion / fade

// Deterministic warp streaks (angle, delay, length, colour).
const STREAKS = Array.from({ length: 42 }, (_, i) => {
  const angle = (i * 137.5) % 360;
  const delay = ((i * 53) % 100) / 100;
  const len = 90 + ((i * 71) % 160);
  const colors = ["#22d3ee", "#e879f9", "#fbbf24", "#38bdf8", "#fb7185", "#fde68a"];
  return { angle, delay, len, color: colors[i % colors.length] };
});
const DOTS = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37.7) % 100,
  top: (i * 53.3) % 100,
  size: 2 + (i % 3),
  delay: (i % 7) * 0.18,
}));

export default function Splash() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  const timers = useRef<number[]>([]);
  const raf = useRef(0);
  const exiting = useRef(false);

  const finish = useCallback(() => {
    document.documentElement.classList.remove("splash-lock", "splash-pending", "splash-reveal");
    setPhase("gone");
  }, []);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    cancelAnimationFrame(raf.current);
    document.documentElement.classList.add("splash-reveal");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setPhase("out");
        timers.current.push(window.setTimeout(finish, OUT_MS + 40));
      })
    );
  }, [finish]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("bharatx-splash-seen") === "1";
      sessionStorage.setItem("bharatx-splash-seen", "1");
    } catch { /* storage unavailable: still show once */ }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) { finish(); return; }

    document.documentElement.classList.add("splash-lock", "splash-pending");

    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      if (now - start >= EXIT_AT_MS) { exit(); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    const onKey = () => exit();
    window.addEventListener("keydown", onKey);
    const t = timers.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf.current);
      t.forEach(clearTimeout);
      document.documentElement.classList.remove("splash-lock");
    };
  }, [exit, finish]);

  if (phase === "gone") return null;

  return (
    <div
      className={`splash splash-warp${phase === "out" ? " splash-out" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <div className="splash-stars">
        {DOTS.map((d, i) => (
          <span key={i} style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s` }} />
        ))}
      </div>
      <div className="splash-rings" />
      <div className="splash-rays" />
      <div className="splash-streaks">
        {STREAKS.map((s, i) => (
          <span
            key={i}
            style={{
              "--a": `${s.angle}deg`,
              "--d": `${s.delay}s`,
              "--l": `${s.len}px`,
              background: `linear-gradient(90deg, transparent, ${s.color})`,
            } as React.CSSProperties}
          />
        ))}
      </div>
      <div className="splash-portal" />
      <div className="splash-stage">
        <BharatXMark className="splash-eagle" />
        <div className="splash-name">Bharat<span>X</span></div>
        <div className="splash-tag">India&apos;s own X</div>
      </div>
      <div className="splash-flash" />
    </div>
  );
}
