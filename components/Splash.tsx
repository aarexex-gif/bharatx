"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BharatXMark } from "@/components/Logo";

/**
 * Splash intro v4 — minimal, like the X app but in BharatX style
 * (owner video feedback): pure black screen, ONLY the stylish
 * saffron-gold BharatX X mark, perfectly centered. No wordmark,
 * no tagline, no progress bar, no glow/streaks.
 * Gentle scale 0.96 -> 1 + fade in (400ms), hold 700ms, fade out
 * 350ms revealing login/app. Transform/opacity only, 60fps.
 * Once per session, tap/key to skip, reduced-motion safe.
 */
const IN_MS = 400;
const HOLD_MS = 700;
const OUT_MS = 350;

export default function Splash() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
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
    requestAnimationFrame(() => setPhase("out"));
    timers.current.push(window.setTimeout(finish, OUT_MS + 40));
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
    timers.current.push(window.setTimeout(exit, IN_MS + HOLD_MS));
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
      <BharatXMark className="splash-x" />
    </div>
  );
}
