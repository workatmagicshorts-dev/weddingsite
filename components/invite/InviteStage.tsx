"use client";

import { useEffect, useRef } from "react";

/**
 * Turns a long-scroll invitation into a "slide deck": each <section> snaps to a
 * full screen and fades/slides up as it enters view — the doorsofjoy feel,
 * without changing any template's markup.
 *
 * Progressive enhancement: before this effect runs (SSR / no JS) the invite is
 * a plain scrolling page. The effect adds `stage-ready`, which switches on
 * scroll-snap + the reveal transition, then marks whatever is already on screen
 * as visible so the first screen never flashes blank.
 */
export function InviteStage({
  children,
  compact = false,
}: {
  children: React.ReactNode;
  /** Flow mode: keep the scroll reveal but don't force each section full-screen
   *  (less empty space between short sections). */
  compact?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll("section"));
    if (!sections.length) return;

    root.classList.add("stage-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Reveal once, then stop watching — no re-hide when scrolling back.
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        }
      },
      // Fire the reveal once the section is genuinely in view (its top has
      // crossed ~15% up from the bottom of the viewport), so the entrance
      // animation plays where the viewer can watch it — not half a screen early.
      { threshold: 0.12, rootMargin: "0px 0px -15% 0px" },
    );

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      // Only reveal what's clearly on the first screen at load (so the opening
      // animates in immediately); everything below waits until scrolled to.
      const alreadyVisible =
        rect.top < window.innerHeight * 0.6 && rect.bottom > 0;
      if (alreadyVisible) section.classList.add("in-view");
      else io.observe(section);
    }

    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`invite-stage${compact ? " flow" : ""}`}>
      {children}
    </div>
  );
}
