"use client";
import { useEffect, useState } from "react";

/**
 * BharatX entry — one simple transition only.
 * A single transparent BharathX logo gently fades and scales in,
 * then the overlay fades into the app. Total 1.2s, once per session.
 * No layers, no box, no Skip button.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      sessionStorage.getItem("bharatx-entry-v4")
    ) {
      setGone(true);
      return;
    }
    sessionStorage.setItem("bharatx-entry-v4", "1");
    const end = window.setTimeout(() => setGone(true), 1200);
    return () => window.clearTimeout(end);
  }, []);

  if (gone) return null;

  return (
    <div className="bx-entry" role="presentation" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="bx-entry-logo"
        src="/icons/bharathx-lockup.png?v=1"
        alt=""
        draggable={false}
      />
    </div>
  );
}
