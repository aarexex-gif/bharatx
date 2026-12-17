"use client";
import { useEffect, useRef, useState } from "react";

/**
 * BharatX entry — professional code animation, no video, no box.
 * The transparent Jatayu logo is composited in three clipped layers
 * (bird / lightning / X) over the luxurious dark theme. The layers
 * assemble, charge with light, then separate: the bird flies forward
 * through the screen while the X recedes, revealing the app.
 * Once per session; tap, key or Skip to enter immediately.
 */
const SRC = "/icons/jatayu-transparent.png";
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37.7) % 100,
  top: (i * 53.3) % 100,
  size: 2 + (i % 4),
  delay: (i % 9) * 0.22,
  drift: ((i % 7) - 3) * 26,
}));

export default function Splash() {
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      sessionStorage.getItem("bharatx-entry-v2")
    ) {
      setGone(true);
      return;
    }
    sessionStorage.setItem("bharatx-entry-v2", "1");
    document.body.classList.add("entry-active");
    const end = window.setTimeout(finish, 2750);
    const onKey = () => finish();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(end);
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("entry-active");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    document.body.classList.remove("entry-active");
    window.setTimeout(() => setGone(true), 560);
  }

  if (gone) return null;

  return (
    <div
      className={`bx-entry${leaving ? " bx-entry-out" : ""}`}
      role="presentation"
      aria-hidden="true"
      onClick={finish}
    >
      <div className="bx-entry-aura" />
      <div className="bx-entry-ring bx-entry-ring-1" />
      <div className="bx-entry-ring bx-entry-ring-2" />
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="bx-entry-particle"
          style={
            {
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
              "--drift": `${p.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
      <div className="bx-entry-stage">
        {/* X layer — recedes as the bird separates */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bx-entry-layer bx-entry-x" src={SRC} alt="" draggable={false} />
        {/* Lightning layer — streaks forward */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bx-entry-layer bx-entry-bolt" src={SRC} alt="" draggable={false} />
        {/* Bird layer — flies forward through the screen */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bx-entry-layer bx-entry-bird" src={SRC} alt="" draggable={false} />
        <div className="bx-entry-flash" />
      </div>
      <div className="bx-entry-word">BHARAT</div>
      <button
        className="bx-entry-skip"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        Skip
      </button>
    </div>
  );
}
