"use client";

import Image from "next/image";
import { useRef, useState } from "react";

/**
 * Coverflow-style couple-photo carousel (doorsofjoy "A Few Favourites" style):
 * a centred portrait card with the neighbouring photos peeking on either side,
 * chevron buttons, dot indicators and a "swipe to see more" caption. Swipeable
 * on touch. Fed by `data.slideshow`.
 */
type Variant = "heritage" | "sky" | "shiv";

const VARIANTS: Record<
  Variant,
  { eyebrow: string; title: string; card: string; chevron: string; dot: string }
> = {
  heritage: {
    eyebrow: "text-sage-deep",
    title: "text-heritage-gold",
    card: "border-heritage-gold/50 bg-cream shadow-[0_14px_40px_rgba(90,70,30,0.18)]",
    chevron: "border-heritage-gold/50 bg-cream/90 text-forest",
    dot: "bg-heritage-gold",
  },
  sky: {
    eyebrow: "text-[#6f87a5]",
    title: "text-[#3f5b78]",
    card: "border-[#9bb4cf]/60 bg-white shadow-[0_14px_40px_rgba(63,91,120,0.18)]",
    chevron: "border-[#9bb4cf]/60 bg-white/90 text-[#3f5b78]",
    dot: "bg-[#7fa0c4]",
  },
  shiv: {
    eyebrow: "text-[#5e4428]",
    title: "text-[#7a1f2b]",
    card: "border-[#a9772c]/50 bg-[#f6ecd6] shadow-[0_14px_40px_rgba(122,31,43,0.18)]",
    chevron: "border-[#a9772c]/50 bg-[#f6ecd6]/90 text-[#7a1f2b]",
    dot: "bg-[#a9772c]",
  },
};

export function FavouritesCarousel({
  images,
  eyebrow = "The Two of Us",
  title = "A Few Favourites",
  caption = "Swipe to see more",
  variant = "heritage",
  bare = false,
}: {
  images: string[];
  eyebrow?: string;
  title?: string;
  caption?: string;
  variant?: Variant;
  /** Drop the heading/caption and the section padding so the coverflow can be
   *  dropped into an existing painted frame (e.g. Shiv Parwati's couple page). */
  bare?: boolean;
}) {
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);
  const n = images.length;
  const v = VARIANTS[variant];
  if (!n) return null;

  const clamp = (i: number) => Math.min(n - 1, Math.max(0, i));
  const go = (d: number) => setActive((p) => clamp(p + d));

  return (
    <section className={bare ? "" : "px-6 py-16"}>
      {/* Heading */}
      {!bare && (
        <div className="mb-10 text-center">
          <p className={`mb-2 text-xs uppercase tracking-[0.35em] ${v.eyebrow}`}>
            {eyebrow}
          </p>
          <h2
            className={`font-display text-4xl font-semibold uppercase tracking-wide ${v.title}`}
          >
            {title}
          </h2>
        </div>
      )}

      {/* Stage */}
      <div
        className="relative mx-auto w-full max-w-md overflow-hidden px-1"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(calc(15% - ${active * 70}%))` }}
        >
          {images.map((src, idx) => (
            <div key={idx} className="w-[70%] shrink-0 px-2">
              <div
                className={`relative aspect-[3/4] overflow-hidden rounded-[22px] border transition-[transform,opacity] duration-500 ${v.card} ${
                  idx === active
                    ? "scale-[1.04] opacity-100"
                    : "scale-[0.8] opacity-50"
                }`}
              >
                {/* Next/Image: served resized to the display size, lazy-loaded
                    and decoded off the main thread — so large photos no longer
                    block/hang the page. */}
                <Image
                  src={src}
                  alt={`Favourite ${idx + 1}`}
                  fill
                  sizes="(max-width: 480px) 72vw, 320px"
                  className="object-cover"
                  priority={idx === 0}
                />
              </div>
            </div>
          ))}
        </div>

        {n > 1 && (
          <>
            <Chevron
              dir="left"
              onClick={() => go(-1)}
              disabled={active === 0}
              cls={v.chevron}
            />
            <Chevron
              dir="right"
              onClick={() => go(1)}
              disabled={active === n - 1}
              cls={v.chevron}
            />
          </>
        )}
      </div>

      {/* Dots */}
      {n > 1 && (
        <div className="mt-7 flex justify-center gap-2">
          {images.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActive(idx)}
              aria-label={`Go to photo ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${v.dot} ${
                idx === active ? "w-6" : "w-2 opacity-40"
              }`}
            />
          ))}
        </div>
      )}

      {!bare && (
        <p className={`mt-6 text-center text-xs uppercase tracking-[0.35em] ${v.eyebrow}`}>
          {caption}
        </p>
      )}
    </section>
  );
}

function Chevron({
  dir,
  onClick,
  disabled,
  cls,
}: {
  dir: "left" | "right";
  onClick: () => void;
  disabled?: boolean;
  cls: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "left" ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-md transition disabled:opacity-25 ${cls} ${
        dir === "left" ? "left-1" : "right-1"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {dir === "left" ? (
          <path d="M15 18l-6-6 6-6" />
        ) : (
          <path d="M9 18l6-6-6-6" />
        )}
      </svg>
    </button>
  );
}
