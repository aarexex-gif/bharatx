/**
 * BharatX identity — Gold Logo 1 (owner pick, 20 Dec).
 * Black + gold faceted X, transparent, no box, no flag inside.
 * Served from /icons/gold-x-mark.png (embedded in app/icons route
 * because binary files cannot go through the GitHub snapshot push).
 */
export function BharatXMark({ className = "", lockup = false }: { className?: string; lockup?: boolean }) {
  const mark = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="bx-gold-img"
      src="/icons/gold-x-mark.png?v=4"
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
  if (lockup) {
    return (
      <span className={`bx-x-lockup ${className}`} role="img" aria-label="BharatX">
        <span className="bx-x-mark">{mark}</span>
        <span className="bx-x-word">Bharat<span className="bx-x-word-x">X</span></span>
      </span>
    );
  }
  return (
    <span className={`bx-x-mark ${className}`} role="img" aria-label="BharatX">
      {mark}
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
        <BharatXMark className="bx-mark-side" />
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
