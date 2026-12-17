"use client";

/**
 * BharatX eagle-lightning X — owner-supplied artwork (18 Dec 2026).
 * Golden eagle wing + lightning bolt forming the X on deep space
 * navy, cyan/magenta energy accents. Served from /icons/logo-512.jpg
 * (embedded base64 route; binary cannot go through snapshot push).
 * Displayed as a sharp rounded-square mark everywhere: sidebar,
 * mobile header, drawer, login, splash, favicon and PWA icon.
 */
export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src="/icons/logo-512.jpg"
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
    />
  );
}

/** Bharat + eagle-lightning X wordmark. target="primary" = splash landing. */
export function Wordmark({ className = "", target = false }: { className?: string; target?: boolean | "primary" }) {
  const attr = target ? { "data-splash-target": target === "primary" ? "primary" : "" } : {};
  return (
    <span className={`bx-wordmark ${className}`} aria-label="BharatX" {...attr}>
      <span className="bx-word">Bharat</span>
      <BharatXMark />
    </span>
  );
}
