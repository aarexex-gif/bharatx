"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * BharatX startup — the owner's exact Jatayu video, fullscreen.
 * The X charges, bursts, and Jatayu flies straight out of the logo
 * toward the viewer, then the app fades in. No box, no tile, no
 * recreated layers. Tap or key to skip, reduced-motion safe,
 * once per session.
 */
const OUT_MS = 550;
const FALLBACK_MS = 4600;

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
      seen = sessionStorage.getItem("bharatx-splash-video-v1") === "1";
      sessionStorage.setItem("bharatx-splash-video-v1", "1");
    } catch { /* storage unavailable: still show once */ }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) { finish(); return; }

    document.documentElement.classList.add("splash-lock", "splash-pending");
    timers.current.push(window.setTimeout(exit, FALLBACK_MS));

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
      className={`splash splash-video${phase === "out" ? " splash-out" : ""}`}
      onClick={exit}
      aria-hidden="true"
      data-testid="bharatx-splash"
    >
      <video
        className="splash-video-el"
        src="/splash-video"
        poster="/icons/jatayu-x.jpg"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={exit}
        onError={exit}
      />
    </div>
  );
}
