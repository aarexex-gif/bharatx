"use client";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/Logo";

/**
 * BharatX entry — one simple transition only.
 * A single transparent BharatX X logo gently fades and scales in,
 * then the overlay fades into the app. Total 1.2s, once per session.
 * No layers, no box, no Skip button.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      sessionStorage.getItem("bharatx-entry-v5")
    ) {
      setGone(true);
      return;
    }
    sessionStorage.setItem("bharatx-entry-v5", "1");
    const end = window.setTimeout(() => setGone(true), 1200);
    return () => window.clearTimeout(end);
  }, []);

  if (gone) return null;

  return (
    <div className="bx-entry" role="presentation" aria-hidden="true">
      <span className="bx-entry-logo"><Wordmark lockup /></span>
    </div>
  );
}
