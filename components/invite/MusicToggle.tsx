"use client";

import { useEffect, useRef, useState } from "react";

export function MusicToggle({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  // Whether the visitor has started the music at least once (then we switch the
  // prominent "Play music" prompt for a small mute/unmute toggle).
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !src) return;
    el.volume = 0.6;
    // Try to autoplay — browsers block audio-with-sound without a gesture, so
    // this usually fails and the visitor uses the Play button below. If a
    // browser does allow it, great.
    el.play().then(() => setStarted(true)).catch(() => {});
  }, [src]);

  function startMusic() {
    audioRef.current?.play().then(() => setStarted(true)).catch(() => {});
  }

  function toggle() {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  if (!src) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      {!started ? (
        // Prominent, inviting prompt shown when the invite opens.
        <button
          onClick={startMusic}
          aria-label="Play music"
          className="fixed bottom-6 right-6 z-[65] flex items-center gap-2 rounded-full border border-gold/60 bg-emerald px-5 py-3 text-sm font-medium text-gold-soft shadow-xl transition hover:brightness-110 motion-safe:animate-pulse"
        >
          <span className="text-base">▶</span>
          <span>Play music</span>
        </button>
      ) : (
        // Compact mute/unmute toggle once the music has started.
        <button
          onClick={toggle}
          aria-label={playing ? "Mute music" : "Play music"}
          className="fixed bottom-5 right-5 z-[65] flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-emerald text-gold-soft shadow-lg transition hover:brightness-110"
        >
          {playing ? "🔊" : "🔈"}
        </button>
      )}
    </>
  );
}
