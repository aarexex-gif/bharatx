"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BharatXMark } from "@/components/Logo";

/**
 * Splash intro v6 — smoothness-first. ONE lockup element animates
 * (no per-letter stagger, no glow layer, no zoom-through): a gentle
 * fade/rise in, a short hold, then scale 1 -> 1.04 with fade out
 * revealing the login/app underneath. Transform/opacity only on a
 * single GPU layer, no filters or shadows during the animation,
 * requestAnimationFrame timing, total 1.4s. Cooler v5 blade logo,
 * perfectly centered, tap/key to skip, reduced-motion safe,
 * once per session.
 */
const EXIT_AT_MS = 1050; // fade/rise in (450ms) + hold
const OUT_MS = 350; // gentle scale + fade out; total 1.4s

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
    // Double rAF: let the reveal paint one frame before the fade
    // starts, so the compositor never has to do both at once.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setPhase("out");
        timers.current.push(window.setTimeout(finish, OUT_MS + 30));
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

    // rAF clock: exit is timed to painted frames, not wall-clock
    // timers that can fire mid-frame and drop the animation.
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
      className={`splash${phase === "out" ? " splash-out" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <div className="splash-lockup">
        <span className="splash-word">Bharat</span>
        <BharatXMark className="splash-xmark" />
      </div>
    </div>
  );
}
