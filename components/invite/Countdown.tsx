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
    <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
      {cells.map((c) => (
        <div
          key={c.label}
          className={`flex min-w-[72px] flex-col items-center rounded-2xl border px-4 py-3 ${cell}`}
        >
          <span className={`font-display text-4xl font-semibold tabular-nums ${num}`}>
            {String(c.value).padStart(2, "0")}
          </span>
          <span className={`mt-1 text-[10px] uppercase tracking-widest ${lbl}`}>
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
}
