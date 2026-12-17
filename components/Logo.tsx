/**
 * BharatX identity — the Jatayu X logo only, transparent, no box.
 * The artwork's white background was removed (alpha), so it blends
 * directly into the dark Jatayu Luxury theme on every surface:
 * sidebar (with "Bharat" below), top bar, drawer and login.
 * It animates continuously — a gentle float with a living glow.
 */
export function BharatXMark({ className = "bx-mark" }: { className?: string }) {
  return (
    <span className={`bx-jatayu ${className}`} role="img" aria-label="BharatX">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/jatayu-transparent.png?v=3" alt="" draggable={false} />
    </span>
  );
}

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
