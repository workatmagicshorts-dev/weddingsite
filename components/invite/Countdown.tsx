"use client";

import { useEffect, useState } from "react";

function diff(target: number) {
  const now = Date.now();
  const d = Math.max(0, target - now);
  return {
    days: Math.floor(d / 86400000),
    hours: Math.floor((d / 3600000) % 24),
    minutes: Math.floor((d / 60000) % 60),
    seconds: Math.floor((d / 1000) % 60),
  };
}

export function Countdown({
  eventDate,
  variant = "dark",
}: {
  eventDate: string;
  variant?: "dark" | "light" | "festive";
}) {
  const target = new Date(eventDate).getTime();
  const [t, setT] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const cells = [
    { label: "Days", value: t.days },
    { label: "Hours", value: t.hours },
    { label: "Minutes", value: t.minutes },
    { label: "Seconds", value: t.seconds },
  ];

  const cell =
    variant === "light"
      ? "border-heritage-gold/40 bg-cream"
      : variant === "festive"
        ? "border-festive-gold/60 bg-maroon shadow-lg"
        : "border-gold/40 bg-emerald/40 backdrop-blur";
  const num =
    variant === "light"
      ? "text-forest"
      : variant === "festive"
        ? "text-marigold"
        : "text-gold-soft";
  const lbl =
    variant === "light"
      ? "text-sage-deep"
      : variant === "festive"
        ? "text-festive-cream/80"
        : "text-gold-soft/70";

  return (
    <div className="mx-auto grid w-full max-w-sm grid-cols-4 gap-1.5 sm:gap-4">
      {cells.map((c) => (
        <div
          key={c.label}
          className={`flex flex-col items-center rounded-xl border px-1 py-2 sm:rounded-2xl sm:px-4 sm:py-3 ${cell}`}
        >
          <span
            className={`font-display text-2xl font-semibold tabular-nums sm:text-4xl ${num}`}
          >
            {String(c.value).padStart(2, "0")}
          </span>
          <span
            className={`mt-1 text-[8px] uppercase tracking-wide sm:text-[10px] sm:tracking-widest ${lbl}`}
          >
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
}
