/**
 * BharatX identity — owner-supplied BharathX logo, transparent, no box.
 * White background removed by flood-fill (interior silver/white kept),
 * so it blends directly into the page on every surface.
 * Emblem mark: header, drawer, sidebar. Full lockup: login + entry.
 */
export function BharatXMark({ className = "bx-mark", lockup = false }: { className?: string; lockup?: boolean }) {
  return (
    <span className={`bx-jatayu ${lockup ? "bx-lockup" : "bx-emblem"} ${className}`} role="img" aria-label="BharatX">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={lockup ? "/icons/bharathx-lockup.png?v=1" : "/icons/bharathx-mark.png?v=1"} alt="" draggable={false} />
    </span>
  );
}

export function Wordmark({
  className = "",
  target = false,
  sidebar = false,
  lockup = false,
}: {
  className?: string;
  target?: boolean | "primary";
  sidebar?: boolean;
  lockup?: boolean;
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
      <BharatXMark lockup={lockup} />
    </span>
  );
}
