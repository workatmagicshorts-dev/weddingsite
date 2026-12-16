"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const COLORS = [
  "#d4af37", // gold
  "#b4872f", // deep gold
  "#0b3d2e", // forest
  "#2d7d46", // green
  "#c1440e", // burnt orange
  "#e23b6d", // pink
  "#f4c542", // marigold
  "#f1e5da", // cream
];

/**
 * A one-shot, full-viewport confetti shower that rains down from the top of the
 * page. Mount it when you want to celebrate (e.g. once the scratch card is
 * revealed); it animates for `duration` ms, fades out, then goes idle.
 * Vanilla canvas — no dependency. Respects prefers-reduced-motion.
 */
export function Confetti({ duration = 5000 }: { duration?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Portal to <body> so a transformed ancestor (the invite-stage section uses
  // `transform`) can't trap this fixed canvas — it must cover the real viewport.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const N = Math.min(240, Math.max(90, Math.round(W / 6)));
    type P = {
      x: number;
      y: number;
      w: number;
      h: number;
      vx: number;
      vy: number;
      rot: number;
      vr: number;
      color: string;
      sway: number;
      phase: number;
    };
    // Each piece starts somewhere above the top edge (staggered) and falls,
    // swaying side to side — so the whole page gets showered from the top.
    const parts: P[] = Array.from({ length: N }, () => ({
      x: Math.random() * W,
      y: -20 - Math.random() * H,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 2.2 + Math.random() * 3.2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.24,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      sway: 0.5 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }));

    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const elapsed = t - start;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha =
        elapsed > duration - 900 ? Math.max(0, (duration - elapsed) / 900) : 1;

      let alive = 0;
      for (const p of parts) {
        p.phase += 0.05;
        p.x += p.vx + Math.sin(p.phase) * p.sway;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < H + 24) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      if (elapsed < duration && alive > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, W, H);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [duration, mounted]);

  if (!mounted) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[90]"
      aria-hidden
    />,
    document.body,
  );
}
