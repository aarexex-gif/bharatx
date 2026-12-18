"use client";
import { useEffect } from "react";

/**
 * Cursor-follow glass light. The glow eases after the pointer with
 * requestAnimationFrame lerp (buttery, GPU transform only) and stretches /
 * rotates in the direction the cursor is moving. Stops when settled,
 * respects prefers-reduced-motion, works for touch drags too.
 */
export default function CursorGlass() {
 useEffect(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  let tx = window.innerWidth / 2, ty = window.innerHeight / 3;
  let x = tx, y = ty, angle = 0, stretch = 1, raf = 0, running = false;

  const frame = () => {
   const dx = tx - x, dy = ty - y;
   x += dx * 0.16;
   y += dy * 0.16;
   const speed = Math.min(Math.hypot(dx, dy) / 220, 1);
   if (speed > 0.04) {
    const target = (Math.atan2(dy, dx) * 180) / Math.PI;
    let diff = target - angle;
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;
    angle += diff * 0.12;
   }
   stretch += (1 + speed * 0.45 - stretch) * 0.1;
   root.style.setProperty("--cursor-x", x.toFixed(1) + "px");
   root.style.setProperty("--cursor-y", y.toFixed(1) + "px");
   root.style.setProperty("--cursor-angle", angle.toFixed(1) + "deg");
   root.style.setProperty("--cursor-stretch", stretch.toFixed(3));
   if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4 || Math.abs(stretch - 1) > 0.01) {
    raf = requestAnimationFrame(frame);
   } else {
    running = false;
   }
  };
  const kick = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
  const onMove = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; kick(); };
  window.addEventListener("pointermove", onMove, { passive: true });
  kick();
  return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
 }, []);
 return <div className="cursor-glass" aria-hidden="true" />;
}
