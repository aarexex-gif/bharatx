"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BharatXMark } from "@/components/Logo";

/**
 * BharatX startup — professional, calm and precise.
 * The wing blades settle in, the lightning diagonal lands, the eagle
 * head resolves at the crossing, then the wordmark rises with a thin
 * gold rule before the app fades in underneath. Transform/opacity
 * only, tap or key to skip, reduced-motion safe, once per session.
 */
const EXIT_AT_MS = 1500;
const OUT_MS = 420;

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
      className={`splash splash-pro${phase === "out" ? " splash-out" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <div className="splash-stage">
        <BharatXMark className="splash-mark" />
        <div className="splash-name">Bharat<span>X</span></div>
        <div className="splash-rule" />
        <div className="splash-tag">India&apos;s own X</div>
      </div>
    </div>
  );
}
