"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useRef, useState } from "react";

/**
 * Interactive wrapper around a Remotion <Player>. The animation is pointer /
 * tap driven: it rests on its final frame, scrubs back and forth as you move
 * the pointer across it, and replays from the start on tap/click. On touch
 * devices (no hover) a tap simply replays it.
 */
export function FundoPlayer<T extends Record<string, unknown>>({
  component,
  inputProps,
  durationInFrames,
  width = 800,
  height = 500,
  fps = 30,
  radius = 16,
  className = "",
  hint,
}: {
  component: React.ComponentType<T>;
  inputProps: T;
  durationInFrames: number;
  width?: number;
  height?: number;
  fps?: number;
  radius?: number;
  className?: string;
  hint?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const ref = useRef<PlayerRef>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!mounted) return;
    const t = setTimeout(() => ref.current?.seekTo(durationInFrames - 1), 60);
    return () => clearTimeout(t);
  }, [mounted, durationInFrames]);

  if (!mounted) {
    return (
      <div
        className={className}
        style={{ aspectRatio: `${width} / ${height}`, borderRadius: radius }}
      />
    );
  }

  const scrub = (clientX: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    ref.current?.pause();
    ref.current?.seekTo(Math.round(p * (durationInFrames - 1)));
  };

  return (
    <div
      className={className}
      style={{ touchAction: "pan-y", cursor: "pointer", position: "relative" }}
      onPointerMove={(e) => {
        if (e.pointerType !== "touch") scrub(e.clientX, e.currentTarget);
      }}
      onPointerLeave={() => ref.current?.seekTo(durationInFrames - 1)}
      onClick={() => {
        ref.current?.seekTo(0);
        ref.current?.play();
      }}
      role="button"
      tabIndex={0}
      aria-label="Play animation"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          ref.current?.seekTo(0);
          ref.current?.play();
        }
      }}
    >
      <Player
        ref={ref}
        component={component}
        inputProps={inputProps}
        durationInFrames={durationInFrames}
        compositionWidth={width}
        compositionHeight={height}
        fps={fps}
        style={{ width: "100%", borderRadius: radius, overflow: "hidden" }}
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        loop={false}
        acknowledgeRemotionLicense
      />
      {hint && (
        <span
          className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]"
          style={{
            backgroundColor: "rgba(36,52,71,0.55)",
            color: "#f1e9dc",
          }}
        >
          {hint}
        </span>
      )}
    </div>
  );
}
