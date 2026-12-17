"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Jatayu intro — owner's exact overlay: fullscreen video on black,
 * Skip button, fade out on end / error / skip, 4.5s safety cap.
 * Plays on every app/website start (initial load only, not on
 * in-app navigation). Reduced-motion users skip straight in.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    document.body.classList.add("intro-active");
    const cap = window.setTimeout(finishIntro, 4500);
    return () => {
      window.clearTimeout(cap);
      document.body.classList.remove("intro-active");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finishIntro() {
    if (done.current) return;
    done.current = true;
    setFadeOut(true);
    document.body.classList.remove("intro-active");
    window.setTimeout(() => setGone(true), 650);
  }

  if (gone) return null;

  return (
    <div id="intro-overlay" aria-hidden="true" className={fadeOut ? "fade-out" : undefined}>
      <video
        id="intro-video"
        src="/jatayu-intro.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={finishIntro}
        onError={finishIntro}
      />
      <button id="skip-intro" type="button" onClick={finishIntro}>
        Skip
      </button>
    </div>
  );
}
