"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/Logo";

/**
 * Splash intro v3 — perfectly centered, transform/opacity only (no blur filters), blades converge, FLIP lands on the primary (login) wordmark (owner feedback): transition must be buttery smooth and
 * the login page must NOT be visible behind the logo.
 * - Opaque black stage from the very first frame (no fade-in).
 * - Page content hidden pre-paint (html.splash-pending) until reveal.
 * - Exit = FLIP shared element: splash wordmark glides/scales to the exact
 *   login/header wordmark position while stage crossfades and page fades
 *   in from opacity 0. Long ease, GPU transform/opacity only.
 * Once per session, click/key to skip, reduced-motion safe.
 */
const EXIT_MS = 950;
const HOLD_MS = 1550;

export default function Splash() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  const rootRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const exiting = useRef(false);

  const finish = useCallback(() => {
    const el = document.documentElement;
    el.classList.remove("splash-lock", "splash-pending", "splash-reveal");
    setPhase("gone");
  }, []);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    const root = rootRef.current, logo = logoRef.current;
    // FLIP: measure splash wordmark vs the page wordmark it lands on.
    const visible = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight; };
    const target = [...document.querySelectorAll<HTMLElement>('[data-splash-target="primary"]')].find(visible)
      ?? [...document.querySelectorAll<HTMLElement>("[data-splash-target]")].find(visible);
    if (root && logo && target) {
      const a = logo.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      if (a.width > 0 && b.width > 0 && b.height > 0) {
        const scale = b.width / a.width;
        const dx = b.left + b.width / 2 - (a.left + a.width / 2);
        const dy = b.top + b.height / 2 - (a.top + a.height / 2);
        root.style.setProperty("--flip-x", `${dx.toFixed(1)}px`);
        root.style.setProperty("--flip-y", `${dy.toFixed(1)}px`);
        root.style.setProperty("--flip-s", scale.toFixed(4));
      }
    }
    // Reveal page (fades from opacity 0) as stage crossfades out.
    document.documentElement.classList.add("splash-reveal");
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("out")));
    timers.current.push(window.setTimeout(finish, EXIT_MS + 60));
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
    // Hold until fonts are ready (no font-swap jump mid-animation),
    // but never block the reveal for long.
    const fontsReady = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 900)),
    ]);
    const started = performance.now();
    fontsReady.then(() => {
      const wait = Math.max(0, HOLD_MS - (performance.now() - started));
      timers.current.push(window.setTimeout(exit, wait));
    });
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
      ref={rootRef}
      className={`splash${phase === "out" ? " splash-out" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <div className="splash-bg" />
      <div className="splash-glow" />
      <div className="splash-streaks">
        <span className="splash-streak streak-saffron" />
        <span className="splash-streak streak-amber" />
        <span className="splash-streak streak-gold" />
      </div>
      <div className="splash-stage">
        <div ref={logoRef} className="splash-logo">
          <Wordmark className="splash-wordmark" />
        </div>
        <p className="splash-tag">INDIA KA APNA X</p>
      </div>
      <div className="splash-progress"><span /></div>
    </div>
  );
}
