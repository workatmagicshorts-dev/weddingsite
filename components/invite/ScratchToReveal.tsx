"use client";

import { useEffect, useRef, useState } from "react";
import { Confetti } from "./Confetti";

/**
 * Canvas scratch-card. Drag/scratch to erase the gold overlay and reveal the
 * event date underneath. Auto-reveals once ~55% is scratched.
 */
export function ScratchToReveal({
  dateLabel,
  dayLabel,
  timeLabel,
  variant = "dark",
}: {
  dateLabel: string;
  dayLabel: string;
  timeLabel: string;
  variant?: "dark" | "light" | "festive";
}) {
  const light = variant === "light";
  const festive = variant === "festive";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moveCount = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#b4872f");
    grad.addColorStop(0.5, "#e7d4a3");
    grad.addColorStop(1, "#b4872f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#0b3d2e";
    ctx.font = "600 16px Georgia, serif";
    ctx.textAlign = "center";
    // Keep the prompt near the top so a partial scratch over the date doesn't
    // overlap this hint text.
    ctx.fillText("Scratch to reveal ✨", width / 2, 28);
  }, []);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  }

  function scratch(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || revealed) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const p = pos(e);
    const from = last.current ?? p;

    ctx.globalCompositeOperation = "destination-out";
    // Continuous stroke from the last point to this one, so fast drags erase a
    // clean swipe instead of leaving disconnected blobs.
    ctx.lineWidth = 44;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    // Round cap at the current point (covers single taps too).
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
    ctx.fill();
    last.current = p;

    // Sample transparency to auto-reveal — throttled, since getImageData is
    // expensive and sampling every move starves pointermove (which causes gaps).
    if (++moveCount.current % 6 === 0) {
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < img.length; i += 40) {
        total++;
        if (img[i] === 0) clear++;
      }
      if (clear / total > 0.5) setRevealed(true);
    }
  }

  return (
    <div
      className={`relative mx-auto h-44 w-80 max-w-full select-none overflow-hidden rounded-2xl border shadow-lg ${
        festive ? "border-festive-gold/60" : light ? "border-heritage-gold/50" : "border-gold/40"
      }`}
    >
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center text-center ${
          festive ? "bg-maroon" : light ? "bg-cream" : "bg-emerald"
        }`}
      >
        <p
          className={`text-xs uppercase tracking-widest ${
            festive ? "text-festive-cream/80" : light ? "text-sage-deep" : "text-gold-soft/80"
          }`}
        >
          You&apos;re Invited!
        </p>
        <p
          className={`text-3xl font-semibold ${
            festive ? "font-festive text-marigold" : "font-display"
          } ${festive ? "" : light ? "text-forest" : "text-gold-soft"}`}
        >
          {dateLabel}
        </p>
        <p
          className={`text-sm ${
            festive ? "text-festive-cream/80" : light ? "text-sage-deep" : "text-gold-soft/80"
          }`}
        >
          {dayLabel}
        </p>
        <p
          className={`mt-1 text-sm ${
            festive ? "text-festive-cream" : light ? "text-forest/80" : "text-white/90"
          }`}
        >
          {timeLabel}
        </p>
      </div>
      {!revealed && (
        <canvas
          ref={canvasRef}
          width={320}
          height={176}
          className="absolute inset-0 h-full w-full cursor-pointer touch-none"
          onPointerDown={(e) => {
            drawing.current = true;
            last.current = pos(e);
            e.currentTarget.setPointerCapture(e.pointerId);
            scratch(e);
          }}
          onPointerMove={scratch}
          onPointerUp={() => {
            drawing.current = false;
            last.current = null;
          }}
        />
      )}
      {/* Celebration: confetti showers down the whole page once revealed. */}
      {revealed && <Confetti />}
    </div>
  );
}
