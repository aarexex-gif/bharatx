"use client";

/**
 * BharatX identity — the Jatayu X.
 * Owner direction: the X alone is the logo (no "Bharat" wordmark beside
 * it). The eagle-wing / lightning X is animated continuously wherever
 * it sits: a slow living glow, a light shimmer travelling across the
 * wing, and a gentle breathing scale. "Bharat" appears only below the
 * X in the desktop sidebar.
 */
export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  return (
    <span className={`bx-live ${className}`} role="img" aria-label="BharatX">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/jatayu-x.jpg" alt="" draggable={false} />
      <span className="bx-shimmer" aria-hidden="true" />
    </span>
  );
}

/** X only. Sidebar variant adds "Bharat" below the X. */
export function Wordmark({
  className = "",
  target = false,
  sidebar = false,
}: {
  className?: string;
  target?: boolean | "primary";
  sidebar?: boolean;
}) {
  const attr = target ? { "data-splash-target": target === "primary" ? "primary" : "" } : {};
  if (sidebar) {
    return (
      <span className={`bx-sidebar-brand ${className}`} aria-label="BharatX" {...attr}>
        <BharatXMark className="bx-mark bx-mark-side" />
        <span className="bx-bharat">Bharat</span>
      </span>
    );
  }
  return (
    <span className={`bx-wordmark ${className}`} aria-label="BharatX" {...attr}>
      <BharatXMark />
    </span>
  );
}
