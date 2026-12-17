"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BharatXMark } from "@/components/Logo";

/**
 * Splash intro v5 — restored earlier owner-loved animation, now with
 * the premium v5 X mark: black stage, "Bharat" letters assemble one
 * by one, the gold X ignites with a glow, then the whole lockup
 * zooms through the screen revealing the login/app underneath.
 * Perfectly centered, transform/opacity only (60fps), tap/key to
 * skip, reduced-motion safe, once per session.
 */
const ASSEMBLE_MS = 950; // letters + X ignite
const HOLD_MS = 550;
const ZOOM_MS = 650;

export default function Splash() {
  const [phase, setPhase] = useState<"in" | "zoom" | "gone">("in");
  const timers = useRef<number[]>([]);
  const exiting = useRef(false);

  const finish = useCallback(() => {
    document.documentElement.classList.remove("splash-lock", "splash-pending", "splash-reveal");
    setPhase("gone");
  }, []);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    document.documentElement.classList.add("splash-reveal");
    requestAnimationFrame(() => setPhase("zoom"));
    timers.current.push(window.setTimeout(finish, ZOOM_MS + 60));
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
    timers.current.push(window.setTimeout(exit, ASSEMBLE_MS + HOLD_MS));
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
      className={`splash${phase === "zoom" ? " splash-zoom" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <div className="splash-glow" />
      <div className="splash-lockup">
        <span className="splash-word">
          {"Bharat".split("").map((ch, i) => (
            <span key={i} className="splash-letter" style={{ animationDelay: `${i * 70}ms` }}>{ch}</span>
          ))}
        </span>
        <BharatXMark className="splash-xmark" />
      </div>
    </div>
  );
}
