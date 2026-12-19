"use client";
import { useEffect, useRef } from "react";
// Scrolltide-style scroll reveal: rise + unblur once, GPU only.
export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{row.map((t, i) => <span key={i}>{t}<i>✦</i></span>)}</div></div>;
}
