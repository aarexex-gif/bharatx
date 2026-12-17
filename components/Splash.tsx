"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { JatayuBird } from "@/components/Logo";

/**
 * BharatX startup — Jatayu the bird, in pure SVG/CSS code.
 * No image, no video, no box: the bird appears small in the dark,
 * wings flapping, then flies straight forward toward the viewer and
 * through the screen as the app opens behind him.
 * Tap or key to skip, reduced-motion safe, once per session.
 */
const OUT_MS = 520;
const FLY_MS = 2350;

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
      seen = sessionStorage.getItem("bharatx-splash-bird-v1") === "1";
      sessionStorage.setItem("bharatx-splash-bird-v1", "1");
    } catch { /* storage unavailable: still show once */ }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) { finish(); return; }

    document.documentElement.classList.add("splash-lock", "splash-pending");
    timers.current.push(window.setTimeout(exit, FLY_MS));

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
      className={`splash splash-birdfly${phase === "out" ? " splash-out" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <div className="splash-bird-stage">
        <span className="splash-bird-ring splash-bird-ring-1" />
        <span className="splash-bird-ring splash-bird-ring-2" />
        <JatayuBird className="splash-bird" />
      </div>
    </div>
  );
}
