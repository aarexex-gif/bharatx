/**
 * BharatX identity — clean X mark (owner direction 20 Dec).
 * Same bold X presence as X, no Indian flag / chakra inside,
 * stylishly blended into the black site: silver blade crossing
 * a blue-glass blade, transparent, no box, no tile.
 */
export function BharatXMark({ className = "", lockup = false }: { className?: string; lockup?: boolean }) {
  const mark = (
    <svg className="bx-x-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bxSilver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e7e9ea" />
          <stop offset="100%" stopColor="#9aa7b4" />
        </linearGradient>
        <linearGradient id="bxBlueGlass" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="48%" stopColor="#1d9bf0" />
          <stop offset="100%" stopColor="#0270c7" />
        </linearGradient>
      </defs>
      {/* blue-glass blade, woven under at the crossing */}
      <polygon points="88,6 71,6 55,31 63,44" fill="url(#bxBlueGlass)" />
      <polygon points="37,56 45,69 29,94 12,94" fill="url(#bxBlueGlass)" />
      {/* silver blade on top */}
      <polygon points="12,6 29,6 88,94 71,94" fill="url(#bxSilver)" />
      {/* glass highlight edge */}
      <polygon points="12,6 17,6 76,94 71,94" fill="#ffffff" opacity="0.55" />
    </svg>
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
