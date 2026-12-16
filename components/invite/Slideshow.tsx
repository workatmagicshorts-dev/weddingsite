"use client";

import { useEffect, useState } from "react";

/**
 * Auto-rotating photo slideshow using the "blur-fill" technique: a blurred,
 * zoomed copy fills the frame behind a sharp `object-contain` copy, so any
 * photo aspect ratio looks good without cropping. (Same approach zareqia uses.)
 */
export function Slideshow({
  images,
  interval = 4000,
}: {
  images: string[];
  interval?: number;
}) {
  const [i, setI] = useState(0);
  const n = images.length;

  useEffect(() => {
    if (n <= 1) return;
    const id = setInterval(() => setI((p) => (p + 1) % n), interval);
    return () => clearInterval(id);
  }, [n, interval]);

  if (!n) return null;

  return (
    <div className="mx-auto max-w-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/60 shadow-xl">
        {images.map((src, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === i ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* blurred backdrop */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl"
            />
            {/* sharp photo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Slide ${idx + 1}`}
              className="relative h-full w-full object-contain"
            />
          </div>
        ))}
      </div>

      {n > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {images.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all ${
                idx === i ? "w-6 bg-current" : "w-2.5 bg-current/40"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
