"use client";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/Logo";

/**
 * BharatX entry — gold X animation on EVERY refresh / page load
 * (owner direction, 20 Dec). No session gate, no Skip button, no box:
 * the gold X rises with a shine sweep and glow, then the black
 * overlay fades into the app. Total 1.5s. Reduced-motion users
 * go straight in.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    const end = window.setTimeout(() => setGone(true), 1500);
    return () => window.clearTimeout(end);
  }, []);

  if (gone) return null;

  return (
    <div className="bx-entry" role="presentation" aria-hidden="true">
      <span className="bx-entry-glow" />
      <span className="bx-entry-logo"><Wordmark lockup /></span>
      <span className="bx-entry-rule" />
    </div>
  );
}
